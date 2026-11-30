/**
 * E6a transport, access, and inter-market trade (D-079).
 *
 * Two deterministic phases run on the staged economic day:
 *
 * 1. `runTradeArrivals` (before market clearing) moves consignments whose transit
 *    time has elapsed from `TradeState.shipments` into exactly one destination
 *    market lot owned by the shipping building. Goods in transit are therefore held
 *    in one place only.
 * 2. `runTradeDispatch` (after settlement, before the fiscal phase) lets a
 *    producing building ship its own post-clearing surplus to another market when
 *    the destination price covers origin value, freight, duty, and a provisional
 *    margin. Duty is paid from real operating cash in one atomic posting batch;
 *    freight is owed as transport services and bought from the origin market's
 *    producers on its next market day (S1 F1).
 *
 * The model adds no merchant, no order book, and no goods or money: the only cash
 * flows are a real purchase of freight services and a real import duty, and the only physical
 * movement is stock leaving one market and entering another once.
 */

import { hubAccess } from "./provinceRound.js";
import { dayIndexToCivilDate } from "../calendar.js";
import { freightGoodId } from "./purchaseGoods.js";
import { MONEY_TOLERANCE_RUSD, QUANTITY_TOLERANCE } from "../population/constants.js";
import type { DayIndex, Id } from "../types.js";
import { assertValidWorldForTick, type PhaseValidationOptions, type World } from "../world.js";
import { postJournalBatch, type JournalEntryInput } from "./accounting.js";
import {
  MAX_TRADE_BLOCKED_DIAGNOSTICS,
  MAX_TRADE_SHIPMENTS,
  TRADE_MIN_MARGIN_RATE,
} from "./constants.js";
import { assertValidEconomyDefinitions } from "./definitions.js";
import { buildProvinceOwnerMap } from "./country.js";
import { isConvertibilitySuspended } from "./monetary.js";
import { hasResearchedTechnology } from "./technology.js";
import {
  type AccountSubtype,
  type EconomyDefinitions,
  type FinancialAccount,
  type GoodDef,
  type Market,
  type TradeBlockedDiagnostic,
  type TradePolicyState,
  type TradeRoute,
  type TradeShipment,
  type TradeState,
} from "./types.js";
import { lotRemainder } from "./lotQuantity.js";
import { afterSpoilage } from "./spoilage.js";
import { findAccountById, findAccountByOwner } from "./accounts.js";

import { cloneLotList, filterLots, lotListFromLots, type LotList } from "./lotList.js";
export {
  assertValidTradePolicyState,
  assertValidTradeState,
  createTradePolicyState,
  createTradeState,
  neutralTradePolicyState,
} from "./tradeState.js";

/** True when `dayIndex` is the first civil day of its month. */
export function isFirstCivilDayOfMonth(dayIndex: DayIndex): boolean {
  return dayIndexToCivilDate(dayIndex).day === 1;
}


/** Derived infrastructure quality of a market: mean of its provinces, or 0. */
export function marketInfrastructureQuality(world: World, market: Market): number {
  let total = 0;
  let count = 0;
  for (const province of world.provinceEconomies) {
    if (province.marketId !== market.id) continue;
    total += province.infrastructure;
    count += 1;
  }
  return count === 0 ? 0 : total / count;
}

/**
 * Effective route capacity for one direction on one day.
 *
 * Capacity is a daily flow limit in RUSD of cargo value at the origin market price,
 * scaled by the mean of the two markets' infrastructure quality (D-079 §3). It is
 * never stored or accumulated.
 */
export function routeCapacityRUSDPerDay(
  route: TradeRoute,
  originInfrastructure: number,
  destinationInfrastructure: number,
): number {
  const factor = 0.5 * originInfrastructure + 0.5 * destinationInfrastructure;
  if (!Number.isFinite(factor) || factor <= 0) return 0;
  return route.baseCapacityRUSDPerDay * Math.min(1, factor);
}

/** Freight charged per physical unit on a route (RUSD). */
export function freightCostPerUnit(good: GoodDef, route: TradeRoute): number {
  return good.transportCostPerUnit * route.distanceUnits;
}

/** Transit time in civil days derived from the route distance (at least one day). */
export function transitDays(route: TradeRoute): number {
  return Math.max(1, Math.ceil(route.distanceUnits));
}

function canonicalLots(lots: readonly { goodId: Id; ownerBuildingId: Id; quantity: number }[]) {
  return [...lots]
    .filter((lot) => lot.quantity > 0)
    .sort((left, right) =>
      left.goodId !== right.goodId
        ? left.goodId - right.goodId
        : left.ownerBuildingId - right.ownerBuildingId,
    )
    .map((lot) => ({ ...lot }));
}

export interface TradeArrivalResult {
  readonly dayIndex: DayIndex;
  /** The due consignments as dispatched (quantities before transit spoilage). */
  readonly shipments: readonly TradeShipment[];
  /**
   * S1 F2 (plan §11.3): what each perishable consignment lost on the way, physical units,
   * in shipment id order; only shipments that lost something. Delivered = shipped − spoiled.
   */
  readonly transitSpoilage: readonly { readonly shipmentId: Id; readonly goodId: Id; readonly destinationMarketId: Id; readonly spoiled: number }[];
}

/**
 * Deliver every consignment whose arrival day has come.
 *
 * Delivery is exact-once: a shipment is removed from the in-transit list and its
 * quantity is added to exactly one destination lot. The destination market is not
 * cleared here; the goods are available to the same day's market phase.
 */
export function runTradeArrivals(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  options: PhaseValidationOptions = {},
): TradeArrivalResult {
  if (options.validateWorld !== false) assertValidWorldForTick(world);
  // Staged mode: the integrated day validated the definitions once at its start.
  if (options.validateWorld !== false) assertValidEconomyDefinitions(definitions);
  if (definitions.dataVersion !== world.dataVersion || definitions.scenarioId !== world.scenarioId) {
    throw new RangeError("economy definitions do not match the world data/scenario identity");
  }
  if (!world.trade.enabled || world.trade.shipments.length === 0) {
    return { dayIndex, shipments: [], transitSpoilage: [] };
  }
  const due = world.trade.shipments
    .filter((shipment) => shipment.arrivalDay <= dayIndex)
    .sort((left, right) => left.id - right.id);
  if (due.length === 0) return { dayIndex, shipments: [], transitSpoilage: [] };
  const spoilageRate = new Map<Id, number>();
  for (const good of definitions.goods) if (good.spoilageRatePerDay > 0) spoilageRate.set(good.id, good.spoilageRatePerDay);
  const transitSpoilage: { shipmentId: Id; goodId: Id; destinationMarketId: Id; spoiled: number }[] = [];

  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const dueIds = new Set(due.map((shipment) => shipment.id));
  const remaining = world.trade.shipments.filter((shipment) => !dueIds.has(shipment.id));

  // D-137: each destination market's lots are read once, every due shipment is added
  // in id order, and the lots are made canonical once per market (was a rebuild and
  // sort of the market's lots per shipment). The additions are the same, in the same
  // order, so every lot quantity is identical.
  const lotsByMarket = new Map<Id, { market: Market; lots: Map<Id, Map<Id, number>> }>();
  for (let shipmentIndex = 0; shipmentIndex < due.length; shipmentIndex += 1) {
    const shipment = due[shipmentIndex]!;
    const market = marketById.get(shipment.destinationMarketId);
    if (market === undefined) {
      throw new RangeError(
        `trade shipment ${String(shipment.id)} references unknown destination market ${String(shipment.destinationMarketId)}`,
      );
    }
    if (!Number.isFinite(shipment.quantity) || !(shipment.quantity > 0)) {
      throw new RangeError(`trade shipment ${String(shipment.id)} has an invalid quantity`);
    }
    let entry = lotsByMarket.get(market.id);
    if (entry === undefined) {
      const lots = new Map<Id, Map<Id, number>>();
      const stock = market.stockLots;
      for (let index = 0; index < stock.count; index += 1) {
        const goodId = stock.good[index] ?? 0;
        let byOwner = lots.get(goodId);
        if (byOwner === undefined) {
          byOwner = new Map();
          lots.set(goodId, byOwner);
        }
        byOwner.set(stock.owner[index] ?? 0, stock.quantity[index] ?? 0);
      }
      entry = { market, lots };
      lotsByMarket.set(market.id, entry);
    }
    // S1 F2: a perishable consignment loses (1 − (1 − r)^T) of itself over the T days since
    // its dispatch; what is left within the quantity tolerance is lost whole.
    const rate = spoilageRate.get(shipment.goodId) ?? 0;
    const delivered = rate > 0 ? afterSpoilage(shipment.quantity, rate, dayIndex - shipment.dispatchDay) : shipment.quantity;
    if (delivered < shipment.quantity) {
      transitSpoilage.push({
        shipmentId: shipment.id,
        goodId: shipment.goodId,
        destinationMarketId: market.id,
        spoiled: shipment.quantity - delivered,
      });
    }
    if (!(delivered > 0)) continue;
    let byOwner = entry.lots.get(shipment.goodId);
    if (byOwner === undefined) {
      byOwner = new Map();
      entry.lots.set(shipment.goodId, byOwner);
    }
    byOwner.set(shipment.sellerBuildingId, (byOwner.get(shipment.sellerBuildingId) ?? 0) + delivered);
  }
  for (const { market, lots } of lotsByMarket.values()) {
    const flat: { goodId: Id; ownerBuildingId: Id; quantity: number }[] = [];
    for (const [goodId, byOwner] of lots) {
      for (const [ownerBuildingId, quantity] of byOwner) flat.push({ goodId, ownerBuildingId, quantity });
    }
    market.stockLots = lotListFromLots(canonicalLots(flat));
  }

  world.trade.shipments = remaining;
  const previous = world.trade.lastDay;
  world.trade.lastDay = {
    dayIndex,
    dispatchedShipments: previous?.dayIndex === dayIndex ? previous.dispatchedShipments : 0,
    freightPaidRUSD: previous?.dayIndex === dayIndex ? previous.freightPaidRUSD : 0,
    dutyPaidRUSD: previous?.dayIndex === dayIndex ? previous.dutyPaidRUSD : 0,
    ownerFundedRUSD: previous?.dayIndex === dayIndex ? previous.ownerFundedRUSD : 0,
    arrivedShipments:
      (previous?.dayIndex === dayIndex ? previous.arrivedShipments : 0) + due.length,
    blocked: previous?.dayIndex === dayIndex ? previous.blocked : [],
  };
  return { dayIndex, shipments: due, transitSpoilage };
}

export interface TradeCapacityUse {
  readonly routeId: Id;
  readonly originMarketId: Id;
  readonly destinationMarketId: Id;
  readonly capacityRUSD: number;
  readonly usedRUSD: number;
}

export interface TradeDispatchResult {
  readonly dayIndex: DayIndex;
  readonly shipments: readonly TradeShipment[];
  readonly freightPaidRUSD: number;
  readonly dutyPaidRUSD: number;
  readonly ownerFundedRUSD: number;
  readonly blocked: readonly TradeBlockedDiagnostic[];
  readonly capacityUse: readonly TradeCapacityUse[];
  readonly postingIds: readonly number[];
}

function accountByOwner(
  world: World,
  ownerKind: "building" | "country" | "system" | "popBlock",
  ownerId: Id | null,
  subtype: AccountSubtype,
): FinancialAccount {
  const account = findAccountByOwner(world.finance.accounts, ownerKind, ownerId, subtype);
  if (account === undefined) {
    throw new RangeError(
      `${ownerKind} ${String(ownerId)} has no ${subtype} account for E6a trade`,
    );
  }
  return account;
}

interface DispatchBlock {
  readonly originMarketId: Id;
  readonly destinationMarketId: Id;
  readonly goodId: Id;
  readonly reason: TradeBlockedDiagnostic["reason"];
}

/**
 * Dispatch profitable, capacity-limited consignments and post their freight/duty.
 *
 * The phase is atomic: trade state, every country's trade policy/memo, and every
 * market's lots are restored if any step fails. A repeated dispatch for the same day
 * is rejected outright, so a retried phase cannot double-charge or double-ship.
 */
export function runTradeDispatchPhase(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  options: PhaseValidationOptions = {},
): TradeDispatchResult {
  const openingTrade = cloneTradeState(world.trade);
  const openingCountryTrade = new Map<Id, TradePolicyState>();
  for (const country of world.countries) {
    openingCountryTrade.set(country.id, cloneTradePolicy(country.trade));
  }
  const openingLots = new Map<Id, LotList>();
  for (const market of world.markets) openingLots.set(market.id, cloneLotList(market.stockLots));
  try {
    return dispatchTrade(world, definitions, dayIndex, options);
  } catch (error) {
    world.trade = openingTrade;
    for (const country of world.countries) {
      const previous = openingCountryTrade.get(country.id);
      if (previous !== undefined) country.trade = previous;
    }
    for (const market of world.markets) {
      const previous = openingLots.get(market.id);
      if (previous !== undefined) market.stockLots = previous;
    }
    throw error;
  }
}

function cloneTradePolicy(policy: TradePolicyState): TradePolicyState {
  return {
    ...policy,
    tariffRates: [...policy.tariffRates],
    importQuotaQuantity: [...policy.importQuotaQuantity],
    importQuotaUsedQuantity: [...policy.importQuotaUsedQuantity],
    exportRestricted: [...policy.exportRestricted],
  };
}

function cloneTradeState(state: TradeState): TradeState {
  return {
    ...state,
    routes: state.routes.map((route) => ({ ...route })),
    shipments: state.shipments.map((shipment) => ({ ...shipment })),
    lastDay:
      state.lastDay === null
        ? null
        : { ...state.lastDay, blocked: state.lastDay.blocked.map((entry) => ({ ...entry })) },
  };
}

/**
 * Binary64 safety margin for cash an exporter or its owner may commit, RUSD: 16 ulps of
 * the amount (at least of 1 RUSD). The day's trade postings are one journal batch that
 * sums each account's lines before applying them, so the per-shipment cash tracked here
 * (sequential differences) can differ from the batch result by a few ulps. P5 (D-143):
 * a no-input 1900 run failed on day 460 when an owner committed 6,248.601058167046 RUSD
 * against 6,248.601058167045. Below 1e-10 RUSD for any 1900-world amount.
 */
function cashMargin(amount: number): number {
  return 16 * Number.EPSILON * Math.max(1, Math.abs(amount));
}

/**
 * Split a shipment's cost between the exporting enterprise and its owner (D-079 §12a):
 * the enterprise pays what it can, the owner injects the rest plus a rounding margin, and
 * neither commits cash within `cashMargin` of its balance. Null when they cannot pay.
 */
export function shipmentFunding(
  buildingCash: number,
  ownerCash: number,
  totalCost: number,
): { readonly buildingPortion: number; readonly ownerPortion: number } | null {
  const spendable = Math.max(0, buildingCash - cashMargin(buildingCash));
  if (totalCost <= spendable) return { buildingPortion: totalCost, ownerPortion: 0 };
  const ownerPortion = totalCost - spendable + cashMargin(totalCost);
  if (ownerPortion > ownerCash - cashMargin(ownerCash)) return null;
  return { buildingPortion: spendable, ownerPortion };
}

function dispatchTrade(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  options: PhaseValidationOptions = {},
): TradeDispatchResult {
  if (options.validateWorld !== false) assertValidWorldForTick(world);
  // Staged mode: the integrated day validated the definitions once at its start.
  if (options.validateWorld !== false) assertValidEconomyDefinitions(definitions);
  if (definitions.dataVersion !== world.dataVersion || definitions.scenarioId !== world.scenarioId) {
    throw new RangeError("economy definitions do not match the world data/scenario identity");
  }
  if (world.trade.lastDispatchDay === dayIndex) {
    // Idempotent repeat guard. A day can be re-run after an action in tests and tooling
    // (the staged-day pattern), and a second dispatch would double-charge freight and
    // duty for the same day. Return an empty result without mutating anything: the
    // already-recorded day report and shipments stand.
    return {
      dayIndex,
      shipments: [],
      freightPaidRUSD: 0,
      dutyPaidRUSD: 0,
      ownerFundedRUSD: 0,
      blocked: [],
      capacityUse: [],
      postingIds: [],
    };
  }
  const empty: TradeDispatchResult = {
    dayIndex,
    shipments: [],
    freightPaidRUSD: 0,
    dutyPaidRUSD: 0,
    ownerFundedRUSD: 0,
    blocked: [],
    capacityUse: [],
    postingIds: [],
  };
  if (!world.trade.enabled) {
    world.trade.lastDay = {
      dayIndex,
      dispatchedShipments: 0,
      freightPaidRUSD: 0,
      dutyPaidRUSD: 0,
      ownerFundedRUSD: 0,
      arrivedShipments: 0,
      blocked: [],
    };
    world.trade.lastDispatchDay = dayIndex;
    return empty;
  }

  // Monthly quota and memo reset on the first civil day. It is driven by the civil
  // calendar, so a retried day resets at most once per month.
  if (isFirstCivilDayOfMonth(dayIndex)) {
    for (const country of world.countries) {
      country.trade.importQuotaUsedQuantity = world.trade.enabled
        ? new Array<number>(definitions.goods.length).fill(0)
        : country.trade.importQuotaUsedQuantity;
      country.trade.exportsValueMonthToDateRUSD = 0;
      country.trade.importsValueMonthToDateRUSD = 0;
      country.trade.dutyReceivedMonthToDateRUSD = 0;
      country.trade.dutyPaidMonthToDateRUSD = 0;
      country.trade.freightPaidMonthToDateRUSD = 0;
    }
  }


  const goods = [...definitions.goods].sort((left, right) => left.id - right.id);
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const buildingById = new Map(world.buildings.map((building) => [building.id, building]));
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  const provinceOwner = buildProvinceOwnerMap(world);
  const infrastructureByMarket = new Map<Id, number>();
  for (const market of world.markets) {
    infrastructureByMarket.set(market.id, marketInfrastructureQuality(world, market));
  }

  // Running cash per building so several shipments cannot overdraw the same account.
  const cashByBuilding = new Map<Id, number>();
  const cashOf = (buildingId: Id): number => {
    const existing = cashByBuilding.get(buildingId);
    if (existing !== undefined) return existing;
    const account = accountByOwner(world, "building", buildingId, "operating-cash");
    cashByBuilding.set(buildingId, account.balanceRUSD);
    return account.balanceRUSD;
  };
  // Running cash per account for owner funding, which several buildings may share.
  const cashByAccount = new Map<Id, number>();
  const cashOfAccount = (accountId: Id): number => {
    const existing = cashByAccount.get(accountId);
    if (existing !== undefined) return existing;
    const account = findAccountById(world.finance.accounts, accountId);
    if (account === undefined) {
      throw new RangeError(`unknown cash account ${String(accountId)} for E6a trade`);
    }
    cashByAccount.set(accountId, account.balanceRUSD);
    return account.balanceRUSD;
  };

  const shipments: TradeShipment[] = [];
  const blocked: DispatchBlock[] = [];
  const capacityUse: TradeCapacityUse[] = [];
  const entries: JournalEntryInput[] = [];
  let nextShipmentId = world.trade.nextShipmentId;
  // S1 F1: freight is bought as transport services on the origin's next market day.
  // `freightUnits` is the services a unit of cargo needs on a route (its reference freight
  // over the services' reference price); it costs that quantity at the origin's posted
  // price. Without the good in the catalogue nobody can sell it: the freight is still
  // costed at its reference value in the shipper's decision, and nothing is owed.
  const freightGood = freightGoodId(definitions);
  const freightBase =
    freightGood === null ? 1 : (definitions.goods.find((entry) => entry.id === freightGood)?.basePrice1900RUSD ?? 1);
  const owedByBuilding = new Map<Id, number>();
  let freightPaidRUSD = 0;
  let dutyPaidRUSD = 0;
  let ownerFundedRUSD = 0;

  // Uncommitted lot quantity for the whole dispatch. A lot may be offered to several
  // destinations on different routes; these quantities are decremented by every shipment so
  // the same stock can never be sold twice (a market's lots are only changed after the loop).
  // D-159: one array per market, indexed like the market's lot list.
  const remainingByMarket = new Map<Id, Float64Array>();
  for (const market of world.markets) {
    remainingByMarket.set(market.id, market.stockLots.quantity.slice(0, market.stockLots.count));
  }
  // D-137: the static half of exportability (the owner is operational and located in
  // the market) cannot change during dispatch, so each (market, good) candidate list is
  // built once, in ascending owner order (a good's lots are one owner-ordered run of the
  // list), instead of scanning every lot of every market for every route, direction and
  // good. Quantities stay live in `remainingByMarket`.
  const provincesByMarket = new Map<Id, Set<Id>>();
  for (const province of world.provinceEconomies) {
    if (province.marketId === null) continue;
    let set = provincesByMarket.get(province.marketId);
    if (set === undefined) {
      set = new Set<Id>();
      provincesByMarket.set(province.marketId, set);
    }
    set.add(province.id);
  }
  /** Candidate lot indices by market and good. */
  const exportCandidates = new Map<Id, Map<Id, number[]>>();
  // S1 §45.15 (item 5): with province prices a market ships only from its hub and from provinces
  // at the lower edge of their range for the good, which owe their leg to the hub.
  const access = hubAccess(world, definitions);
  for (const market of world.markets) {
    const lots = market.stockLots;
    const provinces = provincesByMarket.get(market.id);
    for (let index = 0; index < lots.count; index += 1) {
      const building = buildingById.get(lots.owner[index] ?? 0);
      if (building === undefined || !building.operational) continue;
      // Only a building located inside the market may export from it. Imported lots
      // (owned by a foreign building) are sold locally; re-export/entrepôt trade is not
      // modeled in E6a.
      if (provinces?.has(building.provinceId) !== true) continue;
      if (access !== null && !access.mayShip(building.provinceId, lots.good[index] ?? 0)) continue;
      let byGood = exportCandidates.get(market.id);
      if (byGood === undefined) {
        byGood = new Map();
        exportCandidates.set(market.id, byGood);
      }
      const goodId = lots.good[index] ?? 0;
      const list = byGood.get(goodId);
      if (list === undefined) byGood.set(goodId, [index]);
      else list.push(index);
    }
  }

  const noteBlock = (
    originMarketId: Id,
    destinationMarketId: Id,
    goodId: Id,
    reason: TradeBlockedDiagnostic["reason"],
  ): void => {
    blocked.push({ originMarketId, destinationMarketId, goodId, reason });
  };

  /** Domestic lots still available to export from `market`, ascending owner building. */
  const exportableLots = (
    market: Market,
    goodId: Id,
  ): { index: number; ownerBuildingId: Id; quantity: number }[] => {
    const lots: { index: number; ownerBuildingId: Id; quantity: number }[] = [];
    const remaining = remainingByMarket.get(market.id);
    if (remaining === undefined) return lots;
    for (const index of exportCandidates.get(market.id)?.get(goodId) ?? []) {
      const quantity = remaining[index] ?? 0;
      if (!(quantity > 0)) continue;
      lots.push({ index, ownerBuildingId: market.stockLots.owner[index] ?? 0, quantity });
    }
    return lots;
  };

  for (const route of [...world.trade.routes].sort((left, right) => left.id - right.id)) {
    const marketA = marketById.get(route.marketAId);
    const marketB = marketById.get(route.marketBId);
    if (marketA === undefined || marketB === undefined) {
      throw new RangeError(`trade route ${String(route.id)} references an unknown market`);
    }
    const directions = [
      { origin: marketA, destination: marketB },
      { origin: marketB, destination: marketA },
    ];
    for (const direction of directions) {
      const origin = direction.origin;
      const destination = direction.destination;
      const capacityRUSD = routeCapacityRUSDPerDay(
        route,
        infrastructureByMarket.get(origin.id) ?? 0,
        infrastructureByMarket.get(destination.id) ?? 0,
      );
      let usedRUSD = 0;
      const destinationAdminId = destination.customsCountryId;
      const originAdminId = origin.customsCountryId;
      const dutiable =
        destinationAdminId !== null &&
        originAdminId !== null &&
        destinationAdminId !== originAdminId;
      const destinationCountry =
        destinationAdminId === null ? undefined : countryById.get(destinationAdminId);
      // E6b: a country whose monetary authority cannot convert (insufficient reserve
      // cover) cannot settle external imports, so shipments crossing into its customs
      // zone are blocked. Domestic (same-zone) allocation is unaffected.
      const fxSuspended =
        destinationAdminId !== null &&
        isConvertibilitySuspended(world, destinationAdminId);
      const destinationPrices = destination.priceRUSD;

      for (const good of goods) {
        const goodId = good.id;
        const originPrice = origin.priceRUSD[goodId];
        const destinationPrice = destinationPrices[goodId];
        if (
          originPrice === undefined ||
          !(originPrice > 0) ||
          destinationPrice === undefined ||
          !(destinationPrice > 0)
        ) {
          throw new RangeError(`market price for good ${String(goodId)} is invalid`);
        }
        // P5b (D-146 A4, C-15): electricity and services are never shipped; natural gas
        // only once the origin's customs administration knows pipelines.
        if (good.tradeable === false) continue;
        const tradeTechnology = good.tradeRequiresTechnologyId;
        if (tradeTechnology !== undefined && tradeTechnology !== null) {
          const originCountry = originAdminId === null ? undefined : countryById.get(originAdminId);
          if (originCountry === undefined || !hasResearchedTechnology(originCountry, tradeTechnology)) continue;
        }

        if (dutiable && fxSuspended) {
          noteBlock(origin.id, destination.id, goodId, "fx-convertibility");
          continue;
        }

        // Exportable surplus: domestic lots of this good left after today's clearing and
        // after any shipment already dispatched earlier in this phase.
        // D-158: the available quantity is summed over the live candidates in the order the
        // exportable list holds them; the list itself is built only once the margin allows a
        // shipment (most route, direction and good combinations stop at the margin).
        const goodCandidates = exportCandidates.get(origin.id)?.get(goodId);
        const originRemaining = remainingByMarket.get(origin.id);
        let availableQuantity = 0;
        if (goodCandidates !== undefined && originRemaining !== undefined) {
          for (let item = 0; item < goodCandidates.length; item += 1) {
            const quantity = originRemaining[goodCandidates[item] ?? 0] ?? 0;
            if (quantity > 0) availableQuantity += quantity;
          }
        }
        // S1 §41 (D1): the stock the origin market holds as normal inventory, its cover target
        // (T × smoothed offtake), is not surplus: only what lies above it is shipped. Before, a
        // market whose prices were low (a national price level of 0.25) shipped the inventory
        // its own households lived on (China exported a fifth of its food, plan §41.6).
        if (good.storable !== false && good.stockCoverTargetDays !== undefined && origin.offtakeSmoothed.length === definitions.goods.length) {
          availableQuantity -= good.stockCoverTargetDays * (origin.offtakeSmoothed[goodId] ?? 0);
        }
        if (!(availableQuantity > 0)) {
          if (destinationPrice > originPrice) {
            noteBlock(origin.id, destination.id, goodId, "stock");
          }
          continue;
        }

        const freightUnitsPerUnit = freightCostPerUnit(good, route) / freightBase;
        const freightPrice = freightGood === null ? freightBase : (origin.priceRUSD[freightGood] ?? freightBase);
        const freightPerUnit = freightUnitsPerUnit * freightPrice;
        const dutyRate = dutiable && destinationCountry !== undefined
          ? (destinationCountry.trade.tariffRates[goodId] ?? 0)
          : 0;
        const dutyPerUnit = originPrice * dutyRate;
        const landedCostPerUnit = originPrice + freightPerUnit + dutyPerUnit;
        if (destinationPrice <= landedCostPerUnit * (1 + TRADE_MIN_MARGIN_RATE)) {
          if (destinationPrice > originPrice) {
            noteBlock(origin.id, destination.id, goodId, "margin");
          }
          continue;
        }

        const exportable = exportableLots(origin, goodId);
        // A per-good export prohibition is a real policy constraint, not a price.
        const exportingCountries = new Set<Id>();
        for (const lot of exportable) {
          const building = buildingById.get(lot.ownerBuildingId);
          if (building === undefined) continue;
          const countryId = provinceOwner.get(building.provinceId);
          if (countryId !== undefined) exportingCountries.add(countryId);
        }
        let restrictionAppliesToAll = exportingCountries.size > 0;
        for (const countryId of exportingCountries) {
          const country = countryById.get(countryId);
          if (country === undefined || country.trade.exportRestricted[goodId] !== true) {
            restrictionAppliesToAll = false;
            break;
          }
        }

        if (restrictionAppliesToAll) {
          noteBlock(origin.id, destination.id, goodId, "export-restricted");
          continue;
        }

        const remainingCapacity = Math.max(0, capacityRUSD - usedRUSD);
        if (!(remainingCapacity > 0) || inTransitCapReached(world, shipments.length)) {
          noteBlock(origin.id, destination.id, goodId, "capacity");
          continue;
        }
        const capacityQuantity = remainingCapacity / originPrice;
        let quantityCeiling = Math.min(availableQuantity, capacityQuantity);

        // Import quota of the destination customs administration, physical units.
        let quotaRemaining = Number.POSITIVE_INFINITY;
        if (dutiable && destinationCountry !== undefined) {
          const quota = destinationCountry.trade.importQuotaQuantity[goodId] ?? null;
          if (quota !== null) {
            const used = destinationCountry.trade.importQuotaUsedQuantity[goodId] ?? 0;
            quotaRemaining = Math.max(0, quota - used);
            quantityCeiling = Math.min(quantityCeiling, quotaRemaining);
          }
        }
        if (!(quantityCeiling > 0)) {
          noteBlock(
            origin.id,
            destination.id,
            goodId,
            quotaRemaining <= 0 ? "quota" : "capacity",
          );
          continue;
        }

        let shippedQuantity = 0;
        for (const lot of exportable) {
          if (quantityCeiling - shippedQuantity <= QUANTITY_TOLERANCE * Math.max(1, quantityCeiling)) {
            break;
          }
          // Each lot becomes its own consignment, so the in-transit cap is checked per lot
          // (P2b regression: a route serving many seller lots overran the cap and threw).
          if (inTransitCapReached(world, shipments.length)) {
            noteBlock(origin.id, destination.id, goodId, "capacity");
            break;
          }
          const building = buildingById.get(lot.ownerBuildingId);
          if (building === undefined || !building.operational) continue;
          const countryId = provinceOwner.get(building.provinceId) ?? null;
          if (countryId !== null) {
            const country = countryById.get(countryId);
            if (country !== undefined && country.trade.exportRestricted[goodId] === true) continue;
          }
          // S1 §45.15: a lot from a lower-edge province also owes its carriage to the hub.
          const legUnitsPerUnit = access === null ? 0 : access.legUnitsPerUnit(building.provinceId, goodId);
          const legPerUnit = legUnitsPerUnit * freightPrice;
          const costPerUnit = freightPerUnit + legPerUnit + dutyPerUnit;
          const buildingCash = cashOf(building.id);
          const owner = ownerFundingFor(world, building);
          const ownerCash = cashOfAccount(owner.cashAccountId);
          const availableCash = buildingCash + ownerCash;
          const cashQuantity =
            costPerUnit > 0
              ? Math.max(0, availableCash - MONEY_TOLERANCE_RUSD) / costPerUnit
              : Number.POSITIVE_INFINITY;
          const lotQuantity = Math.min(
            lot.quantity,
            quantityCeiling - shippedQuantity,
            cashQuantity,
          );
          if (!(lotQuantity > 0)) {
            if (cashQuantity <= 0) {
              noteBlock(origin.id, destination.id, goodId, "funding");
            }
            continue;
          }
          const cargoValue = lotQuantity * originPrice;
          const freightCost = lotQuantity * (freightPerUnit + legPerUnit);
          const dutyCost = lotQuantity * dutyPerUnit;
          const totalCost = freightCost + dutyCost;
          if (totalCost > availableCash + MONEY_TOLERANCE_RUSD * Math.max(1, availableCash)) {
            continue;
          }
          // Working-capital rule (D-079 §12a): the enterprise pays from its own cash;
          // any shortfall is funded by its owner as an explicit capital injection, never
          // a loan, payable, or negative balance.
          // P5 (D-143): the split keeps a rounding margin on both accounts (`shipmentFunding`).
          const funding = shipmentFunding(buildingCash, ownerCash, totalCost);
          if (funding === null) continue;
          const buildingPortion = funding.buildingPortion;
          const ownerPortion = funding.ownerPortion;
          if (ownerPortion > 0) {
            entries.push({
              transactionKind: "owner-capital-injection",
              lines: [
                {
                  accountId: building.operatingCashAccountId,
                  side: "debit",
                  amountRUSD: ownerPortion,
                },
                {
                  accountId: accountByOwner(world, "building", building.id, "owner-equity").id,
                  side: "credit",
                  amountRUSD: ownerPortion,
                },
                {
                  accountId: owner.cashAccountId,
                  side: "credit",
                  amountRUSD: ownerPortion,
                },
                {
                  accountId: owner.equityAccountId,
                  side: "debit",
                  amountRUSD: ownerPortion,
                },
              ],
              sourceEntityId: owner.ownerId,
              targetEntityId: building.id,
            });
            cashByAccount.set(owner.cashAccountId, ownerCash - ownerPortion);
            ownerFundedRUSD += ownerPortion;
          }
          const shipment: TradeShipment = {
            id: nextShipmentId,
            goodId,
            quantity: lotQuantity,
            sellerBuildingId: building.id,
            originMarketId: origin.id,
            destinationMarketId: destination.id,
            originCountryId: countryId,
            destinationCountryId: destinationAdminId,
            dispatchDay: dayIndex,
            arrivalDay: dayIndex + transitDays(route),
            cargoValueRUSD: cargoValue,
            freightCostRUSD: freightCost,
            dutyRUSD: dutyCost,
            dutyRate,
          };
          nextShipmentId += 1;
          shipments.push(shipment);
          shippedQuantity += lotQuantity;
          usedRUSD += cargoValue;
          const remaining = remainingByMarket.get(origin.id);
          if (remaining === undefined) throw new RangeError(`trade dispatch lost market ${String(origin.id)}`);
          // D-165: the shared lot rule, so a lot shipped whole leaves no dust behind.
          remaining[lot.index] = lotRemainder(remaining[lot.index] ?? 0, lotQuantity);
          cashByBuilding.set(building.id, buildingCash - buildingPortion);
          freightPaidRUSD += freightCost;
          dutyPaidRUSD += dutyCost;

          if (countryId !== null) {
            const exporter = countryById.get(countryId);
            if (exporter !== undefined) {
              exporter.trade.exportsValueMonthToDateRUSD += cargoValue;
              exporter.trade.dutyPaidMonthToDateRUSD += dutyCost;
              exporter.trade.freightPaidMonthToDateRUSD += freightCost;
            }
          }
          if (destinationCountry !== undefined) {
            destinationCountry.trade.importsValueMonthToDateRUSD += cargoValue;
            destinationCountry.trade.dutyReceivedMonthToDateRUSD += dutyCost;
            if (dutiable) {
              destinationCountry.trade.importQuotaUsedQuantity[goodId] =
                (destinationCountry.trade.importQuotaUsedQuantity[goodId] ?? 0) + lotQuantity;
            }
          }

          // S1 F1: nothing is paid for freight now; the shipper owes the services and buys
          // them tomorrow (the cash for them stays committed in this dispatch's funding).
          if (freightCost > 0 && freightGood !== null) {
            owedByBuilding.set(building.id, (owedByBuilding.get(building.id) ?? 0) + lotQuantity * (freightUnitsPerUnit + legUnitsPerUnit));
          }
          if (dutyCost > 0 && destinationCountry !== undefined) {
            entries.push({
              transactionKind: "customs-duty",
              lines: [
                {
                  accountId: accountByOwner(world, "building", building.id, "customs-duty-expense").id,
                  side: "debit",
                  amountRUSD: dutyCost,
                },
                {
                  accountId: building.operatingCashAccountId,
                  side: "credit",
                  amountRUSD: dutyCost,
                },
                {
                  accountId: destinationCountry.treasuryAccountId,
                  side: "debit",
                  amountRUSD: dutyCost,
                },
                {
                  accountId: accountByOwner(world, "country", destinationCountry.id, "customs-duty-revenue").id,
                  side: "credit",
                  amountRUSD: dutyCost,
                },
              ],
              sourceEntityId: building.id,
              targetEntityId: destinationCountry.id,
            });
          }
        }

        if (!(shippedQuantity > 0) && availableQuantity > 0) {
          noteBlock(origin.id, destination.id, goodId, "funding");
        }
      }
      capacityUse.push({
        routeId: route.id,
        originMarketId: origin.id,
        destinationMarketId: destination.id,
        capacityRUSD,
        usedRUSD,
      });
    }
  }

  // Apply the committed quantities to the origin markets. `remainingByMarket` is the
  // single place that was decremented, so a lot can never be over-sold even when several
  // routes offer it to different destinations in the same phase. Lots left empty (or
  // non-positive) are removed from every market, as before.
  if (shipments.length > 0) {
    for (const market of world.markets) {
      const remaining = remainingByMarket.get(market.id);
      if (remaining === undefined) continue;
      const lots = market.stockLots;
      lots.quantity.set(remaining);
      filterLots(lots, (index) => (lots.quantity[index] ?? 0) > 0);
    }
  }

  // One atomic batch: either every duty posting applies or none does.
  const postings = entries.length === 0 ? [] : postJournalBatch(world.finance, dayIndex, entries);
  if (owedByBuilding.size > 0) {
    for (const entry of world.trade.freightOwed) {
      owedByBuilding.set(entry.buildingId, (owedByBuilding.get(entry.buildingId) ?? 0) + entry.serviceUnits);
    }
    world.trade.freightOwed = [...owedByBuilding]
      .filter(([, units]) => units > 0)
      .sort((left, right) => left[0] - right[0])
      .map(([buildingId, serviceUnits]) => ({ buildingId, serviceUnits }));
  }

  world.trade.shipments = [...world.trade.shipments, ...shipments].sort(
    (left, right) => left.id - right.id,
  );
  if (world.trade.shipments.length > MAX_TRADE_SHIPMENTS) {
    throw new RangeError(
      `trade in-transit shipments exceed the bounded cap of ${String(MAX_TRADE_SHIPMENTS)}`,
    );
  }
  world.trade.nextShipmentId = nextShipmentId;
  world.trade.lastDispatchDay = dayIndex;

  blocked.sort((left, right) => {
    if (left.originMarketId !== right.originMarketId) {
      return left.originMarketId - right.originMarketId;
    }
    if (left.destinationMarketId !== right.destinationMarketId) {
      return left.destinationMarketId - right.destinationMarketId;
    }
    if (left.goodId !== right.goodId) return left.goodId - right.goodId;
    return left.reason < right.reason ? -1 : left.reason > right.reason ? 1 : 0;
  });
  const blockedDiagnostics: TradeBlockedDiagnostic[] = [];
  const seenBlocks = new Set<string>();
  for (const entry of blocked) {
    if (blockedDiagnostics.length >= MAX_TRADE_BLOCKED_DIAGNOSTICS) break;
    const key = `${String(entry.originMarketId)}:${String(entry.destinationMarketId)}:${String(entry.goodId)}:${entry.reason}`;
    if (seenBlocks.has(key)) continue;
    seenBlocks.add(key);
    blockedDiagnostics.push({
      originMarketId: entry.originMarketId,
      destinationMarketId: entry.destinationMarketId,
      goodId: entry.goodId,
      reason: entry.reason,
    });
  }

  const previousDay = world.trade.lastDay;
  world.trade.lastDay = {
    dayIndex,
    dispatchedShipments: shipments.length,
    freightPaidRUSD,
    dutyPaidRUSD,
    ownerFundedRUSD,
    arrivedShipments: previousDay?.dayIndex === dayIndex ? previousDay.arrivedShipments : 0,
    blocked: blockedDiagnostics,
  };

  return {
    dayIndex,
    shipments,
    freightPaidRUSD,
    dutyPaidRUSD,
    ownerFundedRUSD,
    blocked: blockedDiagnostics,
    capacityUse,
    postingIds: postings.map((posting) => posting.id),
  };
}

/**
 * Resolve the owner that funds a building's trade charges beyond its own cash.
 *
 * Private ownership draws on the owner household's cash and equity; state ownership
 * draws on the owning country's treasury and equity. The owner cash account is the
 * building's declared `ownerAccountId`, so no new ownership link is invented.
 */
function ownerFundingFor(
  world: World,
  building: { readonly id: Id; readonly ownerKind: "private" | "state"; readonly ownerAccountId: Id },
): {
  readonly ownerKind: "popBlock" | "country";
  readonly ownerId: Id;
  readonly cashAccountId: Id;
  readonly equityAccountId: Id;
} {
  const ownerKind: "popBlock" | "country" =
    building.ownerKind === "private" ? "popBlock" : "country";
  const cashAccount = findAccountById(world.finance.accounts, building.ownerAccountId);
  if (cashAccount === undefined || cashAccount.ownerId === null) {
    throw new RangeError(
      `building ${String(building.id)} owner account ${String(building.ownerAccountId)} is missing`,
    );
  }
  if (cashAccount.ownerKind !== ownerKind) {
    throw new RangeError(
      `building ${String(building.id)} owner account kind ${cashAccount.ownerKind} does not match ${ownerKind}`,
    );
  }
  const equity = accountByOwner(world, ownerKind, cashAccount.ownerId, "owner-equity");
  return {
    ownerKind,
    ownerId: cashAccount.ownerId,
    cashAccountId: cashAccount.id,
    equityAccountId: equity.id,
  };
}

function inTransitCapReached(world: World, newShipments: number): boolean {
  return world.trade.shipments.length + newShipments >= MAX_TRADE_SHIPMENTS;
}
