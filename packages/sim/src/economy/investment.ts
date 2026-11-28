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

import type { PopulationDefinitions } from "../population/types.js";
import type { DayIndex, Id } from "../types.js";
import type { World } from "../world.js";
import { buildFinanceIndex } from "./accounts.js";
import { hydroRoomPerDay } from "./construction.js";
import { constructionLabourCostRatio, constructionMaterialRemaining, constructionProjectIsTerminal } from "./constructionModel.js";
import { buildLabourWageTable, isSelfEmployedProfession, jobIsCovered, labourMarketEnabled } from "./labourMarket.js";
import { dayIndexToCivilDate, daysInYear } from "../calendar.js";
import {
  EXPANSION_MIN_UTILISATION,
  EXPANSION_PROFITABLE_MONTHS,
  EXPANSION_REQUIRED_RETURN_PER_YEAR,
  EXPANSION_STAFFED_SHARE,
} from "./constants.js";
import { buildProvinceOwnerMap } from "./country.js";
import { provinceLandHa } from "./land.js";
import { buildBuildingCapacityIndex, computeBuildingCapacity } from "./production.js";
import type { ProfitDistributionResult } from "./profit.js";
import { depositRemaining } from "./resourceState.js";
import { findDeposit } from "./resources.js";
import type { BuildingDef, ConstructionProfitRun, ConstructionProject, EconomyDefinitions, Market } from "./types.js";
import { peekMonthUtilisation } from "./utilisationRecord.js";
import { createReserveMeasure } from "./ownerReserve.js";

// S1 §41 (H3): the owner's reserve moved to `ownerReserve.ts` (construction reads it too).
export { createReserveMeasure };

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
 * labour cost at the province's construction wage (`labourCostRatio`, S1 §41 D3d) plus its
 * construction materials, RUSD. Null when a material has no positive price there (the
 * construction phase could not buy it).
 */
export function expansionCostRUSD(definition: BuildingDef, market: Market, labourCostRatio = 1): number | null {
  let cost = definition.constructionCostRUSD * labourCostRatio;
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
 * S1 §41 (D3b): whether a building's main output (its largest by value at the market's prices) is
 * a storable good whose market holds more than its cover target (T × smoothed offtake, the
 * price rule's normal inventory, D1). One more level would only add to unsold stock.
 */
function mainOutputGlutted(
  definitions: EconomyDefinitions,
  definition: BuildingDef,
  market: Market,
  stockOf: (market: Market) => Float64Array,
): boolean {
  let main = -1;
  let mainValue = -1;
  for (const output of definition.outputs) {
    const value = output.quantityPerThroughputUnit * (market.priceRUSD[output.goodId] ?? 0);
    if (value > mainValue) {
      mainValue = value;
      main = output.goodId;
    }
  }
  const good = definitions.goods[main];
  if (good === undefined || good.storable === false || good.stockCoverTargetDays === undefined) return false;
  if (market.offtakeSmoothed.length !== definitions.goods.length) return false;
  return (stockOf(market)[main] ?? 0) > good.stockCoverTargetDays * (market.offtakeSmoothed[main] ?? 0);
}

interface Candidate {
  readonly buildingId: Id;
  readonly definition: BuildingDef;
  readonly provinceId: Id;
  readonly countryId: Id;
  readonly costRUSD: number;
  /** S1 §41 D3d: the level's labour at the province's construction wage, RUSD. */
  readonly labourCostRUSD: number;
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
  const wages = labourMarketEnabled(world) ? buildLabourWageTable(world, definitions) : undefined;
  // S1 §41 (D3b): each market's stock by good, taken once (for the glut test).
  const stockByMarket = new Map<Id, Float64Array>();
  const stockOf = (market: Market): Float64Array => {
    let stock = stockByMarket.get(market.id);
    if (stock === undefined) {
      stock = new Float64Array(definitions.goods.length);
      const lots = market.stockLots;
      for (let index = 0; index < lots.count; index += 1) {
        const goodId = lots.good[index] ?? 0;
        stock[goodId] = (stock[goodId] ?? 0) + (lots.quantity[index] ?? 0);
      }
      stockByMarket.set(market.id, stock);
    }
    return stock;
  };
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
    const labourCostRUSD = definition.constructionCostRUSD * constructionLabourCostRatio(world, definitions, building.provinceId, wages);
    const costRUSD = expansionCostRUSD(definition, market, labourCostRUSD / definition.constructionCostRUSD);
    if (costRUSD === null) continue;
    if (mainOutputGlutted(definitions, definition, market, stockOf)) continue;
    // Expected return a year on the level's cost: the run's mean monthly net × 12, per level.
    const expectedReturn = ((run.netSumRUSD / run.months) * 12) / building.level / costRUSD;
    if (!(expectedReturn >= EXPANSION_REQUIRED_RETURN_PER_YEAR)) continue;
    candidates += 1;
    const list = byOwnerAccount.get(building.ownerAccountId);
    const candidate: Candidate = { buildingId: building.id, definition, provinceId: building.provinceId, countryId, costRUSD, labourCostRUSD, expectedReturn };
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
      totalCostRUSD: candidate.labourCostRUSD,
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

/**
 * S1 §42 B1 (plan §42.4 I1, Q165 (a), Q170 (a)): the opening's orders. A world begins in the middle
 * of its investment: in 1900 the capital-goods makers were working on orders placed before the
 * opening. The investment rule therefore runs once at the end of a world's first day
 * (`World.startDayIndex`), when no month has closed, with each private building's opening books
 * standing in for its `EXPANSION_PROFITABLE_MONTHS` profitable months. Every other test of
 * `orderExpansions` applies, and so does the owners' cash above their reserve. The opening runs
 * are not kept: from the first month-end each building builds its own run.
 *
 * A building's opening month, RUSD: 365 ÷ 12 (the year's days ÷ 12) × its day at opening prices,
 *   (Σ outputs q × p − Σ recipe inputs q × p) × capacity throughput
 *   − its hired workers × the wage they are paid ÷ the year's days
 *   − its maintenance × p,
 * less the owning country's business profit tax when positive. Capacity carries the technique,
 * staffing and the day's other factors (`computeBuildingCapacity`). Only a building whose month
 * is positive gets a run, of that net × `EXPANSION_PROFITABLE_MONTHS` months. Inputs: the opening
 * world's prices, employment, wages and definitions; no state is added.
 */
export function openingProfitRuns(world: World, definitions: EconomyDefinitions): ConstructionProfitRun[] {
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
  const owners = buildProvinceOwnerMap(world);
  const taxRateByCountry = new Map(world.countries.map((country) => [country.id, country.fiscal.businessProfitTaxRate]));
  const capacityIndex = buildBuildingCapacityIndex(world, definitions);
  const wages = labourMarketEnabled(world) ? buildLabourWageTable(world, definitions) : undefined;
  const yearDays = daysInYear(dayIndexToCivilDate(world.dayIndex).year);
  const workersByBuilding = new Map<Id, Map<Id, number>>();
  for (const assignment of world.employment) {
    let byProfession = workersByBuilding.get(assignment.buildingInstanceId);
    if (byProfession === undefined) {
      byProfession = new Map();
      workersByBuilding.set(assignment.buildingInstanceId, byProfession);
    }
    byProfession.set(assignment.professionId, (byProfession.get(assignment.professionId) ?? 0) + assignment.workers);
  }
  const runs: ConstructionProfitRun[] = [];
  for (const building of [...world.buildings].sort((left, right) => left.id - right.id)) {
    if (building.ownerKind !== "private" || !building.operational) continue;
    const definition = definitionById.get(building.definitionId);
    const province = provinceById.get(building.provinceId);
    const market = province?.marketId === null || province?.marketId === undefined ? undefined : marketById.get(province.marketId);
    if (definition === undefined || province === undefined || market === undefined) continue;
    const price = (goodId: Id): number => market.priceRUSD[goodId] ?? 0;
    const capacity = computeBuildingCapacity(world, definitions, building.id, capacityIndex);
    const throughput = capacity.isProductionBuilding && capacity.capacityTU > 0 ? capacity.capacityTU : 0;
    let valueAddedPerTU = 0;
    for (const output of definition.outputs) valueAddedPerTU += output.quantityPerThroughputUnit * price(output.goodId);
    for (const input of definition.inputs) valueAddedPerTU -= input.quantityPerThroughputUnit * price(input.goodId);
    let day = valueAddedPerTU * throughput;
    const coverage = wages?.coverage(building.provinceId);
    for (const [professionId, workers] of workersByBuilding.get(building.id) ?? []) {
      const profession = professionById.get(professionId);
      if (profession === undefined || isSelfEmployedProfession(profession) || !(workers > 0)) continue;
      const wage =
        wages === undefined || coverage === undefined
          ? (province.wageRUSDPerYearByProfession[professionId] ?? 0)
          : wages.paid(building.provinceId, professionId, jobIsCovered(definition, profession, coverage, wages.domesticServiceKeys));
      day -= (workers * wage) / yearDays;
    }
    for (const item of definition.maintenanceInputs ?? []) day -= item.quantityPerLevelPerDay * building.level * price(item.goodId);
    let month = (day * yearDays) / 12;
    if (!Number.isFinite(month)) throw new RangeError(`building ${String(building.id)} has an invalid opening month`);
    if (!(month > 0)) continue;
    month *= 1 - (taxRateByCountry.get(owners.get(building.provinceId) ?? -1) ?? 0);
    if (!(month > 0)) continue;
    runs.push({ buildingId: building.id, months: EXPANSION_PROFITABLE_MONTHS, netSumRUSD: month * EXPANSION_PROFITABLE_MONTHS });
  }
  return runs;
}

/**
 * S1 §42 B1: the opening's orders (see `openingProfitRuns`). Runs only at the end of a world's
 * first day; returns NOTHING on any other day. The rule's runs are restored afterwards, so the
 * opening counts for no month of any building's run.
 */
export function runOpeningInvestment(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
): InvestmentMonthResult {
  if (dayIndex !== world.startDayIndex) return NOTHING;
  const kept = world.construction.profitRuns;
  world.construction = { ...world.construction, profitRuns: openingProfitRuns(world, definitions) };
  const result = orderExpansions(world, definitions, population, dayIndex);
  world.construction = { ...world.construction, profitRuns: kept };
  return result;
}
