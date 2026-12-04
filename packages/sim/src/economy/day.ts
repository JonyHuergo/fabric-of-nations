/**
 * M3f integrated economic day.
 *
 * The population/ageing/demography phases are applied to a staged world, then
 * employment is refreshed, market demand is generated from real state, M3d
 * clears/produces, and M3e settles. The caller (`tick`) publishes the staged
 * world only after every phase succeeds.
 */

import { cloneResourceState } from "./resourceState.js";
import { cloneProvincePriceState, provincePriceReader, updateProvinceOfftake } from "./provincePrices.js";
import { cloneInfrastructureState } from "./infrastructure.js";
import { cloneLabourMarketState } from "./labourState.js";
import { extractFromDeposit, runDiscoveryPhase, type DiscoveryPhaseResult } from "./resources.js";
import {
  accumulateDemography,
  cloneDemographyReport,
  closeDemographyYear,
  populationsByCountry,
} from "./demographyReport.js";
import {
  applyAnnualAgeing,
} from "../population/ageing.js";
import {
  FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY,
  MONEY_TOLERANCE_RUSD,
  SUBSISTENCE_MET_KCAL_SHARE,
  NEED_TIER_ORDER,
  type NeedTier,
} from "../population/constants.js";
import { applyDailyDemography } from "../population/demography.js";
import {
  isDemographicLevelDay,
  updateBlockFoodSufficiency,
  updateDemographicLevels,
} from "../population/demographicLevels.js";
import { demographyFactorsByCountry, demographyFactorsOfBlock } from "./demographyFactors.js";
import { assertValidPopulationDefinitions } from "../population/definitions.js";
import { populationTotal, } from "../population/state.js";
import type {
  NeedGoodResult,
  NeedTierResult,
  PopBlockNeedsResult,
  PopulationDefinitions,
  PopulationInputs,
  PopulationNeedsDayResult,
  PopulationTickResult,
  WealthUpdate,
} from "../population/types.js";
import { updateDailyMilitancy, updateMonthlyWealth } from "../population/wealth.js";
import { dayIndexToCivilDate, daysInMonth, daysInYear } from "../calendar.js";
import { inIdOrder } from "../ordering.js";
import { assertValidWorld, assertValidWorldForTick, type World } from "../world.js";
import type { DayIndex, Id } from "../types.js";
import { freightGoodId } from "./purchaseGoods.js";
import type { DayPhaseObserver, DayResultDetail } from "../population/types.js";
import { buildBuildingCapacityIndex, computeBuildingCapacity } from "./production.js";
import { runCountryAIPhase, type CountryAIPhaseResult } from "./ai.js";
import { buildFinanceIndex, cloneFinanceState, type FinanceIndex } from "./accounts.js";
import {
  applyDwellingPurchases,
  NEED_TIER_CODE,
  buildLesHouseholdDemand,
  initialiseSmoothedPrices,
  type LesHouseholdDemand,
} from "./householdDemand.js";
import {
  demandSystemOf,
  updateHouseholdIncomeAndHousing,
  updateSmoothedPrices,
  type HousingDayResult,
} from "./demandDay.js";
import type { HouseholdCountryDemand } from "./householdDemand.js";

/** P6 (D-153): the demand system's day (planned spending and housing). */
export interface EconomyDemandDayResult {
  readonly categoryKeys: readonly string[];
  readonly byCountry: readonly HouseholdCountryDemand[];
  readonly housing: HousingDayResult;
}
import { buildProvinceOwnerMap, copyCountry, copyCurrency, copyCurrencyValuation } from "./country.js";
import { closeFinancePeriod, type FinanceCloseResult } from "./period.js";
import { runFiscalPhase, type FiscalPhaseResult } from "./fiscal.js";
import { runBusinessTaxPhase, type BusinessTaxPhaseResult } from "./businessTax.js";
import {
  runIndustrialSubsidyPhase,
  type IndustrialSubsidyPhaseResult,
} from "./industrial.js";
import {
  runConstructionPhase,
  type ConstructionPhaseResult,
} from "./construction.js";
import { runDebtPhase, type DebtPhaseResult } from "./debt.js";
import type { MigrationDayResult } from "./migrationResult.js";
import { runLabourMonthPhase, type LabourMonthPhaseResult } from "./mobility.js";
import { runInvestmentMonth, runOpeningInvestment, type InvestmentMonthResult } from "./investment.js";
import { runRefinanceMonth, type RefinanceMonthResult } from "./refinance.js";
import {
  runTradeArrivals,
  runTradeDispatchPhase,
  type TradeArrivalResult,
  type TradeDispatchResult,
} from "./trade.js";
import { runMonetaryPhase, type MonetaryPhaseResult } from "./monetary.js";
import { mintStandingOffers } from "./mint.js";
import { runMilitaryPhase, type MilitaryPhaseResult } from "./military.js";
import {
  runProfitDistributionPhase,
  type ProfitDistributionResult,
} from "./profit.js";
import {
  buildMarketDayLookups,
  runMarketDay,
  type HouseholdDemandColumns,
  type HouseholdDemandRecord,
  type MarketDayInput,
  type MarketDayResult,
  type ProductionDemandRecord,
} from "./market.js";
import { settleMarketDays, settledHouseholds, type MarketSettlementResult } from "./settlement.js";
import { productionBuildingColumns } from "./productionColumns.js";
import {
  EMPTY_OWN_CONSUMPTION,
  planOwnConsumption,
  type OwnConsumptionEntry,
  type OwnConsumptionPlan,
} from "./agriculture.js";
import { assertValidEconomyDefinitions } from "./definitions.js";
import { runPoliticsDayStart, runUnrestPhase } from "./politics.js";
import {
  runLaborMonthStart,
  runTrainingPhase,
  type TrainingPhaseResult,
} from "./labor.js";
import {
  assertTechnologyStateMatchesDefinitions,
  hasResearchedTechnology,
  runEducationPhase,
  type EducationPhaseResult,
} from "./technology.js";
import {
  assertValidEmploymentState,
  checkAndTrimEmploymentAfterDemography,
  isEmploymentRefreshDue,
  refreshEmploymentIfDue,
  repairEmploymentAfterDemographyWithOutcome,
} from "./employment.js";
import type {
  BuildingDef,
  EconomyDefinitions,
  FinancialAccount,
} from "./types.js";

import { measureBlockTotals, personsOfBlock, workingAgeOfBlock, type BlockTotals } from "../population/blockTotals.js";
import { createNeedsColumns, needsReader, NEED_TIER_COUNT } from "../population/needsColumns.js";
import { populationFields, clonePopulationTable } from "../population/blockTable.js";
import { cloneLotList } from "./lotList.js";
import { computeSupplyResponse, updateOfftake, utilisationOf, type SupplyResponse } from "./supplyResponse.js";
import { recordUtilisation } from "./utilisationRecord.js";
import { runSpoilagePhase, type SpoilagePhaseResult } from "./spoilage.js";
import { createDayScratch, scratchF64, scratchI32, scratchU8, type DayScratch } from "./dayScratch.js";
/**
 * One day's household demand in columns (D-139): one row per (block, market tier,
 * good), in canonical (block, tier, good) order, so a block's rows are contiguous.
 * Replaces one record and one meta object per row (about 34,000 of each a day).
 */
interface HouseholdDemandBuild {
  readonly count: number;
  readonly popBlockId: ArrayLike<number>;
  readonly marketId: ArrayLike<number>;
  readonly tier: ArrayLike<number>;
  /** D-158: `NEED_TIER_CODE` of each row. */
  readonly needTierCode: ArrayLike<number>;
  readonly goodId: ArrayLike<number>;
  readonly desired: ArrayLike<number>;
  readonly funded: ArrayLike<number>;
  /** First row and end row of each block by block id (-1: no rows). */
  readonly rowStart: ArrayLike<number>;
  readonly rowEnd: ArrayLike<number>;
  /** Record objects for the full-detail day result (D-137); empty in summary detail. */
  readonly records: HouseholdDemandRecord[];
}

function marketByProvince(world: World): Map<Id, Id> {
  const map = new Map<Id, Id>();
  for (const province of world.provinceEconomies) {
    if (province.marketId !== null) map.set(province.id, province.marketId);
  }
  return map;
}

export interface EconomyDayResult {
  readonly population: PopulationTickResult;
  readonly economy: {
    /** First market's clearing result, retained for single-market callers. */
    readonly market: MarketDayResult;
    /** Every cleared market in ascending id order. */
    readonly markets: readonly MarketDayResult[];
    readonly settlement: MarketSettlementResult;
    readonly fiscal: FiscalPhaseResult;
    /** M9 education payroll, literacy update, and research work. */
    readonly education: EducationPhaseResult;
    /** E5 training payroll/stipend and qualification update. */
    readonly training: TrainingPhaseResult;
    /** E4 sectoral production subsidies paid after verified output. */
    readonly industrialSubsidy: IndustrialSubsidyPhaseResult;
    /** E2 month-end business-profit tax assessment and collection. */
    readonly businessTax: BusinessTaxPhaseResult;
    /** E3 public-construction labor, spending, and completion. */
    readonly construction: ConstructionPhaseResult;
    /** M6 country-AI evaluation and validated fiscal-policy changes. */
    readonly ai: CountryAIPhaseResult;
    /** M5b daily debt service and month-end deficit financing. */
    readonly debt: DebtPhaseResult;
    readonly migration: MigrationDayResult;
    /** E6a consignments delivered into destination markets before clearing. */
    readonly tradeArrivals: TradeArrivalResult;
    /** E6a profitable capacity-limited shipments dispatched after settlement. */
    readonly trade: TradeDispatchResult;
    /** E6b managed FX valuation, revaluation, month-end capture, and price index. */
    readonly monetary: MonetaryPhaseResult;
    /** M10 movement, combat, occupation, upkeep, and peace acceptance. */
    readonly military: MilitaryPhaseResult;
    readonly employment: ReturnType<typeof refreshEmploymentIfDue>;
    readonly householdDemands: readonly HouseholdDemandRecord[];
    readonly productionDemands: readonly ProductionDemandRecord[];
    readonly fallbackUsed: boolean;
    /** Non-null only on a civil month-end, after the month-end wealth update (D-047). */
    readonly financeClose: FinanceCloseResult | null;
    /** M5a month-end allocation; applied false when the policy is disabled. */
    readonly profitDistribution: ProfitDistributionResult | null;
    /** S1 F4: the month-end investment step (null on other days). */
    readonly investment: InvestmentMonthResult | null;
    /** S1 §42 B1: the opening's orders, on a world's first day (null on other days). */
    readonly openingInvestment: InvestmentMonthResult | null;
    /** S1 F8: the month-end refinancing by owners (null on other days). */
    readonly refinance: RefinanceMonthResult | null;
    /**
     * P5 (D-143 §2): food kept by owner households from their own farms today, in
     * (block, building, good) order. Production's outputs are the marketed remainder.
     */
    readonly ownConsumption: readonly OwnConsumptionEntry[];
    /** S1 F2 (plan §11.2): the day's utilisation of each building and what it withheld. */
    readonly supply: SupplyResponse;
    /** S1 F2 (plan §11.3): perishable stock lost in the markets today (transit: `tradeArrivals`). */
    readonly spoilage: SpoilagePhaseResult;
    /** P5 (D-143 §4): deposits found by this month's prospecting (first civil day). */
    readonly discovery: DiscoveryPhaseResult;
    /** P6 (D-153): planned household spending by country and the day's housing; null on the tier path. */
    readonly demand: EconomyDemandDayResult | null;
  };
}

function quantityTolerance(...values: number[]): number {
  let scale = 1;
  for (const value of values) scale = Math.max(scale, Math.abs(value));
  return 1e-9 * scale;
}

/** Deep-copy authoritative world state, including every typed array and nested record. */
export function cloneWorld(
  source: World,
  options: {
    readonly validate?: boolean;
    readonly shareImmutableSummaries?: boolean;
  } = {},
): World {
  if (options.validate !== false) assertValidWorld(source);
  return {
    ...source,
    provinceEconomies: source.provinceEconomies.map((province) => ({
      ...province,
      popBlockIds: [...province.popBlockIds],
      buildingInstanceIds: [...province.buildingInstanceIds],
      wageRUSDPerYearByProfession: [...province.wageRUSDPerYearByProfession],
    })),
    countries: source.countries.map(copyCountry),
    currencies: source.currencies.map(copyCurrency),
    currencyValuations: source.currencyValuations.map(copyCurrencyValuation),
    // D-159: the population table is copied as its arrays.
    ...populationFields(clonePopulationTable(source.population)),
    buildings: source.buildings.map((building) => ({ ...building })),
    employment: source.employment.map((assignment) => ({ ...assignment })),
    markets: source.markets.map((market) => ({
      ...market,
      priceRUSD: [...market.priceRUSD],
      stockLots: cloneLotList(market.stockLots),
      priceSmoothedRUSD: [...market.priceSmoothedRUSD],
      offtakeSmoothed: [...market.offtakeSmoothed],
    })),
    finance: cloneFinanceState(
      source.finance,
      options.shareImmutableSummaries === true
        ? { shareImmutableSummaries: true }
        : {},
    ),
    profitDistribution: { ...source.profitDistribution },
    countryAI: { ...source.countryAI },
    technology: { ...source.technology },
    politics: {
      ...source.politics,
      eventQueue: source.politics.eventQueue.map((event) => ({ ...event })),
      eventLog: source.politics.eventLog.map((entry) => ({ ...entry })),
    },
    construction: {
      ...source.construction,
      projects: source.construction.projects.map((project) => ({
        ...project,
        materials: project.materials.map((material) => ({ ...material })),
      })),
      history: source.construction.history.map((aggregate) => ({ ...aggregate })),
      profitRuns: source.construction.profitRuns.map((run) => ({ ...run })),
    },
    trade: {
      ...source.trade,
      routes: source.trade.routes.map((route) => ({ ...route })),
      shipments: source.trade.shipments.map((shipment) => ({ ...shipment })),
      lastDay:
        source.trade.lastDay === null
          ? null
          : {
              ...source.trade.lastDay,
              blocked: source.trade.lastDay.blocked.map((entry) => ({ ...entry })),
            },
    },
    demography: cloneDemographyReport(source.demography),
    resources: cloneResourceState(source.resources),
    labourMarket: cloneLabourMarketState(source.labourMarket),
    provincePrices: cloneProvincePriceState(source.provincePrices),
    infrastructure: cloneInfrastructureState(source.infrastructure),
    priceIndex: {
      ...source.priceIndex,
      basket: source.priceIndex.basket.map((item) => ({ ...item })),
      basePrices: source.priceIndex.basePrices.map((base) => ({
        marketId: base.marketId,
        prices: [...base.prices],
      })),
      observations: source.priceIndex.observations.map((observation) => ({
        ...observation,
        countries: observation.countries.map((entry) => ({ ...entry })),
      })),
    },
    monetary: {
      ...source.monetary,
      currencies: source.monetary.currencies.map((record) => ({ ...record })),
    },
    military: {
      ...source.military,
      armies: source.military.armies.map((army) => ({ ...army })),
      wars: source.military.wars.map((war) => ({ ...war })),
      relations: source.military.relations.map((relation) => ({ ...relation })),
      peaceOffers: source.military.peaceOffers.map((offer) => ({ ...offer })),
      casualties: source.military.casualties.map((record) => ({ ...record })),
    },
    // P2: occupation and cession write province ownership during the day (D-118),
    // so the political record is part of the isolated copy.
    provinces: {
      ...source.provinces,
      ownership: source.provinces.ownership.map((entry) => ({
        ...entry,
        claimantPolityIds: [...entry.claimantPolityIds],
      })),
      transfers: source.provinces.transfers.map((record) => ({
        ...record,
        provinceIds: [...record.provinceIds],
      })),
    },
    diagnostics: {
      ...source.diagnostics,
      recentWarnings: [...source.diagnostics.recentWarnings],
    },
  };
}

/**
 * Internal hot-path clone for the staged economic day.
 *
 * The caller has already validated the source, and the staged day may share
 * immutable closed-period summaries because the only writer appends a new summary
 * to its own array. Public `cloneWorld` keeps full summary isolation.
 */
export function cloneWorldForTick(source: World): World {
  return cloneWorld(source, { validate: false, shareImmutableSummaries: true });
}

function accountByOwner(
  index: FinanceIndex,
  ownerKind: "popBlock" | "building",
  ownerId: Id,
): FinancialAccount {
  return index.get(ownerKind, ownerId, ownerKind === "popBlock" ? "household-cash" : "operating-cash");
}

/**
 * P5b (D-146, C-21): whether a technology-gated need item is wanted in a province
 * today — its owner knows the technology, or its market holds stock of the good.
 */
function needGate(world: World): (provinceId: Id, marketId: Id, technologyId: Id, goodId: Id) => boolean {
  const owners = buildProvinceOwnerMap(world);
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  const stockByMarket = new Map<Id, Set<number>>();
  for (const market of world.markets) {
    const goods = new Set<number>();
    const lots = market.stockLots;
    for (let index = 0; index < lots.count; index += 1) if ((lots.quantity[index] ?? 0) > 0) goods.add(lots.good[index] ?? 0);
    stockByMarket.set(market.id, goods);
  }
  return (provinceId, marketId, technologyId, goodId) => {
    if (stockByMarket.get(marketId)?.has(goodId) === true) return true;
    const ownerId = owners.get(provinceId);
    const owner = ownerId === undefined ? undefined : countryById.get(ownerId);
    return owner !== undefined && hasResearchedTechnology(owner, technologyId);
  };
}

function criticalGoodIds(
  definitions: EconomyDefinitions,
  needs: PopulationDefinitions["needs"],
): Set<Id> {
  const byKey = new Map(definitions.goods.map((good) => [good.key, good.id]));
  const critical = new Set<Id>();
  for (const tier of needs) {
    if (tier.tier !== "subsistence" && tier.tier !== "basic") continue;
    for (const item of tier.items) {
      const goodId = byKey.get(item.goodKey);
      if (goodId !== undefined) critical.add(goodId);
    }
  }
  return critical;
}

function productionTier(definition: BuildingDef, critical: ReadonlySet<Id>): 2 | 5 {
  if (definition.isEssentialInfrastructure) return 2;
  if (definition.outputs.some((output) => critical.has(output.goodId))) return 2;
  return 5;
}

/**
 * P5b (plan §4.2): commit the day's extraction of every market through
 * `extractFromDeposit`. Production already capped each building at its deposit's
 * remaining stock, so every request is met in full; anything else is an integrity
 * failure, not a quantity to round away.
 */
function commitExtraction(world: World, results: readonly MarketDayResult[]): void {
  for (const result of results) {
    // D-160: the building results through their typed columns (every detail).
    const produced = productionBuildingColumns(result.production);
    for (let row = 0; row < produced.rows; row += 1) {
      const depositId = produced.extractionDeposit[row] ?? -1;
      const quantity = produced.extractionQuantity[row] ?? 0;
      if (depositId < 0 || !(quantity > 0)) continue;
      const taken = extractFromDeposit(world, depositId, quantity);
      if (Math.abs(taken - quantity) > quantityTolerance(quantity)) {
        throw new RangeError(
          `building ${String(produced.buildingId[row] ?? 0)} extracted ${String(quantity)} but its deposit had ${String(taken)}`,
        );
      }
    }
  }
}

/**
 * S1 F4 and F8: what each owner block paid today out of its saving (its expansions, and at a
 * month-end its buildings' working capital), RUSD; added back to the day's measured income.
 */
function savingSpentByBlock(
  invested: ReadonlyMap<Id, number>,
  refinance: RefinanceMonthResult | null,
): ReadonlyMap<Id, number> {
  if (refinance === null || refinance.paidByBlock.size === 0) return invested;
  const merged = new Map(invested);
  for (const [blockId, paid] of refinance.paidByBlock) merged.set(blockId, (merged.get(blockId) ?? 0) + paid);
  return merged;
}

function buildProductionDemands(
  world: World,
  definitions: EconomyDefinitions,
  populationDefinitions: PopulationDefinitions,
  mode: "full" | "cash",
  index: FinanceIndex,
  cap: { cappedBuildings: number } = { cappedBuildings: 0 },
  capacityOf: (buildingId: Id) => ReturnType<typeof computeBuildingCapacity> = (() => {
    const capacityIndex = buildBuildingCapacityIndex(world, definitions);
    return (buildingId: Id) => computeBuildingCapacity(world, definitions, buildingId, capacityIndex);
  })(),
  /** S1 F2: the day's utilisation of each building; absent means 1 (no supply rule). */
  supply?: SupplyResponse,
): ProductionDemandRecord[] {
  const provinceToMarket = marketByProvince(world);
  const critical = criticalGoodIds(definitions, populationDefinitions.needs);
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  // D-137/D-158: each definition's purchases once: recipe inputs in ascending good order,
  // then (when it has any) optional and maintenance inputs merged in by a stable sort on
  // the good, exactly the order the per-building list and sort produced.
  interface PurchaseSpec {
    readonly goodId: number;
    /** 0 = recipe input (per TU), 1 = optional input (per TU), 2 = maintenance (per level); 3 = freight (rows only). */
    readonly kind: 0 | 1 | 2;
    readonly perUnit: number;
  }
  const specsByDefinition = new Map<Id, readonly PurchaseSpec[]>();
  const specsOf = (definition: BuildingDef): readonly PurchaseSpec[] => {
    let specs = specsByDefinition.get(definition.id);
    if (specs !== undefined) return specs;
    const list: PurchaseSpec[] = [...definition.inputs]
      .sort((left, right) => left.goodId - right.goodId)
      .map((input) => ({ goodId: input.goodId, kind: 0, perUnit: input.quantityPerThroughputUnit }));
    const hasExtras =
      (definition.optionalInputs?.length ?? 0) > 0 || (definition.maintenanceInputs?.length ?? 0) > 0;
    if (hasExtras) {
      for (const item of definition.optionalInputs ?? []) list.push({ goodId: item.goodId, kind: 1, perUnit: item.quantityPerThroughputUnit });
      for (const item of definition.maintenanceInputs ?? []) list.push({ goodId: item.goodId, kind: 2, perUnit: item.quantityPerLevelPerDay });
      list.sort((left, right) => left.goodId - right.goodId);
    }
    specs = list;
    specsByDefinition.set(definition.id, specs);
    return specs;
  };
  const operatingCashTable = index.ownerAccountIds("building", "operating-cash");
  const balances = index.accounts.balance;
  const records: ProductionDemandRecord[] = [];
  const quantities: number[] = [];
  const goods: number[] = [];
  const kinds: number[] = [];
  // S1 F1: transport services each shipper owes for yesterday's freight, bought today in
  // its own (the origin) market at tier 5, with its other purchases and the same cash ratio.
  const freightGood = freightGoodId(definitions);
  const owedByBuilding = new Map<Id, number>();
  for (const entry of world.trade.freightOwed) owedByBuilding.set(entry.buildingId, entry.serviceUnits);
  const provincePrice = provincePriceReader(world.provincePrices, definitions.goods.length);

  for (const building of inIdOrder(world.buildings)) {
    if (!building.operational) continue;
    const definition = definitionById.get(building.definitionId);
    if (definition === undefined) continue;
    const marketId = provinceToMarket.get(building.provinceId);
    if (marketId === undefined) {
      throw new RangeError(`building ${String(building.id)} is in a province with no market`);
    }
    const market = marketById.get(marketId);
    if (market === undefined) throw new RangeError(`missing market ${String(marketId)}`);
    const specs = specsOf(definition);
    const owedFreight = freightGood === null ? 0 : (owedByBuilding.get(building.id) ?? 0);
    if (specs.length === 0 && !(owedFreight > 0)) continue;
    // S1 F1: maintenance is the building's upkeep, bought per level by every operational
    // building, staffed or not (Q29); recipe and optional inputs follow today's capacity,
    // so an idle or recipe-less building (a warehouse) buys maintenance only.
    const capacity = capacityOf(building.id);
    // S1 F2 (plan §11.2): recipe and optional inputs for capacity × the day's utilisation.
    const utilisation = supply === undefined ? 1 : utilisationOf(supply, building.id);
    const capacityTU = capacity.isProductionBuilding && capacity.capacityTU > 0 ? capacity.capacityTU * utilisation : 0;
    // P5b (D-146): optional inputs (fertiliser) for today's capacity and maintenance goods
    // for the building's levels, both at the non-critical producer tier 5.
    quantities.length = 0;
    goods.length = 0;
    kinds.length = 0;
    let freightPlaced = !(owedFreight > 0);
    let desiredCost = 0;
    for (let item = 0; item < specs.length; item += 1) {
      const spec = specs[item] as PurchaseSpec;
      if (!freightPlaced && (freightGood ?? 0) < spec.goodId) {
        goods.push(freightGood ?? 0);
        kinds.push(3);
        quantities.push(owedFreight);
        freightPlaced = true;
      }
      let quantity = spec.kind === 2 ? spec.perUnit * building.level : spec.perUnit * capacityTU;
      // A shipper that also buys transport services as maintenance buys both in one row.
      if (!freightPlaced && spec.goodId === freightGood) {
        quantity += owedFreight;
        freightPlaced = true;
      }
      goods.push(spec.goodId);
      kinds.push(spec.kind);
      quantities.push(quantity);
    }
    if (!freightPlaced) {
      goods.push(freightGood ?? 0);
      kinds.push(3);
      quantities.push(owedFreight);
    }
    // S1 §45.15 (item 4): a producer funds its purchases at its province's opening price.
    for (let item = 0; item < goods.length; item += 1) {
      desiredCost += (quantities[item] ?? 0) * provincePrice(building.provinceId, goods[item] ?? 0, market.priceRUSD);
    }
    let ratio = 1;
    if (mode === "cash") {
      const accountId = building.id >= 0 && building.id < operatingCashTable.length ? (operatingCashTable[building.id] ?? -1) : -1;
      const position = accountId < 0 ? -1 : index.position(accountId);
      const balance = position < 0 ? accountByOwner(index, "building", building.id).balanceRUSD : (balances[position] ?? 0);
      const available = Math.max(0, balance - MONEY_TOLERANCE_RUSD);
      ratio = desiredCost > 0 ? Math.min(1, available / desiredCost) : 1;
      if (ratio < 1) cap.cappedBuildings += 1;
    }
    const tier = productionTier(definition, critical);
    for (let item = 0; item < goods.length; item += 1) {
      const quantity = quantities[item] ?? 0;
      const funded = quantity * ratio;
      if (!(funded > 0)) continue;
      records.push({
        buyerBuildingId: building.id,
        tier: kinds[item] === 0 ? tier : 5,
        goodId: goods[item] ?? 0,
        desiredQuantity: quantity,
        fundedQuantity: funded,
      });
    }
  }
  // Buildings and their definitions' inputs are in ascending id order, so the
  // records are already in canonical (buyer, good) order.
  return records;
}

function makeMarketInput(
  populationDefinitions: PopulationDefinitions,
  dayIndex: DayIndex,
  marketId: Id,
  household: readonly HouseholdDemandRecord[],
  production: readonly ProductionDemandRecord[],
): MarketDayInput {
  return {
    dayIndex,
    marketId,
    needs: populationDefinitions.needs,
    householdDemands: household,
    productionDemands: production,
  };
}

function buildNeedsResult(
  world: World,
  definitions: EconomyDefinitions,
  household: HouseholdDemandBuild,
  markets: readonly MarketDayResult[],
  settlement: MarketSettlementResult,
  detail: DayResultDetail,
  /** Fulfilled quantity per household demand row (D-139); NaN marks a missing result. */
  fulfilledByRecord: Float64Array,
  /** P4: dietary energy per unit of each good id, kcal (0 for non-food goods). */
  kcalByGoodId: Float64Array,
  /** P5 (D-143 §2): food kept from own farms; it counts toward calories eaten. */
  ownConsumption: OwnConsumptionPlan = EMPTY_OWN_CONSUMPTION,
  /** D-158: the day's measured block totals (cells summed when absent). */
  totals?: BlockTotals,
): PopulationNeedsDayResult {
  const full = detail === "full";
  // D-160: each block's household settlement through the result's columns (every detail).
  const settled = settledHouseholds(settlement);
  // D-158: opening prices by market id in one table (no map lookup per row).
  let maxMarketId = 0;
  for (const market of markets) if (market.marketId > maxMarketId) maxMarketId = market.marketId;
  const pricesByMarketId: (readonly number[] | undefined)[] = new Array<readonly number[] | undefined>(maxMarketId + 1);
  for (const market of markets) pricesByMarketId[market.marketId] = market.openingPrices;
  const ordered = inIdOrder(world.popBlocks);
  const columns = createNeedsColumns(ordered.length);
  const blocks: PopBlockNeedsResult[] = [];

  for (let position = 0; position < ordered.length; position += 1) {
    const block = ordered[position] as World["popBlocks"][number];
    const population = personsOfBlock(totals, block);
    const rangeStart = block.id < household.rowStart.length ? (household.rowStart[block.id] ?? -1) : -1;
    const start = rangeStart < 0 ? 0 : rangeStart;
    const end = rangeStart < 0 ? 0 : (household.rowEnd[block.id] ?? rangeStart);
    if (!settled.has(block.id)) {
      throw new RangeError(`missing household settlement for popBlock ${String(block.id)}`);
    }
    const tierResults: NeedTierResult[] = [];
    let lowerMet = true;
    let kcalConsumed = 0;
    // P5: kept food is eaten; a subsistence tier fully covered in kind has no market
    // rows and is met.
    const kept = ownConsumption.byBlock.get(block.id);
    let keptAny = false;
    if (kept !== undefined && population > 0) {
      for (let goodId = 0; goodId < kept.length; goodId += 1) {
        const quantity = kept[goodId] ?? 0;
        if (quantity > 0) {
          kcalConsumed += quantity * (kcalByGoodId[goodId] ?? 0);
          keptAny = true;
        }
      }
    }

    // S1 §41 (R16): subsistence is met when the day's calories, kept food and food bought at
    // any tier, reach the requirement; a row of the tier left short (a retail margin, one good
    // out of stock) does not make a fed household hungry.
    let kcalToday = kcalConsumed;
    // S1 §41 (Q163): what the block's means fund today, kept food and funded purchases.
    let kcalFunded = kcalConsumed;
    for (let row = start; row < end; row += 1) {
      kcalFunded += (household.funded[row] ?? 0) * (kcalByGoodId[household.goodId[row] ?? 0] ?? 0);
    }
    for (let row = start; row < end; row += 1) {
      kcalToday += (fulfilledByRecord[row] ?? 0) * (kcalByGoodId[household.goodId[row] ?? 0] ?? 0);
    }
    const kcalRequired = population * FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY * SUBSISTENCE_MET_KCAL_SHARE;
    const caloriesMet = population > 0 && kcalToday + quantityTolerance(kcalRequired, kcalToday) >= kcalRequired;

    for (let tierIndex = 0; tierIndex < NEED_TIER_ORDER.length; tierIndex += 1) {
      const tier = NEED_TIER_ORDER[tierIndex] as NeedTier;
      const code = NEED_TIER_CODE[tier];
      // D-139: a block's rows are contiguous; each need tier takes them in row order.
      let rowCount = 0;
      for (let row = start; row < end; row += 1) if (household.needTierCode[row] === code) rowCount += 1;
      const active = population > 0 && lowerMet && (rowCount > 0 || (tier === "subsistence" && keptAny));
      let desiredCost = 0;
      let fundedCost = 0;
      let spent = 0;
      let allMet = true;
      // D-158: per-good results are built in full detail only.
      const goods: NeedGoodResult[] = full ? [] : NO_NEED_GOODS;
      if (rowCount > 0) {
        for (let row = start; row < end; row += 1) {
          if (household.needTierCode[row] !== code) continue;
          const fulfilledQuantity = fulfilledByRecord[row] ?? Number.NaN;
          if (Number.isNaN(fulfilledQuantity)) throw new RangeError("missing market household demand result");
          const marketId = household.marketId[row] ?? 0;
          const marketOpeningPrices = marketId >= 0 && marketId <= maxMarketId ? pricesByMarketId[marketId] : undefined;
          if (marketOpeningPrices === undefined) {
            throw new RangeError(`missing market ${String(marketId)} for household demand`);
          }
          const goodId = household.goodId[row] ?? 0;
          const desired = household.desired[row] ?? 0;
          const funded = household.funded[row] ?? 0;
          const price = marketOpeningPrices[goodId] ?? 0;
          desiredCost += desired * price;
          fundedCost += funded * price;
          spent += fulfilledQuantity * price;
          kcalConsumed += fulfilledQuantity * (kcalByGoodId[goodId] ?? 0);
          if (!active || fulfilledQuantity + quantityTolerance(desired, fulfilledQuantity) < desired) {
            allMet = false;
          }
          // Per-good detail is diagnostic only (`summary` omits it, D-137).
          if (population > 0 && full) {
            goods.push({
              goodKey: definitions.goods[goodId]?.key ?? String(goodId),
              desired,
              funded,
              fulfilled: fulfilledQuantity,
              unmetDesired: Math.max(0, desired - fulfilledQuantity),
              unmetFunded: Math.max(0, funded - fulfilledQuantity),
            });
          }
        }
      }
      const fullyMet = active && (tier === "subsistence" ? caloriesMet : allMet);
      const cell = position * NEED_TIER_COUNT + tierIndex;
      columns.active[cell] = active ? 1 : 0;
      columns.fullyMet[cell] = fullyMet ? 1 : 0;
      columns.desiredCostRUSD[cell] = active ? desiredCost : 0;
      columns.fundedCostRUSD[cell] = active ? fundedCost : 0;
      columns.spentRUSD[cell] = active ? spent : 0;
      if (full) {
        // D-158: one object per tier serves as its summary and its result.
        tierResults.push({
          tier,
          active,
          fullyMet,
          desiredCostRUSD: active ? desiredCost : 0,
          fundedCostRUSD: active ? fundedCost : 0,
          spentRUSD: active ? spent : 0,
          goods: active ? goods : NO_NEED_GOODS,
        });
      }
      if (active && !fullyMet) lowerMet = false;
    }

    columns.blockId[position] = block.id;
    columns.population[position] = population;
    columns.kcalConsumed[position] = kcalConsumed;
    columns.kcalFunded[position] = kcalFunded;
    if (full) {
      const spent = settled.marketPurchasesRUSD(block.id);
      const budgetStart = settled.initialCashRUSD(block.id);
      blocks.push({
        popBlockId: block.id,
        population,
        budgetStartBeforeNeedsRUSD: budgetStart,
        budgetEndAfterNeedsRUSD: budgetStart - spent,
        spentRUSD: spent,
        kcalConsumed,
        kcalFunded,
        tiers: tierResults,
        tierSummaries: tierResults,
      });
    }
  }

  const initialSupplyByGood: Record<string, number> = {};
  const remainingSupplyByGood: Record<string, number> = {};
  const consumedSupplyByGood: Record<string, number> = {};
  for (const good of definitions.goods) {
    let initial = 0;
    let closing = 0;
    let consumed = 0;
    for (const market of markets) {
      const flow = market.inventory[good.id]?.goodId === good.id ? market.inventory[good.id] : market.inventory.find((item) => item.goodId === good.id);
      initial += flow?.openingStock ?? 0;
      closing += flow?.closingStock ?? 0;
      consumed += flow?.householdConsumption ?? 0;
    }
    initialSupplyByGood[good.key] = initial;
    remainingSupplyByGood[good.key] = closing;
    consumedSupplyByGood[good.key] = consumed;
  }
  // D-158: the per-block objects exist in full detail only; the columns always.
  return { blocks, columns, initialSupplyByGood, remainingSupplyByGood, consumedSupplyByGood };
}

/** D-158: the shared empty per-good list (never written). */
const NO_NEED_GOODS: NeedGoodResult[] = [];

function updateNeedsCounters(world: World, needs: PopulationNeedsDayResult): void {
  // D-158: the result's columns (or, from other callers, its objects) by block position.
  const reader = needsReader(world.popBlocks, needs);
  for (let position = 0; position < world.popBlocks.length; position += 1) {
    const block = world.popBlocks[position] as World["popBlocks"][number];
    if (!reader.has(position)) throw new RangeError(`missing needs result for popBlock ${String(block.id)}`);
    const population = reader.population(position);
    if (population === 0) {
      block.unmetSubsistenceDays = 0;
      block.unmetBasicDays = 0;
      block.comfortFulfilledDays = 0;
      continue;
    }
    const met = (tier: NeedTier): boolean => reader.active(position, tier) && reader.fullyMet(position, tier);
    if (met("subsistence")) {
      block.unmetSubsistenceDays = 0;
    } else {
      block.unmetSubsistenceDays += 1;
    }
    if (met("basic")) {
      block.unmetBasicDays = 0;
    } else {
      block.unmetBasicDays += 1;
    }
    if (met("comfort")) {
      block.comfortFulfilledDays += 1;
    } else {
      block.comfortFulfilledDays = 0;
    }
    // P4 (D-142): food sufficiency from the calories actually bought today.
    updateBlockFoodSufficiency(block, population, reader.kcalConsumed(position), reader.kcalFunded(position));
  }
}

/** P4: kcal per unit by good id from the population definitions' food energy. */
function kcalByGoodIdOf(
  economyDefinitions: EconomyDefinitions,
  populationDefinitions: PopulationDefinitions,
): Float64Array {
  const byKey = new Map(populationDefinitions.foodEnergy.map((entry) => [entry.goodKey, entry.kcalPerUnit]));
  let maxId = 0;
  for (const good of economyDefinitions.goods) maxId = Math.max(maxId, good.id);
  const table = new Float64Array(maxId + 1);
  for (const good of economyDefinitions.goods) table[good.id] = byKey.get(good.key) ?? 0;
  return table;
}

function isLastDayOfMonth(dayIndex: DayIndex): boolean {
  const date = dayIndexToCivilDate(dayIndex);
  return date.day === daysInMonth(date.year, date.month);
}

/**
 * Build the existing M2 wealth inputs from authoritative M3 state.
 *
 * The GDD formula needs annual per-capita income and the current subsistence
 * basket cost. M3 has no monthly income accumulator, so the current day's
 * actual settled household income (wages plus welfare received) is annualized
 * by the civil year. Household cash assets are deliberately not treated as
 * income. M4c mandatory payments are the income tax actually withheld that day.
 *
 * This is the GDD §6.5 convention exactly: settlement wages plus welfare. Government
 * payroll paid outside settlement (administration, education, training, military)
 * is deliberately excluded from this wealth input; it is never treated as received
 * before its payment posting. Construction wages are taxed at their own payment
 * path under the E3 rule but are likewise outside this settlement-based wealth
 * input. See D-084.
 */
function economicWealthInputs(
  world: World,
  definitions: EconomyDefinitions,
  markets: readonly MarketDayResult[],
  settlement: MarketSettlementResult,
  fiscal: FiscalPhaseResult,
  dayIndex: DayIndex,
): PopulationInputs {
  const year = dayIndexToCivilDate(dayIndex).year;
  const settled = settledHouseholds(settlement);
  const fiscalByBlock = new Map(
    fiscal.blocks.map((entry) => [entry.popBlockId, entry]),
  );
  const referenceMarket = markets[0];
  const prices = definitions.goods.map((good) => ({
    goodKey: good.key,
    unitPriceRUSD: referenceMarket?.updatedPrices[good.id] ?? 0,
  }));
  // D-157: the world population is the same for every good (summed once, in the same order).
  let population = 0;
  for (const block of world.popBlocks) population += populationTotal(block);
  const supply = definitions.goods.map((good) => {
    let closing = 0;
    for (const market of markets) {
      const flow = market.inventory.find((entry) => entry.goodId === good.id);
      closing += flow?.closingStock ?? 0;
    }
    return {
      goodKey: good.key,
      availableQuantityPerCapita: population > 0 ? closing / population : 0,
    };
  });
  const income = world.popBlocks.map((block) => {
    const population = populationTotal(block);
    if (!settled.has(block.id)) {
      throw new RangeError(`missing household settlement for popBlock ${String(block.id)}`);
    }
    const fiscalBlock = fiscalByBlock.get(block.id);
    const welfareReceived = fiscalBlock?.welfareReceivedRUSD ?? 0;
    const incomeTax = fiscalBlock?.incomeTaxRUSD ?? 0;
    return {
      popBlockId: block.id,
      annualSettledIncomePerCapitaRUSD:
        population > 0
          ? ((settled.wagesReceivedRUSD(block.id) + welfareReceived) / population) * daysInYear(year)
          : 0,
      annualMandatoryPaymentsPerCapitaRUSD:
        population > 0 ? (incomeTax / population) * daysInYear(year) : 0,
    };
  });
  return { prices, supply, income };
}

function updateEconomicWealth(
  world: World,
  definitions: EconomyDefinitions,
  markets: readonly MarketDayResult[],
  settlement: MarketSettlementResult,
  fiscal: FiscalPhaseResult,
  dayIndex: DayIndex,
  needs: PopulationNeedsDayResult,
  populationDefinitions: PopulationDefinitions,
): WealthUpdate[] {
  if (!isLastDayOfMonth(dayIndex)) return [];
  const inputs = economicWealthInputs(
    world,
    definitions,
    markets,
    settlement,
    fiscal,
    dayIndex,
  );
  const year = dayIndexToCivilDate(dayIndex).year;
  const provinceToMarket = marketByProvince(world);
  const marketById = new Map(markets.map((market) => [market.marketId, market]));
  const goodIdByKey = new Map(definitions.goods.map((good) => [good.key, good.id]));
  const subsistence = populationDefinitions.needs.find((tier) => tier.tier === "subsistence");
  if (subsistence === undefined) {
    throw new RangeError("population definitions are missing the subsistence tier");
  }
  const costByBlock = new Map<Id, number>();
  for (const block of world.popBlocks) {
    const marketId = provinceToMarket.get(block.provinceId);
    const market = marketId === undefined ? undefined : marketById.get(marketId);
    if (market === undefined) {
      throw new RangeError(`popBlock ${String(block.id)} has no market for wealth input`);
    }
    let dailyCost = 0;
    for (const item of subsistence.items) {
      const goodId = goodIdByKey.get(item.goodKey);
      if (goodId === undefined) {
        throw new RangeError(
          `subsistence need references unknown economy good ${JSON.stringify(item.goodKey)}`,
        );
      }
      dailyCost += item.quantityPerCapitaPerDay * (market.updatedPrices[goodId] ?? 0);
    }
    costByBlock.set(block.id, dailyCost * daysInYear(year));
  }
  return updateMonthlyWealth(
    world,
    populationDefinitions,
    inputs,
    dayIndex,
    needs,
    costByBlock,
  );
}

interface MarketAttempt {
  readonly household: HouseholdDemandBuild;
  readonly production: readonly ProductionDemandRecord[];
  /** Buildings whose input demand the opening-cash cap reduced (D-125). */
  readonly cappedBuildings: number;
  readonly markets: readonly MarketDayResult[];
  readonly settlement: MarketSettlementResult;
  /** Fulfilled quantity of each household demand row (D-139); NaN where unmarketed. */
  readonly fulfilledByRecord: Float64Array;
  /** P5 (D-143 §2): the food owner households kept from their own farms today. */
  readonly ownConsumption: OwnConsumptionPlan;
  /** P6 (D-153): the demand-system rows and plans. */
  readonly les: LesHouseholdDemand;
  /** S1 F2: the day's utilisation of each building. */
  readonly supply: SupplyResponse;
}

/**
 * P5 (D-143 §2): value of each building's kept food at its market's opening prices,
 * keyed by building, with the owner block that kept it. Settlement pays it as a wage
 * in kind to that block (up to the block's cash wage at the building).
 */
/** S1 §45.15: add each market's carriage owed to `world.trade.freightOwed` (ascending building id). */
/**
 * S1 §45.22 (Q214): on the pooled opening, a good whose hub opened from its producers takes the
 * hub's opening price as its base-period price (the price index's base and D2's reference) and its
 * smoothed price, so the opening reads as the 1900 price level, not as a day of inflation.
 */
function rebaseProducerOpenedGoods(world: World, results: readonly MarketDayResult[]): void {
  for (const result of results) {
    const goods = result.columns?.producerOpenedGoods;
    if (goods === undefined || goods.length === 0) continue;
    const market = world.markets.find((entry) => entry.id === result.marketId);
    if (market === undefined) continue;
    const base = world.priceIndex.basePrices.find((entry) => entry.marketId === result.marketId);
    for (const goodId of goods) {
      const price = market.priceRUSD[goodId];
      if (price === undefined || !Number.isFinite(price) || !(price > 0)) throw new RangeError(`market ${String(market.id)} opened good ${String(goodId)} at an invalid price`);
      if (base !== undefined && goodId < base.prices.length) base.prices[goodId] = price;
      if (market.priceSmoothedRUSD.length === market.priceRUSD.length) market.priceSmoothedRUSD[goodId] = price;
    }
  }
}

function mergeCarriageOwed(world: World, results: readonly MarketDayResult[]): void {
  let any = false;
  const owed = new Map<Id, number>();
  for (const result of results) {
    const carriage = result.columns?.carriageOwed;
    if (carriage === undefined) continue;
    for (let index = 0; index < carriage.buildingId.length; index += 1) {
      const units = carriage.serviceUnits[index] ?? 0;
      if (!(units > 0)) continue;
      const buildingId = carriage.buildingId[index] ?? 0;
      owed.set(buildingId, (owed.get(buildingId) ?? 0) + units);
      any = true;
    }
  }
  if (!any) return;
  for (const entry of world.trade.freightOwed) owed.set(entry.buildingId, (owed.get(entry.buildingId) ?? 0) + entry.serviceUnits);
  world.trade.freightOwed = [...owed]
    .sort((left, right) => left[0] - right[0])
    .map(([buildingId, serviceUnits]) => ({ buildingId, serviceUnits }));
}

function inKindWageValues(
  world: World,
  plan: OwnConsumptionPlan,
  markets: readonly MarketDayResult[],
): ReadonlyMap<Id, { readonly popBlockId: Id; readonly valueRUSD: number }> {
  const result = new Map<Id, { popBlockId: Id; valueRUSD: number }>();
  if (plan.entries.length === 0) return result;
  const pricesByMarket = new Map(markets.map((market) => [market.marketId, market.openingPrices]));
  const marketOfProvince = marketByProvince(world);
  const provinceOfBuilding = new Map(world.buildings.map((building) => [building.id, building.provinceId]));
  for (const entry of plan.entries) {
    const provinceId = provinceOfBuilding.get(entry.buildingId);
    const marketId = provinceId === undefined ? undefined : marketOfProvince.get(provinceId);
    const prices = marketId === undefined ? undefined : pricesByMarket.get(marketId);
    if (prices === undefined) throw new RangeError(`kept food of building ${String(entry.buildingId)} has no market`);
    const value = entry.quantity * (prices[entry.goodId] ?? 0);
    const current = result.get(entry.buildingId);
    if (current === undefined) result.set(entry.buildingId, { popBlockId: entry.popBlockId, valueRUSD: value });
    else current.valueRUSD += value;
  }
  return result;
}

/**
 * S1 §41 (R6): a domestic servant's board a day in each market, RUSD: one adult equivalent's
 * committed food (the demand system's committed quantities of its food categories, those of the
 * subsistence tier) at the market's smoothed prices (posted prices before the first smoothing).
 */
function domesticBoardByMarket(world: World, system: ReturnType<typeof demandSystemOf>): Map<Id, number> {
  const board = new Map<Id, number>();
  for (const market of world.markets) {
    const prices = market.priceSmoothedRUSD.length > 0 ? market.priceSmoothedRUSD : market.priceRUSD;
    let cost = 0;
    for (let goodId = 0; goodId < system.goodCount; goodId += 1) {
      const category = system.categoryOfGood[goodId] ?? -1;
      if (category < 0 || (system.categoryAtSubsistenceTier[category] ?? 0) !== 1) continue;
      cost += (system.committed[goodId] ?? 0) * (prices[goodId] ?? 0);
    }
    if (!Number.isFinite(cost) || cost < 0) throw new RangeError(`market ${String(market.id)} has an invalid board cost`);
    board.set(market.id, cost);
  }
  return board;
}

function runMarketAttempt(
  world: World,
  definitions: EconomyDefinitions,
  populationDefinitions: PopulationDefinitions,
  dayIndex: DayIndex,
  index: FinanceIndex,
  mode: "full" | "cash",
  observe?: DayPhaseObserver,
  detail: DayResultDetail = "full",
  totals?: BlockTotals,
  scratch?: DayScratch,
): MarketAttempt {
  observe?.("market-household-demand");
  // D-137: one set of day-level lookups (capacity index and per-building capacity)
  // serves the input demand here and the production of every market below; the
  // market phase changes only stock and prices, never what capacity reads.
  const baseLookups = buildMarketDayLookups(world, definitions);
  // P5 (D-143 §2): owner households keep their subsistence food from their own farms
  // before demand is built; production diverts the same quantities.
  const ownConsumption = planOwnConsumption(
    world,
    definitions,
    populationDefinitions,
    baseLookups.production,
    index,
  );
  // P6 (D-153): households buy by the demand system (D-155: the need-tier path was removed).
  const demandSystem = demandSystemOf(populationDefinitions, definitions);
  initialiseSmoothedPrices(world);
  const gated = demandSystem.requiredTechnologyId.some((id) => id >= 0);
  const les = buildLesHouseholdDemand(
    world,
    definitions,
    demandSystem,
    index,
    detail,
    ownConsumption,
    gated ? needGate(world) : null,
    totals,
    scratch,
  );
  const household: HouseholdDemandBuild = les;
  const cap = { cappedBuildings: 0 };
  // S1 F2 (plan §11.2): each building's utilisation from its margin at the posted prices
  // and its market's stock cover, before any market clears; production and its input
  // demand both read it.
  observe?.("market-supply-response");
  const supply = computeSupplyResponse(world, definitions, baseLookups.production, ownConsumption);
  const lookups = {
    ...baseLookups,
    production: {
      ...baseLookups.production,
      ...(ownConsumption.entries.length === 0 ? {} : { ownConsumption }),
      utilisationOf: (buildingId: number) => utilisationOf(supply, buildingId),
    },
  };
  observe?.("market-production-demand");
  const production = buildProductionDemands(
    world,
    definitions,
    populationDefinitions,
    mode,
    index,
    cap,
    lookups.production.capacityOf,
    supply,
  );
  observe?.("market-clearing");
  // D-137: each market's demand records in their day order, bucketed once instead of
  // filtering every record for every market. A province belongs to the market named
  // by its `marketId`, which is what `marketProvinceIds` reads.
  const marketByProvinceId = marketByProvince(world);
  const buildingMarket = new Map<Id, Id>();
  for (const building of world.buildings) {
    const marketId = marketByProvinceId.get(building.provinceId);
    if (marketId !== undefined && !buildingMarket.has(building.id)) buildingMarket.set(building.id, marketId);
  }
  // D-139: each market's household rows as columns, with the global row index of
  // each, to map the market's fulfilment column back to the day's rows.
  const recordIndexByMarket = new Map<Id, number[]>();
  for (let row = 0; row < household.count; row += 1) {
    const marketId = household.marketId[row] ?? 0;
    const list = recordIndexByMarket.get(marketId);
    if (list === undefined) recordIndexByMarket.set(marketId, [row]);
    else list.push(row);
  }
  const householdColumnsOf = (marketId: Id): HouseholdDemandColumns => {
    const rows = recordIndexByMarket.get(marketId) ?? [];
    // D-158: typed columns, which the market copies in bulk.
    // D-161: scratch views; the market copies them and keeps no reference.
    const popBlockId = scratchF64(scratch, "attempt.popBlockId", rows.length);
    const tier = scratchU8(scratch, "attempt.tier", rows.length);
    const goodId = scratchI32(scratch, "attempt.goodId", rows.length);
    const desired = scratchF64(scratch, "attempt.desired", rows.length);
    const funded = scratchF64(scratch, "attempt.funded", rows.length);
    for (let local = 0; local < rows.length; local += 1) {
      const row = rows[local] ?? 0;
      popBlockId[local] = household.popBlockId[row] ?? 0;
      tier[local] = household.tier[row] ?? 1;
      goodId[local] = household.goodId[row] ?? 0;
      desired[local] = household.desired[row] ?? 0;
      funded[local] = household.funded[row] ?? 0;
    }
    const columns: HouseholdDemandColumns = { popBlockId, tier, goodId, desired, funded };
    return columns;
  };
  const productionByMarket = new Map<Id, ProductionDemandRecord[]>();
  for (const record of production) {
    const marketId = buildingMarket.get(record.buyerBuildingId);
    if (marketId === undefined) continue;
    const list = productionByMarket.get(marketId);
    if (list === undefined) productionByMarket.set(marketId, [record]);
    else list.push(record);
  }
  const results: MarketDayResult[] = [];
  // D-161: read by the dwelling purchases and the needs result of this day only (never part of
  // the day result), so a scratch view.
  const fulfilledByRecord = scratchF64(scratch, "attempt.fulfilledByRecord", household.count, Number.NaN);
  // D-149: the mints' standing offers enter their home markets' price formation.
  const mintOffers = mintStandingOffers(world, definitions);
  // S1 §45.20 (Q210): the first market day of a world with province prices is the pooled opening.
  const pooledOpening = world.provincePrices.enabled && !world.provincePrices.offtakeObserved;
  for (const market of [...world.markets].sort((left, right) => left.id - right.id)) {
    const offers = mintOffers.get(market.id);
    const result = runMarketDay(
      world,
      definitions,
      {
        ...makeMarketInput(
          populationDefinitions,
          dayIndex,
          market.id,
          [],
          productionByMarket.get(market.id) ?? [],
        ),
        householdColumns: householdColumnsOf(market.id),
        ...(offers === undefined ? {} : { mintOffers: offers }),
        ...(pooledOpening ? { pooledOpening: true } : {}),
      },
      { validateWorld: false, lookups, detail, trustedInput: true, ...(scratch === undefined ? {} : { scratch }) },
    );
    const fulfilled = result.columns?.householdFulfilled;
    const recordIndices = recordIndexByMarket.get(market.id) ?? [];
    if (fulfilled === undefined || fulfilled.length !== recordIndices.length) {
      throw new RangeError(`market ${String(market.id)} returned no household fulfilment`);
    }
    for (let local = 0; local < recordIndices.length; local += 1) {
      fulfilledByRecord[recordIndices[local] ?? 0] = fulfilled[local] ?? 0;
    }
    results.push(result);
  }
  // P5b (plan §4.2): production limited every extraction to what its deposit had left;
  // the takings now leave the deposits, through the only depletion path.
  commitExtraction(world, results);
  observe?.("settlement");
  // The integrated day validated employment after migration and before the market
  // phase, so settlement does not repeat that full pass (D-137).
  const settlement = settleMarketDays(world, definitions, results, {
    validateWorld: false,
    validateEmployment: false,
    atomic: false,
    detail,
    inKindWages: inKindWageValues(world, ownConsumption, results),
    domesticBoardRUSDPerDay: domesticBoardByMarket(world, demandSystem),
    ...(scratch === undefined ? {} : { scratch }),
  });
  // S1 §45.15 (O6 step 2): the carriage today's pieces owe through the hub joins the freight
  // owed (settlement has just cleared yesterday's), bought tomorrow as F1's freight.
  mergeCarriageOwed(world, results);
  return {
    household,
    production,
    cappedBuildings: cap.cappedBuildings,
    markets: results,
    settlement,
    fulfilledByRecord,
    ownConsumption,
    les,
    supply,
  };
}

/**
 * Close the monthly finance period on a civil month-end.
 *
 * GDD §4.2 step 14 / D-047: the close runs after that day's postings,
 * needs/militancy update, and month-end wealth update, and before `dayIndex`
 * advances. M2-only worlds never take this path. The close stages the complete
 * finance change and replaces `world.finance` only after validation; the caller's
 * staged world advances the day before publication.
 */
function closeMonthEndIfDue(world: World, dayIndex: DayIndex): FinanceCloseResult | null {
  if (!isLastDayOfMonth(dayIndex)) return null;
  // D-137: the integrated day owns atomicity, so the close writes in place.
  return closeFinancePeriod(world, { financeInPlace: true });
}

/** Run one integrated economic day on the supplied (already staged) world. */
/** The day's migration summary in a labour-market world (flows are reported by the labour phase). */
function labourMigrationResult(dayIndex: DayIndex, phase: LabourMonthPhaseResult | null): MigrationDayResult {
  return {
    ran: phase?.ran === true,
    dayIndex,
    flows: [],
    totalPeople: (phase?.mobilityPeople ?? 0) + (phase?.migrationPeople ?? 0),
    totalFinancialTransferRUSD: 0,
    sourceBlocksConsidered: 0,
    destinationsCappedByInflowLimit: 0,
    employmentRefresh: phase?.employmentRefresh ?? null,
  };
}

export function runEconomicDay(
  world: World,
  populationDefinitions: PopulationDefinitions,
  economyDefinitions: EconomyDefinitions,
  dayIndex: DayIndex,
  options: {
    readonly validateWorld?: boolean;
    /** D-116 mode of the calling tick; `phase` skips per-AI-action world validation. */
    readonly integrity?: "staged" | "phase";
    /** Benchmark hook (D-137); never read back. */
    readonly phaseObserver?: DayPhaseObserver;
    /** Result detail (D-137, `TickContext.detail`); the world outcome is the same. */
    readonly detail?: DayResultDetail;
    /**
     * D-161: caller-owned reusable buffers (`TickContext.scratch`); one is made for the day
     * when absent. Never authoritative and never read for values.
     */
    readonly scratch?: DayScratch;
  } = {},
): EconomyDayResult {
  const observe = options.phaseObserver;
  const scratch = options.scratch ?? createDayScratch();
  observe?.("day-preconditions");
  if (options.validateWorld !== false) assertValidWorldForTick(world);
  assertValidPopulationDefinitions(populationDefinitions);
  assertValidEconomyDefinitions(economyDefinitions);
  if (populationDefinitions.dataVersion !== world.dataVersion) {
    throw new RangeError("population definitions do not match the world data version");
  }
  if (economyDefinitions.dataVersion !== world.dataVersion) {
    throw new RangeError("economy definitions do not match the world data version");
  }
  if (populationDefinitions.scenarioId !== world.scenarioId) {
    throw new RangeError("population definitions do not match the world scenario id");
  }
  if (economyDefinitions.scenarioId !== world.scenarioId) {
    throw new RangeError("economy definitions do not match the world scenario id");
  }
  if (populationDefinitions.scenarioId !== economyDefinitions.scenarioId) {
    throw new RangeError("population and economy definitions use different scenario ids");
  }
  if (world.popBlocks.length === 0) {
    throw new RangeError("economic day requires pop blocks");
  }
  if (world.markets.length === 0) throw new RangeError("economic day requires a market");
  if (world.technology.enabled && economyDefinitions.technology === undefined) {
    throw new RangeError("world technology is enabled but no technology definitions were supplied");
  }
  assertTechnologyStateMatchesDefinitions(world, economyDefinitions);

  // M8 pipeline step 2: due scripted events and effective law transitions, plus
  // the monthly institution/interest-group/election/crisis refresh. The phase
  // applies effects forward only; it never rewrites a closed period.
  observe?.("politics");
  runPoliticsDayStart(world, economyDefinitions, dayIndex);

  // E5 pipeline step 2a: monthly training participation from real instructors,
  // funding, and eligible working-age people. Part-time training does not invalidate
  // employment assignments; its time cost is read in production.
  observe?.("labor-month-start");
  runLaborMonthStart(world, economyDefinitions, dayIndex);

  // M6 pipeline step 2: apply effective policy changes. Country AI evaluates on
  // its staggered day and applies only validated fiscal-policy actions. The
  // staged day is already validated above, so the phase skips a duplicate full
  // validation; every applied action still validates its candidate world.
  observe?.("ai");
  const ai = runCountryAIPhase(world, dayIndex, {
    validateWorld: false,
    validateActionWorlds: options.integrity !== "phase",
  });

  observe?.("demography");
  const populationStart = world.popBlocks.reduce(
    (total, block) => total + populationTotal(block),
    0,
  );
  const calendarDate = dayIndexToCivilDate(dayIndex);
  const aged = calendarDate.month === 1 && calendarDate.day === 1 && dayIndex !== world.startDayIndex;
  // P4 (D-142): on 1 January the closed year is recorded with the state at the
  // turn of the year, before ageing (reporting only).
  if (aged) {
    const yearEndFactors = demographyFactorsOfBlock(
      world,
      demographyFactorsByCountry(world, economyDefinitions),
    );
    closeDemographyYear(world, populationDefinitions, yearEndFactors);
  }
  const populationsAtStart = world.countries.length > 0 ? populationsByCountry(world) : new Map<Id, number>();
  if (aged) applyAnnualAgeing(world);
  // M9/E5: demography reads the combined health factor (technology × public health ×
  // labor hours) at the start of the day. A technology completed or a law enacted
  // later today applies from the next civil day. P4 (D-142) adds the realised
  // sanitation coverage and contraception; all are functions of the block's country
  // only, so they are derived once per country from the same start-of-day state.
  const blockFactors = demographyFactorsOfBlock(
    world,
    demographyFactorsByCountry(world, economyDefinitions),
  );

  // P4: month-start levels from causes, before the day's births and deaths.
  if (isDemographicLevelDay(calendarDate.day)) updateDemographicLevels(world.popBlocks, blockFactors);
  const demography = applyDailyDemography(
    world,
    populationDefinitions,
    dayIndex,
    aged,
    { factorsOf: blockFactors },
  );
  accumulateDemography(world, calendarDate.year, populationsAtStart, demography);
  // D-158: the day's block totals, measured once the day's demography has changed the cells
  // (again below if the monthly labour phase moves people); read by the later phases.
  let blockTotals = measureBlockTotals(world.popBlocks);
  // Population decline can invalidate assignments before the next monthly
  // refresh. D-126: trim the over-assigned blocks first; only a state that the
  // trim cannot make valid falls back to the dirty full refresh.
  observe?.("employment");
  // D-157: whether the employment state was validated after its last change today.
  let employmentValidated = false;
  try {
    // D-158: one check; blocks over their eligible workforce are trimmed (the D-126 repair's
    // result, without validating the repaired state a second time).
    checkAndTrimEmploymentAfterDemography(world, economyDefinitions, blockTotals);
    employmentValidated = true;
  } catch {
    const repair = repairEmploymentAfterDemographyWithOutcome(world, economyDefinitions);
    if (!repair.repaired) {
      world.employmentDirty = true;
    } else {
      employmentValidated = repair.validated;
    }
  }
  const refreshDue = isEmploymentRefreshDue(world, dayIndex);
  let employment = refreshEmploymentIfDue(world, economyDefinitions, dayIndex);
  observe?.("migration");
  // P7 (D-154): the monthly labour phase (wages, ceilings, mobility, migration,
  // retirement; plan §5.1), after the initial labour allocation and before the day's
  // market phase. The staged day (or the rollback runner in phase mode) restores the
  // world on failure. D-155: the M5 migration it replaced was removed.
  // S1 §41 O1: food energy lets the family farms take in whom their food can feed.
  const labourMonth = runLabourMonthPhase(world, economyDefinitions, dayIndex, kcalByGoodIdOf(economyDefinitions, populationDefinitions));
  if (labourMonth.ran) blockTotals = measureBlockTotals(world.popBlocks);
  const migration = labourMigrationResult(dayIndex, labourMonth);
  if (migration.employmentRefresh !== null) {
    employment = migration.employmentRefresh;
  }
  // D-157: the check is repeated only when the state may have changed since it last
  // passed: an employment refresh or the monthly labour phase ran, or the state was not
  // validated after the day's demography (a full pass, as before, in every such case).
  if (!employmentValidated || refreshDue || labourMonth.ran) assertValidEmploymentState(world, economyDefinitions);

  // E6a pipeline step 2b: consignments whose transit time has elapsed are delivered
  // into their destination markets before that market clears. Delivery is exact-once
  // and the goods are not part of any market's stock while in transit.
  // S1 F2 (plan §11.3): perishable stock decays once a day, before arrivals (charged for
  // their days in transit as they arrive) and the market.
  observe?.("spoilage");
  const spoilage = runSpoilagePhase(world, economyDefinitions, dayIndex);
  observe?.("trade-arrivals");
  const tradeArrivals = runTradeArrivals(world, economyDefinitions, dayIndex, {
    validateWorld: false,
  });

  // P5 (D-143 §4): monthly prospecting; a deposit found today is extractable today.
  observe?.("resources");
  const discovery = runDiscoveryPhase(world, dayIndex);

  // D-125: one market attempt per day. Production input demand is capped by each
  // building’s opening operating cash, so settlement cannot overdraw a buyer and the
  // market is cleared once. A building whose full input cost fits in its opening cash
  // is not capped; `fallbackUsed` reports whether the cap bound for any building.
  const attemptIndex = buildFinanceIndex(world.finance);
  // P6 (D-153): household cash before the market, to measure the day's income.
  const demandSystem = demandSystemOf(populationDefinitions, economyDefinitions);
  const householdAccountIds = attemptIndex.ownerAccountIds("popBlock", "household-cash");
  const cashBeforeMarket = world.popBlocks.map((block) => {
    const accountId = householdAccountIds[block.id] ?? -1;
    return accountId >= 0 ? (attemptIndex.account(accountId)?.balanceRUSD ?? 0) : 0;
  });
  const attempt = runMarketAttempt(
    world,
    economyDefinitions,
    populationDefinitions,
    dayIndex,
    attemptIndex,
    "cash",
    observe,
    options.detail ?? "full",
    blockTotals,
    scratch,
  );
  // S1 F2 (Q38): the day's utilisation enters the labour month's record.
  recordUtilisation(world, attempt.supply);
  // P6 (D-153): bought dwellings join the buyers' stock; households read smoothed prices.
  const dwellingsBought = applyDwellingPurchases(world, demandSystem, attempt.les, attempt.fulfilledByRecord);
  rebaseProducerOpenedGoods(world, attempt.markets);
  updateSmoothedPrices(world);
  const fallbackUsed = attempt.cappedBuildings > 0;
  const household = attempt.household;
  const productionRecords = attempt.production;
  const marketResults = attempt.markets;
  const settlement = attempt.settlement;

  // M4c fiscal phase (GDD §4.2 step 12, fiscal part): after market/wage/upkeep
  // settlement and before needs/militancy and wealth. It uses the same day's
  // settlement result and never estimates wages from account balances.
  observe?.("fiscal");
  const fiscal = runFiscalPhase(world, settlement, dayIndex, {
    validateWorld: false,
    financeInPlace: true,
    economyDefinitions,
    blockTotals,
  });

  // E6a pipeline step 12b: after settlement and fiscal (the fiscal phase requires the
  // settlement posting boundary to be unchanged), the remaining domestic stock is real
  // surplus and shipper cash is known, so the day's consignments can be dispatched with
  // their freight and import-duty postings. They are still in the open period and before
  // the month-end close.
  observe?.("trade-dispatch");
  const trade = runTradeDispatchPhase(world, economyDefinitions, dayIndex, {
    validateWorld: false,
  });

  // E6b monetary phase: managed exchange-rate valuation and revaluation run daily;
  // realized-import capture and the bounded price-index observation run at a civil
  // month-end. It follows dispatch so realized trade is known and precedes the close so
  // no closed period is rewritten.
  observe?.("monetary");
  const monetary = runMonetaryPhase(world, economyDefinitions, dayIndex, {
    validateWorld: false,
    blockTotals,
    scratch,
  });

  // M10 military phase: movement arrivals, battles, occupation/liberation, garrison and
  // upkeep payments, wounded recovery, and the bounded AI peace rule. It follows fiscal
  // so pay uses post-tax treasury cash and precedes the close so outlays are in-period.
  observe?.("military");
  const armiesBeforeMilitary = world.military.armies.length;
  const military = runMilitaryPhase(world, dayIndex, { validateWorld: false });
  // D-158: a destroyed formation returns its wounded to the blocks' cells, so the totals
  // are measured again for the phases after this one.
  if (armiesBeforeMilitary > 0) blockTotals = measureBlockTotals(world.popBlocks);

  // E5 training: treasury-limited provider payroll and trainee stipend, then
  // qualification gains for participating blocks. It runs after fiscal (so it sees
  // the same post-fiscal treasury cash as the other service payrolls) and before the
  // education phase.
  observe?.("training");
  const training = runTrainingPhase(world, economyDefinitions, dayIndex, { financeInPlace: true, blockTotals });

  // M9 education and research: the payroll is paid from actual post-fiscal treasury
  // cash, age-specific literacy rises for the school-age cohort, and the active
  // project advances. A technology completed today applies from the next day.
  observe?.("education");
  const education = runEducationPhase(world, economyDefinitions, dayIndex, {
    validateWorld: false,
    financeInPlace: true,
    blockTotals,
  });

  // E4 sectoral production subsidy: verified physical output is valued at the
  // post-clearing market price and paid from actual treasury cash. It runs before
  // business tax so the recognized subsidy revenue is part of the month-end base.
  observe?.("industrial-subsidy");
  const industrialSubsidy = runIndustrialSubsidyPhase(
    world,
    economyDefinitions,
    marketResults,
    dayIndex,
    { validateWorld: false, financeInPlace: true },
  );

  // E2 business-profit tax: assessed on the just-completed civil month's
  // recognized building results. It runs before the debt phase so collected
  // revenue reduces that month's financing requirement, and before the close so
  // the tax expense/revenue belong to the period that generated the profit.
  observe?.("business-tax");
  const businessTax = runBusinessTaxPhase(world, dayIndex, {
    validateWorld: false,
    financeInPlace: true,
  });

  // E3 construction: hire idle labor, pay and capitalize construction wages, and
  // complete projects. It runs before the debt phase so month-end financing sees
  // the resulting treasury cash, and before the close so outlays are in-period.
  observe?.("construction");
  const construction = runConstructionPhase(
    world,
    economyDefinitions,
    dayIndex,
    settlement,
    // S1 §41 (H3): the population definitions give the owners' reserves.
    { validateWorld: false, financeInPlace: true, blockTotals, population: populationDefinitions },
  );

  // S1 F2 (plan §11.3): what left each market's stock today, after dispatch, procurement
  // and construction, enters its smoothed offtake (the producers' cover rule tomorrow).
  observe?.("offtake");
  updateOfftake(world, economyDefinitions, marketResults, [
    ...trade.shipments.map((shipment) => ({ marketId: shipment.originMarketId, goodId: shipment.goodId, quantity: shipment.quantity })),
    ...construction.materialsTaken,
    ...military.procurement,
  ]);
  // S1 §45.15 (item 6): each province's offtake: the round's (by seller), exports by the
  // shipper's province, and construction and procurement at the hub (they take from the market).
  updateProvinceOfftake(world, economyDefinitions, marketResults, trade.shipments, [...construction.materialsTaken, ...military.procurement]);

  // M5b debt phase: accrue daily interest, service coupons/maturities, and on a
  // month-end finance the accrued fiscal deficit before the M4b close.
  observe?.("debt");
  const debt = runDebtPhase(world, dayIndex, { validateWorld: false, financeInPlace: true });

  observe?.("needs");
  const needs = buildNeedsResult(
    world,
    economyDefinitions,
    household,
    marketResults,
    settlement,
    options.detail ?? "full",
    attempt.fulfilledByRecord,
    kcalByGoodIdOf(economyDefinitions, populationDefinitions),
    attempt.ownConsumption,
    blockTotals,
  );
  updateNeedsCounters(world, needs);
  updateDailyMilitancy(world, needs);
  // M8: provincial unrest is updated after the day's needs/militancy and before
  // the close. Its tax/construction effects are read on the next civil day.
  observe?.("unrest");
  runUnrestPhase(world, economyDefinitions, dayIndex, blockTotals);
  observe?.("wealth");
  const wealthUpdates = updateEconomicWealth(
    world,
    economyDefinitions,
    marketResults,
    settlement,
    fiscal,
    dayIndex,
    needs,
    populationDefinitions,
  );
  observe?.("finance-close");
  const financeClose = closeMonthEndIfDue(world, dayIndex);
  const profitDistribution =
    financeClose === null
      ? null
      : runProfitDistributionPhase(world, dayIndex, financeClose, { financeInPlace: true });
  // S1 F8 (plan §35.5): at the month-end, after the profit allocation and before the
  // investment orders, owners top up the working capital of their buildings that are
  // profitable at today's prices (an owner keeps its running buildings before it expands).
  observe?.("refinance");
  const refinance =
    profitDistribution === null || !profitDistribution.applied || !world.labourMarket.enabled
      ? null
      : runRefinanceMonth(world, economyDefinitions, populationDefinitions, dayIndex);
  // S1 F4 (plan §30.4): at the month-end, after the profit allocation, the private buildings'
  // runs of profitable months are updated and owners order their expansions.
  observe?.("investment");
  const investment =
    profitDistribution === null
      ? null
      : runInvestmentMonth(world, economyDefinitions, populationDefinitions, dayIndex, profitDistribution);
  // S1 §42 B1: at the end of a world's first day, the opening's orders (the investment rule with
  // the opening books as its profitable months), where the profit policy that investment follows
  // is enabled.
  const openingInvestment =
    dayIndex === world.startDayIndex && world.profitDistribution.enabled
      ? runOpeningInvestment(world, economyDefinitions, populationDefinitions, dayIndex)
      : null;
  // P6 (D-153): the day's income enters the smoothed income; dwellings depreciate.
  // S1 F4: an owner's payments for its expansions are saving spent, not a fall in income;
  // S1 F8: so are its payments into its buildings' working capital.
  const housing = updateHouseholdIncomeAndHousing(
    world,
    dayIndex,
    cashBeforeMarket,
    attempt.settlement,
    dwellingsBought,
    blockTotals,
    savingSpentByBlock(construction.investedByBlock, refinance),
  );

  observe?.("day-result");
  let workingAge = 0;
  for (const block of world.popBlocks) workingAge += workingAgeOfBlock(blockTotals, block);
  const population: PopulationTickResult = {
    aged,
    populationStart,
    births: demography.totalBirths,
    deaths: demography.totalDeaths,
    populationEnd: demography.populationEnd,
    workingAgePopulation: workingAge,
    demography,
    needs,
    wealthUpdates,
  };

  // Public direct callers keep the day-boundary guarantee: the phases above run
  // in verified-phase mode, and the complete staged day is validated once here
  // before it is returned. The month-end close is intentionally staged but not
  // advanced yet, so this check allows that one transient state. `tick` passes
  // `validateWorld: false` because it validates the complete staged world again
  // before publication, after advancing the day (D-067).
  if (options.validateWorld !== false) {
    assertTechnologyStateMatchesDefinitions(world, economyDefinitions);
    assertValidWorldForTick(world, { allowUnadvancedClose: true });
  }

  return {
    population,
    economy: {
      market: marketResults[0] as MarketDayResult,
      markets: marketResults,
      settlement,
      fiscal,
      training,
      education,
      industrialSubsidy,
      businessTax,
      construction,
      ai,
      debt,
      migration,
      tradeArrivals,
      trade,
      monetary,
      military,
      employment,
      householdDemands: household.records,
      productionDemands: productionRecords,
      fallbackUsed,
      financeClose,
      profitDistribution,
      investment,
      openingInvestment,
      refinance,
      ownConsumption: attempt.ownConsumption.entries,
      supply: attempt.supply,
      spoilage,
      discovery,
      demand: { categoryKeys: attempt.les.categoryKeys, byCountry: [...attempt.les.byCountry.values()], housing },
    },
  };
}
