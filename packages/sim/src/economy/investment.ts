/**
 * S1 F4 (plan §30.4, Q105 to Q112): private investment, the first slice of S10.
 *
 * The brief's H1 design intent: saved money becomes someone's spending through a real
 * channel. An owner whose building has been profitable for a year and is staffed to its
 * ceiling orders an expansion through the construction system, paid from the owner's cash
 * above its reserve; construction buys materials and labour, and that is how the money
 * returns to circulation. S10 replaces the decision rule of this module (its firms compare a
 * return with a cost of funds); the construction mechanics (`construction.ts`) stay.
 *
 * Runs once a month, at the month-end close, after the profit allocation (`profit.ts`):
 *
 * 1. `updateProfitRuns`: each private building's run of consecutive closed months with a
 *    positive period net (after business tax) grows by the month and its net, or ends.
 * 2. `orderExpansions`: a private, operational building is a candidate when its run is at
 *    least `EXPANSION_PROFITABLE_MONTHS`; its staffing ceiling is 1 and its staffing ratio at
 *    least `EXPANSION_STAFFED_SHARE`; the month's mean utilisation ū at least
 *    `EXPANSION_MIN_UTILISATION` (its market buys what it makes); its expected return on one
 *    more level, (run's mean monthly net × 12 ÷ level) ÷ the level's cost, at least
 *    `EXPANSION_REQUIRED_RETURN_PER_YEAR`; it has no live expansion; and nothing physical
 *    forbids it (a farm's land of its use, an extraction building's deposit, a hydro
 *    station's river). Each owner block, in block-id order, orders its candidates by expected
 *    return (highest first, ties by lowest building id) while its household cash, less its
 *    reserve (`CASH_RESERVE_DAYS` × its planned spending a day at smoothed prices, Q139) and less the
 *    unpaid cost of its live expansions, covers the level's cost (labour cost plus materials at
 *    the market's posted prices).
 *
 * Every order is a `ConstructionProject` of kind `expansion`; nothing is paid at the order.
 * Deterministic: buildings, owners and candidates are taken in fixed orders; no randomness.
 */

import { daysInYear, dayIndexToCivilDate } from "../calendar.js";
import { CASH_RESERVE_DAYS, MARGINAL_PROPENSITY_TO_CONSUME } from "../population/constants.js";
import { createDemandPlanOutput, planHouseholdDemand } from "../population/demandSystem.js";
import { adultEquivalents } from "../population/housing.js";
import { populationTotal } from "../population/state.js";
import type { PopulationDefinitions } from "../population/types.js";
import type { DayIndex, Id } from "../types.js";
import type { World } from "../world.js";
import { buildFinanceIndex } from "./accounts.js";
import { hydroRoomPerDay } from "./construction.js";
import { constructionMaterialRemaining, constructionProjectIsTerminal } from "./constructionModel.js";
import {
  EXPANSION_MIN_UTILISATION,
  EXPANSION_PROFITABLE_MONTHS,
  EXPANSION_REQUIRED_RETURN_PER_YEAR,
  EXPANSION_STAFFED_SHARE,
} from "./constants.js";
import { buildProvinceOwnerMap } from "./country.js";
import { demandSystemOf } from "./demandDay.js";
import { provinceLandHa } from "./land.js";
import { buildBuildingCapacityIndex, computeBuildingCapacity } from "./production.js";
import type { ProfitDistributionResult } from "./profit.js";
import { depositRemaining } from "./resourceState.js";
import { findDeposit } from "./resources.js";
import type { BuildingDef, ConstructionProfitRun, ConstructionProject, EconomyDefinitions, Market } from "./types.js";
import { peekMonthUtilisation } from "./utilisationRecord.js";

/** One month's investment decisions (transient; bench and tests read it). */
export interface InvestmentMonthResult {
  readonly ran: boolean;
  /** Buildings with a run of at least `EXPANSION_PROFITABLE_MONTHS` months. */
  readonly runsOfAYear: number;
  /** Buildings that passed every test but the owner's cash. */
  readonly candidates: number;
  /** Expansions ordered, and their cost at the order (labour + materials, RUSD). */
  readonly ordered: number;
  readonly orderedCostRUSD: number;
  readonly orderedProjectIds: readonly Id[];
}

const NOTHING: InvestmentMonthResult = {
  ran: false,
  runsOfAYear: 0,
  candidates: 0,
  ordered: 0,
  orderedCostRUSD: 0,
  orderedProjectIds: [],
};

/**
 * Rule 1: each private building's run of profitable months from the month's allocation
 * (`ProfitDistributionResult.buildings`, period net after business tax). A month with net > 0
 * adds one month and its net; any other month ends the run. State buildings keep no run.
 */
export function updateProfitRuns(world: World, profit: ProfitDistributionResult): void {
  if (!profit.applied) return;
  const previous = new Map(world.construction.profitRuns.map((run) => [run.buildingId, run]));
  const next: ConstructionProfitRun[] = [];
  for (const row of profit.buildings) {
    if (row.ownerKind !== "private" || !(row.periodNetRUSD > 0)) continue;
    const run = previous.get(row.buildingId);
    next.push({
      buildingId: row.buildingId,
      months: (run?.months ?? 0) + 1,
      netSumRUSD: (run?.netSumRUSD ?? 0) + row.periodNetRUSD,
    });
  }
  next.sort((left, right) => left.buildingId - right.buildingId);
  world.construction = { ...world.construction, profitRuns: next };
}

/**
 * The cost of one more level of a building at the market's posted prices: the definition's
 * labour cost plus its construction materials, RUSD. Null when a material has no positive
 * price there (the construction phase could not buy it).
 */
export function expansionCostRUSD(definition: BuildingDef, market: Market): number | null {
  let cost = definition.constructionCostRUSD;
  for (const material of definition.constructionMaterials) {
    const price = market.priceRUSD[material.goodId];
    if (price === undefined || !Number.isFinite(price) || !(price > 0)) return null;
    cost += material.quantity * price;
  }
  return Number.isFinite(cost) && cost > 0 ? cost : null;
}

/** Whether land, deposit or river room still allow one more level (rule 2, last test). */
function physicallyExpandable(world: World, definitions: EconomyDefinitions, definition: BuildingDef, building: World["buildings"][number], province: World["provinceEconomies"][number]): boolean {
  if (definition.landUse !== undefined && !(provinceLandHa(province, definition.landUse) > 0)) return false;
  if (definition.extracts !== undefined) {
    const deposit = building.depositId === null ? undefined : findDeposit(world, building.depositId);
    if (deposit === undefined || !(depositRemaining(deposit) > 0)) return false;
  }
  if (definition.usesHydroPotential === true) {
    const perLevel = definition.referenceThroughputPerDayAtLevelOne * (definition.outputs[0]?.quantityPerThroughputUnit ?? 0);
    if (!(hydroRoomPerDay(world, definitions, province.id) >= perLevel)) return false;
  }
  return true;
}

/** What a live project still has to pay, at the market's posted prices (RUSD). */
function unpaidRUSD(project: ConstructionProject, market: Market | undefined): number {
  let unpaid = Math.max(0, project.totalCostRUSD - project.spentRUSD);
  for (const material of project.materials) {
    unpaid += constructionMaterialRemaining(material) * (market?.priceRUSD[material.goodId] ?? 0);
  }
  return unpaid;
}

/**
 * An owner block's cash reserve for its investment and refinancing, RUSD: `CASH_RESERVE_DAYS` ×
 * its planned spending a day, the demand plan's consumption (the committed basket plus its
 * propensity × its smoothed income above the basket, with no drawdown of wealth) at its market's
 * smoothed prices (posted prices before the first smoothing). S1 F8 (Q139 (a)): a month of what
 * the owner spends, not of its committed basket only: an owner's income is its monthly payout,
 * and a month of the basket bought about three days of an owner's plan (plan §35.11). Null for
 * an unknown block or one without a market; 0 for an empty block. The measure keeps one
 * demand-plan buffer, so one call per owner a month allocates nothing per call.
 */
export function createReserveMeasure(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
): (blockId: Id) => number | null {
  const system = demandSystemOf(population, definitions);
  const plan = createDemandPlanOutput(system);
  const available = new Uint8Array(system.goodCount).fill(1);
  const year = daysInYear(dayIndexToCivilDate(dayIndex).year);
  const blockById = new Map(world.popBlocks.map((block) => [block.id, block]));
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  return (blockId) => {
    const block = blockById.get(blockId);
    if (block === undefined) return null;
    const marketId = provinceById.get(block.provinceId)?.marketId;
    const market = marketId === null || marketId === undefined ? undefined : marketById.get(marketId);
    const profession = professionById.get(block.professionId);
    const persons = populationTotal(block);
    if (market === undefined || profession === undefined) return null;
    if (!(persons > 0)) return 0;
    planHouseholdDemand(
      system,
      {
        adultEquivalents: adultEquivalents(block),
        persons,
        incomePerCapitaDay: block.incomeSmoothedRUSDPerCapitaDay,
        cash: 0,
        marginalPropensityToConsume: MARGINAL_PROPENSITY_TO_CONSUME[profession.stratum],
        urbanShare: block.urbanShare,
        prices: market.priceSmoothedRUSD.length > 0 ? market.priceSmoothedRUSD : market.priceRUSD,
        available,
        taste: null,
        wealthConsumptionRatePerYear: 0,
        cashReserveDays: CASH_RESERVE_DAYS,
        daysInYear: year,
      },
      plan,
    );
    const reserve = CASH_RESERVE_DAYS * plan.consumption;
    if (!Number.isFinite(reserve) || reserve < 0) throw new RangeError(`block ${String(blockId)} has an invalid reserve`);
    return reserve;
  };
}

interface Candidate {
  readonly buildingId: Id;
  readonly definition: BuildingDef;
  readonly provinceId: Id;
  readonly countryId: Id;
  readonly costRUSD: number;
  readonly expectedReturn: number;
}

/**
 * Rule 2: order this month's expansions (see the module comment). Mutates
 * `world.construction` (a new state object) and returns what it did.
 */
export function orderExpansions(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
): InvestmentMonthResult {
  const runs = world.construction.profitRuns.filter((run) => run.months >= EXPANSION_PROFITABLE_MONTHS);
  if (runs.length === 0) return { ...NOTHING, ran: true };
  const buildingById = new Map(world.buildings.map((building) => [building.id, building]));
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const marketOfProvince = (provinceId: Id): Market | undefined => {
    const marketId = provinceById.get(provinceId)?.marketId;
    return marketId === null || marketId === undefined ? undefined : marketById.get(marketId);
  };
  const owners = buildProvinceOwnerMap(world);
  const ceilings = new Map(world.labourMarket.staffingCeilings.map((entry) => [entry.buildingId, entry.ceiling]));
  const utilisation = peekMonthUtilisation(world);
  const capacityIndex = buildBuildingCapacityIndex(world, definitions);
  const index = buildFinanceIndex(world.finance);
  // Live expansions: their buildings, and what each owner account still has to pay.
  const expanding = new Set<Id>();
  const unpaidByOwnerAccount = new Map<Id, number>();
  for (const project of world.construction.projects) {
    if (project.kind !== "expansion" || constructionProjectIsTerminal(project.status)) continue;
    const building = buildingById.get(project.buildingId ?? -1);
    if (building === undefined) continue;
    expanding.add(building.id);
    const unpaid = unpaidRUSD(project, marketOfProvince(project.provinceId));
    unpaidByOwnerAccount.set(building.ownerAccountId, (unpaidByOwnerAccount.get(building.ownerAccountId) ?? 0) + unpaid);
  }
  const byOwnerAccount = new Map<Id, Candidate[]>();
  let candidates = 0;
  for (const run of runs) {
    const building = buildingById.get(run.buildingId);
    if (building === undefined || building.ownerKind !== "private" || !building.operational) continue;
    if (expanding.has(building.id)) continue;
    if ((ceilings.get(building.id) ?? 1) < 1) continue;
    const definition = definitionById.get(building.definitionId);
    const province = provinceById.get(building.provinceId);
    const market = marketOfProvince(building.provinceId);
    const countryId = owners.get(building.provinceId);
    if (definition === undefined || province === undefined || market === undefined || countryId === undefined) continue;
    if (!(definition.constructionCostRUSD > 0)) continue;
    if ((utilisation.get(building.id) ?? 1) < EXPANSION_MIN_UTILISATION) continue;
    if (computeBuildingCapacity(world, definitions, building.id, capacityIndex).staffingRatio < EXPANSION_STAFFED_SHARE) continue;
    if (!physicallyExpandable(world, definitions, definition, building, province)) continue;
    const costRUSD = expansionCostRUSD(definition, market);
    if (costRUSD === null) continue;
    // Expected return a year on the level's cost: the run's mean monthly net × 12, per level.
    const expectedReturn = ((run.netSumRUSD / run.months) * 12) / building.level / costRUSD;
    if (!(expectedReturn >= EXPANSION_REQUIRED_RETURN_PER_YEAR)) continue;
    candidates += 1;
    const list = byOwnerAccount.get(building.ownerAccountId);
    const candidate: Candidate = { buildingId: building.id, definition, provinceId: building.provinceId, countryId, costRUSD, expectedReturn };
    if (list === undefined) byOwnerAccount.set(building.ownerAccountId, [candidate]);
    else list.push(candidate);
  }
  if (byOwnerAccount.size === 0) return { ...NOTHING, ran: true, runsOfAYear: runs.length };

  const reserves = createReserveMeasure(world, definitions, population, dayIndex);

  const orders: { readonly candidate: Candidate }[] = [];
  let orderedCost = 0;
  // Owners in block-id order; each owner's orders depend only on its own cash.
  const ownerAccounts = [...byOwnerAccount.keys()]
    .map((accountId) => ({ accountId, account: index.byId.get(accountId) }))
    .filter((entry) => entry.account !== undefined && entry.account.ownerKind === "popBlock" && entry.account.ownerId !== null)
    .sort((left, right) => (left.account?.ownerId ?? 0) - (right.account?.ownerId ?? 0));
  for (const { accountId, account } of ownerAccounts) {
    if (account === undefined || account.ownerId === null) continue;
    const reserve = reserves(account.ownerId);
    if (reserve === null) continue;
    let left = account.balanceRUSD - reserve - (unpaidByOwnerAccount.get(accountId) ?? 0);
    const list = (byOwnerAccount.get(accountId) ?? []).sort(
      (a, b) => b.expectedReturn - a.expectedReturn || a.buildingId - b.buildingId,
    );
    for (const candidate of list) {
      if (!(left >= candidate.costRUSD)) continue;
      left -= candidate.costRUSD;
      orders.push({ candidate });
      orderedCost += candidate.costRUSD;
    }
  }
  if (orders.length === 0) return { ...NOTHING, ran: true, runsOfAYear: runs.length, candidates };

  // Projects in building-id order (ids follow it, so a replay gives the same ids).
  orders.sort((left, right) => left.candidate.buildingId - right.candidate.buildingId);
  let nextProjectId = world.construction.nextProjectId;
  const created: ConstructionProject[] = [];
  for (const { candidate } of orders) {
    created.push({
      id: nextProjectId,
      kind: "expansion",
      countryId: candidate.countryId,
      provinceId: candidate.provinceId,
      definitionId: candidate.definition.id,
      status: "authorized",
      authorizedDay: dayIndex,
      startedDay: null,
      completedDay: null,
      cancelledDay: null,
      totalCostRUSD: candidate.definition.constructionCostRUSD,
      workingCapitalRUSD: 0,
      workingCapitalPaidRUSD: 0,
      spentRUSD: 0,
      materialsSpentRUSD: 0,
      materials: candidate.definition.constructionMaterials
        .map((material) => ({ goodId: material.goodId, requiredQuantity: material.quantity, deliveredQuantity: 0 }))
        .sort((left, right) => left.goodId - right.goodId),
      lastWorkers: 0,
      blockedReason: null,
      buildingId: candidate.buildingId,
      lastProgressDay: null,
    });
    nextProjectId += 1;
  }
  world.construction = {
    ...world.construction,
    projects: [...world.construction.projects, ...created],
    nextProjectId,
  };
  return {
    ran: true,
    runsOfAYear: runs.length,
    candidates,
    ordered: created.length,
    orderedCostRUSD: orderedCost,
    orderedProjectIds: created.map((project) => project.id),
  };
}

/** The month-end investment step (rules 1 and 2), after the profit allocation. */
export function runInvestmentMonth(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
  profit: ProfitDistributionResult,
): InvestmentMonthResult {
  if (!profit.applied) return NOTHING;
  updateProfitRuns(world, profit);
  return orderExpansions(world, definitions, population, dayIndex);
}
