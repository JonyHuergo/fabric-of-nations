/**
 * P6 (D-153): household demand rows from the linear expenditure system (plan §2).
 *
 * Replaces the tier quantities for worlds whose population definitions carry a demand
 * system. Each block's plan (`population/demandSystem.ts`) becomes market rows:
 * - committed quantities of subsistence-tier categories (food) at market tier 1 and
 *   label "subsistence"; other committed quantities at tier 3, label "basic";
 * - supernumerary quantities at tier 6, label "comfort";
 * - the retail-margin services of each row (commerce, transport) in the same tier;
 * - new dwellings (plan §4.3) at tier 6, label "luxury", funded last, from cash above the
 *   reserve.
 * Rows are funded tier by tier from the block's opening cash at today's market prices
 * (the rule of the tier path): a tier the cash cannot fully fund is funded
 * proportionally and later tiers are not generated. Food kept from the block's own
 * farms (P5a) is taken off its committed quantities first.
 */

import { provincePriceReader } from "./provincePrices.js";
import { daysInMonth, daysInYear, dayIndexToCivilDate } from "../calendar.js";
import { scratchF64, scratchI32, scratchU8, type DayScratch } from "./dayScratch.js";
import { MONEY_TOLERANCE_RUSD } from "../population/constants.js";
import {
  CASH_RESERVE_DAYS,
  DWELLING_DEPRECIATION_RATE_PER_YEAR,
  HOUSING_ADJUSTMENT_DAYS,
  MARGINAL_PROPENSITY_TO_CONSUME,
  WEALTH_CONSUMPTION_RATE_PER_YEAR,
} from "../population/constants.js";
import {
  createDemandPlanOutput,
  planHouseholdDemand,
  retailPowers,
  type ResolvedDemandSystem,
  type RetailPowers,
} from "../population/demandSystem.js";
import { adultEquivalents, blockHasHousing, desiredDwellings } from "../population/housing.js";
import type { NeedTier } from "../population/constants.js";
import type { DayResultDetail } from "../population/types.js";
import type { Id } from "../types.js";
import type { World } from "../world.js";
import { inIdOrder } from "../ordering.js";
import type { FinanceIndex } from "./accounts.js";
import type { OwnConsumptionPlan } from "./agriculture.js";
import { buildProvinceOwnerMap } from "./country.js";
import type { HouseholdDemandRecord, HouseholdTier } from "./market.js";
import type { EconomyDefinitions } from "./types.js";

import { personsOfBlock, type BlockTotals } from "../population/blockTotals.js";
/** Planned household spending of one country today (snapshot and report; RUSD). */
export interface HouseholdCountryDemand {
  readonly countryId: Id;
  persons: number;
  /** Income the plans read: smoothed income × persons plus drawdown. */
  income: number;
  consumption: number;
  committedCost: number;
  /** Planned spending by category (committed + supernumerary). */
  readonly categorySpend: Float64Array;
  /** Income and consumption by stratum: lower, middle, upper. */
  readonly incomeByStratum: Float64Array;
  readonly consumptionByStratum: Float64Array;
  /** Dwellings the country's blocks asked for today. */
  dwellingsDesired: number;
}

/** The LES day's household demand: rows in canonical (block, tier, good) order. */
/** D-158: need tier codes of the typed demand rows. */
export const NEED_TIER_CODE: Readonly<Record<NeedTier, number>> = { subsistence: 0, basic: 1, comfort: 2, luxury: 3 };

/**
 * D-158: the day's household demand rows in typed columns (rows of a block contiguous, blocks
 * in id order); large typed buffers live outside the collected heap.
 */
export interface LesHouseholdDemand {
  readonly count: number;
  readonly popBlockId: Float64Array;
  readonly marketId: Int32Array;
  readonly tier: Uint8Array;
  /** `NEED_TIER_CODE` of each row's need tier. */
  readonly needTierCode: Uint8Array;
  readonly goodId: Int32Array;
  readonly desired: Float64Array;
  readonly funded: Float64Array;
  /** First row and end row of each block by block id; -1 where the block has no rows. */
  readonly rowStart: Int32Array;
  readonly rowEnd: Int32Array;
  readonly records: HouseholdDemandRecord[];
  readonly categoryKeys: readonly string[];
  readonly byCountry: ReadonlyMap<Id, HouseholdCountryDemand>;
}

const STRATUM_INDEX = { lower: 0, middle: 1, upper: 2 } as const;

/** Gate of a technology-gated good (P5b C-21): the owner knows it, or the market holds stock. */
export type NeedGate = (provinceId: Id, marketId: Id, technologyId: Id, goodId: Id) => boolean;

/**
 * Ensure every market has smoothed prices (the first day of a demand-system world
 * starts them at the day's opening prices).
 */
export function initialiseSmoothedPrices(world: World): void {
  for (const market of world.markets) {
    if (market.priceSmoothedRUSD.length !== market.priceRUSD.length) market.priceSmoothedRUSD = [...market.priceRUSD];
  }
}

export function buildLesHouseholdDemand(
  world: World,
  economyDefinitions: EconomyDefinitions,
  system: ResolvedDemandSystem,
  index: FinanceIndex,
  detail: DayResultDetail,
  ownConsumption: OwnConsumptionPlan,
  gate: NeedGate | null,
  /** D-158: the day's measured block totals (the cells summed when absent). */
  totals?: BlockTotals,
  /**
   * D-161: reusable buffers for the row columns and block ranges, which the day reads only
   * before its next market attempt (the day result carries the record objects, not these).
   */
  scratch?: DayScratch,
): LesHouseholdDemand {
  const year = daysInYear(dayIndexToCivilDate(world.dayIndex).year);
  // S1 §41 (the spread, plan §40.9): the days left in the month, today included; owners are paid
  // at its close.
  const today = dayIndexToCivilDate(world.dayIndex);
  const daysLeftInMonth = daysInMonth(today.year, today.month) - today.day + 1;
  const goodCount = system.goodCount;
  const out = createDemandPlanOutput(system);
  const availabilityByMarket = new Map<Id, Map<number, Uint8Array>>();
  // Desired quantity per tier (0: tier 1, 1: tier 3, 2: tier 6) by good id.
  const desiredByTier = [new Float64Array(goodCount), new Float64Array(goodCount), new Float64Array(goodCount)];
  const tiers: readonly HouseholdTier[] = [1, 3, 6];
  const labels: readonly NeedTier[] = ["subsistence", "basic", "comfort"];
  const owners = buildProvinceOwnerMap(world);
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const marketOfProvince = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const professionById = new Map(economyDefinitions.professions.map((profession) => [profession.id, profession]));
  const householdIds = index.ownerAccountIds("popBlock", "household-cash");
  // S1 §45.15 (item 4): a block funds its goods at its province's opening price (what it pays).
  // What it plans to buy still reads the market's smoothed price until step 3.
  const provincePrice = provincePriceReader(world.provincePrices, goodCount);
  const full = detail === "full";
  // D-158: growable typed columns.
  let capacity = Math.max(1024, world.popBlocks.length * 24);
  let colBlock = scratchF64(scratch, "les.block", capacity);
  let colMarket = scratchI32(scratch, "les.market", capacity);
  let colTier = scratchU8(scratch, "les.tier", capacity);
  let colNeed = scratchU8(scratch, "les.need", capacity);
  let colGood = scratchI32(scratch, "les.good", capacity);
  let colDesired = scratchF64(scratch, "les.desired", capacity);
  let colFunded = scratchF64(scratch, "les.funded", capacity);
  let count = 0;
  const grow = (): void => {
    capacity *= 2;
    const wider = <T extends Float64Array | Int32Array | Uint8Array>(column: T, make: (size: number) => T): T => {
      const next = make(capacity);
      next.set(column);
      return next;
    };
    colBlock = wider(colBlock, (size) => new Float64Array(size));
    colMarket = wider(colMarket, (size) => new Int32Array(size));
    colTier = wider(colTier, (size) => new Uint8Array(size));
    colNeed = wider(colNeed, (size) => new Uint8Array(size));
    colGood = wider(colGood, (size) => new Int32Array(size));
    colDesired = wider(colDesired, (size) => new Float64Array(size));
    colFunded = wider(colFunded, (size) => new Float64Array(size));
  };
  let maxBlockId = 0;
  for (let blockIndex = 0; blockIndex < world.popBlocks.length; blockIndex += 1) {
    const block = world.popBlocks[blockIndex]!;
    if (block.id > maxBlockId) maxBlockId = block.id;
  }
  const rowStart = scratchI32(scratch, "les.rowStart", maxBlockId + 1, -1);
  const rowEnd = scratchI32(scratch, "les.rowEnd", maxBlockId + 1, -1);
  const records: HouseholdDemandRecord[] = [];
  const byCountry = new Map<Id, HouseholdCountryDemand>();
  const dwellingGoodId = system.dwellingGoodId;
  // D-158: retail prices and price terms per (market, urban share), computed once each.
  const powersByMarket = new Map<Id, Map<number, RetailPowers>>();
  const powersOf = (marketId: Id, prices: ArrayLike<number>, urbanShare: number): RetailPowers => {
    let byUrban = powersByMarket.get(marketId);
    if (byUrban === undefined) {
      byUrban = new Map();
      powersByMarket.set(marketId, byUrban);
    }
    let powers = byUrban.get(urbanShare);
    if (powers === undefined) {
      powers = retailPowers(system, prices, urbanShare);
      byUrban.set(urbanShare, powers);
    }
    return powers;
  };

  const push = (blockId: Id, marketId: Id, tier: HouseholdTier, label: NeedTier, goodId: number, desired: number, funded: number): void => {
    if (count === capacity) grow();
    colBlock[count] = blockId;
    colMarket[count] = marketId;
    colTier[count] = tier;
    colNeed[count] = NEED_TIER_CODE[label];
    colGood[count] = goodId;
    colDesired[count] = desired;
    colFunded[count] = funded;
    count += 1;
    if (full) records.push({ popBlockId: blockId, tier, goodId, desiredQuantity: desired, fundedQuantity: funded });
  };

  const blockList = inIdOrder(world.popBlocks);
  for (let blockIndex = 0; blockIndex < blockList.length; blockIndex += 1) {
    const block = blockList[blockIndex]!;
    const persons = personsOfBlock(totals, block);
    if (persons <= 0) continue;
    const marketId = marketOfProvince.get(block.provinceId) ?? null;
    if (marketId === null) throw new RangeError(`popBlock ${String(block.id)} is in a province with no market`);
    const market = marketById.get(marketId);
    if (market === undefined) throw new RangeError(`unknown market ${String(marketId)}`);
    if (market.priceSmoothedRUSD.length !== market.priceRUSD.length) {
      throw new RangeError(`market ${String(marketId)} has no smoothed prices`);
    }
    const accountId = block.id >= 0 && block.id < householdIds.length ? (householdIds[block.id] ?? -1) : -1;
    const account = accountId >= 0 ? index.account(accountId) : undefined;
    if (account === undefined) throw new RangeError(`missing household-cash account for popBlock ${String(block.id)}`);
    const cash = account.balanceRUSD;
    const profession = professionById.get(block.professionId);
    if (profession === undefined) throw new RangeError(`popBlock ${String(block.id)} has an unknown profession`);
    const ownerId = owners.get(block.provinceId);
    const owner = ownerId === undefined ? undefined : countryById.get(ownerId);
    // D-158: what a block can buy depends on its market (prices, stock) and its province's
    // owner (the technology gate) only, so it is derived once per (market, owner).
    const availabilityKey = (ownerId ?? -1) + 1;
    let byOwner = availabilityByMarket.get(marketId);
    if (byOwner === undefined) {
      byOwner = new Map();
      availabilityByMarket.set(marketId, byOwner);
    }
    let available = byOwner.get(availabilityKey);
    if (available === undefined) {
      available = new Uint8Array(goodCount);
      for (let goodId = 0; goodId < goodCount; goodId += 1) {
        const technology = system.requiredTechnologyId[goodId] ?? -1;
        available[goodId] =
          (market.priceSmoothedRUSD[goodId] ?? 0) > 0 && (technology < 0 || gate === null || gate(block.provinceId, marketId, technology, goodId))
            ? 1
            : 0;
      }
      byOwner.set(availabilityKey, available);
    }
    planHouseholdDemand(
      system,
      {
        adultEquivalents: adultEquivalents(block),
        persons,
        incomePerCapitaDay: block.incomeSmoothedRUSDPerCapitaDay,
        cash,
        marginalPropensityToConsume: MARGINAL_PROPENSITY_TO_CONSUME[profession.stratum],
        urbanShare: block.urbanShare,
        prices: market.priceSmoothedRUSD,
        available,
        taste: owner === undefined ? null : (system.tasteByCountry.get(owner.tag) ?? null),
        wealthConsumptionRatePerYear: WEALTH_CONSUMPTION_RATE_PER_YEAR,
        cashReserveDays: CASH_RESERVE_DAYS,
        daysInYear: year,
        powers: powersOf(marketId, market.priceSmoothedRUSD, block.urbanShare),
      },
      out,
    );
    // Country summary.
    if (owner !== undefined) {
      let entry = byCountry.get(owner.id);
      if (entry === undefined) {
        entry = {
          countryId: owner.id,
          persons: 0,
          income: 0,
          consumption: 0,
          committedCost: 0,
          categorySpend: new Float64Array(system.categoryKeys.length),
          incomeByStratum: new Float64Array(3),
          consumptionByStratum: new Float64Array(3),
          dwellingsDesired: 0,
        };
        byCountry.set(owner.id, entry);
      }
      entry.persons += persons;
      entry.income += out.income;
      entry.consumption += out.consumption;
      entry.committedCost += out.committedCost;
      for (let category = 0; category < out.categorySpend.length; category += 1) {
        entry.categorySpend[category] = (entry.categorySpend[category] ?? 0) + (out.categorySpend[category] ?? 0);
      }
      const stratum = STRATUM_INDEX[profession.stratum];
      entry.incomeByStratum[stratum] = (entry.incomeByStratum[stratum] ?? 0) + out.income;
      entry.consumptionByStratum[stratum] = (entry.consumptionByStratum[stratum] ?? 0) + out.consumption;
    }

    // Quantities by tier, kept food first, margins in the parent's tier.
    for (const array of desiredByTier) array.fill(0);
    const kept = ownConsumption.byBlock.get(block.id);
    const urban = block.urbanShare;
    // S1 §41 (R14): kept food covers the committed food basket by calories, as a whole: the
    // committed food is scaled by 1 − kept kcal ÷ committed food kcal (at least 0). Food bought
    // beyond the committed basket (variety) is still bought.
    let committedFoodScale = -1;
    if (kept !== undefined && ownConsumption.kcalByGood.length > 0) {
      let keptKcal = 0;
      let committedKcal = 0;
      for (let goodId = 0; goodId < goodCount; goodId += 1) {
        const category = system.categoryOfGood[goodId] ?? -1;
        if (category < 0 || (system.categoryAtSubsistenceTier[category] ?? 0) !== 1) continue;
        const kcal = ownConsumption.kcalByGood[goodId] ?? 0;
        keptKcal += (kept[goodId] ?? 0) * kcal;
        committedKcal += (out.committed[goodId] ?? 0) * kcal;
      }
      committedFoodScale = committedKcal > 0 ? Math.max(0, 1 - keptKcal / committedKcal) : 1;
    }
    for (let goodId = 0; goodId < goodCount; goodId += 1) {
      const category = system.categoryOfGood[goodId] ?? -1;
      if (category < 0) continue;
      let committedQuantity = out.committed[goodId] ?? 0;
      let superQuantity = out.supernumerary[goodId] ?? 0;
      const keptQuantity = kept?.[goodId] ?? 0;
      if (committedFoodScale >= 0 && (system.categoryAtSubsistenceTier[category] ?? 0) === 1) {
        committedQuantity *= committedFoodScale;
      } else if (keptQuantity > 0) {
        const fromCommitted = Math.min(committedQuantity, keptQuantity);
        committedQuantity -= fromCommitted;
        superQuantity = Math.max(0, superQuantity - (keptQuantity - fromCommitted));
      }
      const committedTier = (system.categoryAtSubsistenceTier[category] ?? 0) === 1 ? 0 : 1;
      const commerce = urban * (system.commerceMargin[goodId] ?? 0);
      const transport = urban * (system.transportMargin[goodId] ?? 0);
      // D-157: the committed tier, then tier 6, without a pair array per good.
      for (let step = 0; step < 2; step += 1) {
        const quantity = step === 0 ? committedQuantity : superQuantity;
        if (!(quantity > 0)) continue;
        const target = desiredByTier[step === 0 ? committedTier : 2] as Float64Array;
        target[goodId] = (target[goodId] ?? 0) + quantity;
        if (commerce > 0) target[system.commerceGoodId] = (target[system.commerceGoodId] ?? 0) + quantity * commerce;
        if (transport > 0) target[system.transportGoodId] = (target[system.transportGoodId] ?? 0) + quantity * transport;
      }
    }

    // Fund tier by tier at today's prices.
    const blockStart = count;
    // S1 §41 (the spread): a household spends today at most its smoothed income a day plus its
    // cash spread over the days left in the month, so a monthly payout is not gone, into dwellings
    // and comfort, within days of its arrival while the household then cannot fund its food
    // (owners with a smoothed income of 23 RUSD a person a day and no cash, plan §41.6).
    let remainingCash = Math.min(cash, Math.max(0, block.incomeSmoothedRUSDPerCapitaDay * persons) + cash / daysLeftInMonth);
    let stopped = false;
    // S1 §41 (H2, spending follows means): a household whose plan income is at or below its
    // committed cost funds its basics, comfort and dwellings only from the plan's income left
    // after the tiers already funded today, so as it gets poorer it spends less and less until it
    // spends only on food. Food itself is funded from cash.
    const withinMeans = out.income <= out.committedCost;
    let spentToday = 0;
    for (let tierIndex = 0; tierIndex < 3 && !stopped; tierIndex += 1) {
      const target = desiredByTier[tierIndex] as Float64Array;
      // A tier's goods and their commerce and transport margins are funded at one ratio: the
      // retail margin is part of what a household pays for a good (S1 §41: R2, which funded the
      // margins last, starved the shops once R3 had ended the shortage of retail services that it
      // was for).
      let cost = 0;
      for (let goodId = 0; goodId < goodCount; goodId += 1) {
        const quantity = target[goodId] ?? 0;
        if (quantity > 0) cost += quantity * provincePrice(block.provinceId, goodId, market.priceRUSD);
      }
      // Dwellings (tier 6, funded last from cash above the reserve).
      let dwellingDesired = 0;
      if (tierIndex === 2 && dwellingGoodId !== null && blockHasHousing(block)) {
        // Replacement of today's depreciation plus a share of the gap (plan §4.3).
        dwellingDesired =
          (block.dwellings * DWELLING_DEPRECIATION_RATE_PER_YEAR) / year +
          Math.max(0, desiredDwellings(block, persons) - block.dwellings) / HOUSING_ADJUSTMENT_DAYS;
        if (owner !== undefined && dwellingDesired > 0) {
          const entry = byCountry.get(owner.id);
          if (entry !== undefined) entry.dwellingsDesired += dwellingDesired;
        }
      }
      if (!(cost > 0) && !(dwellingDesired > 0)) continue;
      let spendable = Math.max(0, remainingCash - MONEY_TOLERANCE_RUSD);
      if (withinMeans && tierIndex > 0) spendable = Math.min(spendable, Math.max(0, out.income - spentToday));
      const ratio = cost > 0 ? (spendable >= cost ? 1 : spendable / cost) : 1;
      let fundedCost = 0;
      let dwellingFunded = 0;
      const dwellingPrice = dwellingGoodId === null ? 0 : provincePrice(block.provinceId, dwellingGoodId, market.priceRUSD);
      if (dwellingDesired > 0 && ratio === 1 && dwellingPrice > 0) {
        const room = Math.max(0, spendable - cost - out.reserve);
        dwellingFunded = Math.min(dwellingDesired, room / dwellingPrice);
      }
      for (let goodId = 0; goodId < goodCount; goodId += 1) {
        const quantity = target[goodId] ?? 0;
        const isDwelling = goodId === dwellingGoodId && dwellingDesired > 0;
        if (quantity > 0) {
          const funded = quantity * ratio;
          fundedCost += funded * provincePrice(block.provinceId, goodId, market.priceRUSD);
          push(block.id, marketId, tiers[tierIndex] as HouseholdTier, labels[tierIndex] as NeedTier, goodId, quantity, funded);
        }
        if (isDwelling) {
          fundedCost += dwellingFunded * dwellingPrice;
          push(block.id, marketId, 6, "luxury", goodId, dwellingDesired, dwellingFunded);
        }
      }
      if (fundedCost > remainingCash + Math.max(MONEY_TOLERANCE_RUSD, 1e-12 * Math.abs(remainingCash))) {
        throw new RangeError(`household funding exceeds available cash for popBlock ${String(block.id)}`);
      }
      remainingCash = Math.max(0, remainingCash - fundedCost);
      spentToday += fundedCost;
      if (ratio < 1) stopped = true;
    }
    const blockEnd = count;
    if (blockEnd > blockStart) {
      rowStart[block.id] = blockStart;
      rowEnd[block.id] = blockEnd;
    }
  }
  return {
    count,
    popBlockId: colBlock.subarray(0, count),
    marketId: colMarket.subarray(0, count),
    tier: colTier.subarray(0, count),
    needTierCode: colNeed.subarray(0, count),
    goodId: colGood.subarray(0, count),
    desired: colDesired.subarray(0, count),
    funded: colFunded.subarray(0, count),
    rowStart,
    rowEnd,
    records,
    categoryKeys: system.categoryKeys,
    byCountry,
  };
}

/**
 * After the market (plan §4.3): fulfilled dwelling purchases join the buyers' stock.
 * Returns the dwellings added.
 */
export function applyDwellingPurchases(
  world: World,
  system: ResolvedDemandSystem,
  household: LesHouseholdDemand,
  fulfilledByRecord: ArrayLike<number>,
): number {
  if (system.dwellingGoodId === null) return 0;
  const blockById = new Map(world.popBlocks.map((block) => [block.id, block]));
  let added = 0;
  for (let row = 0; row < household.count; row += 1) {
    if (household.goodId[row] !== system.dwellingGoodId) continue;
    const fulfilled = fulfilledByRecord[row] ?? 0;
    if (Number.isNaN(fulfilled)) throw new RangeError("missing market result for a dwelling purchase");
    if (!(fulfilled > 0)) continue;
    const block = blockById.get(household.popBlockId[row] ?? -1);
    if (block === undefined) throw new RangeError("dwelling purchase by an unknown block");
    block.dwellings += fulfilled;
    added += fulfilled;
  }
  return added;
}
