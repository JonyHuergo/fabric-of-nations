/**
 * S1 F8 (plan §35.5, Q135 to Q137): the owner refinances a building that is profitable at
 * today's prices but has run out of working capital. The first slice of S10's financing.
 *
 * Why: a building pays its wages and buys its inputs from its own operating cash. A building
 * whose cash is gone buys nothing, makes nothing and pays its staff nothing, while the
 * staffing ceiling, which reads prices and not cash, keeps them employed. Its owner meanwhile
 * holds the profits its other buildings paid out. Here the owner puts part of that saving back.
 *
 * Runs once a month, at the month-end close, after the profit allocation (`profit.ts`) and
 * before the investment orders (`investment.ts`): an owner keeps its running buildings before
 * it builds new levels.
 *
 * 1. A private, operational building with hired jobs is a candidate when
 *    - R ≥ 1: the staffing ceiling's own test (`buildingProfitability`, value added at smoothed
 *      prices ÷ the wage bill at the wages paid), so a building keeps its staff exactly when its
 *      owner would fund them; and
 *    - its operating cash is below its target, `WORKING_CAPITAL_DAYS` × its cost a day at
 *      today's staffing (`workingCapitalCostPerDayRUSD`).
 * 2. Each owner block, in block-id order, takes its candidates by R (highest first, ties by the
 *    lower building id). Each receives min(target − cash, what is left of the owner's household
 *    cash − its reserve − the unpaid cost of its live expansions), F4's reserve test (Q107). A
 *    top-up may be partial. One owner's payments do not depend on another's.
 * 3. The payment is an `owner-capital-injection` in its four-line equity form: no loan, no
 *    liability, no money created. The owner's booked equity falls by what it pays and the
 *    building's rises. The day's measured income adds it back (saving spent, as F4's expansion
 *    payments are).
 *
 * A building with R < 1 is not refinanced: it loses staff through the ceiling. S10 replaces the
 * decision (its firms' cash, credit and bankruptcy) and keeps the mechanics. Deterministic:
 * buildings, owners and candidates are taken in fixed orders; no randomness.
 */

import { daysInYear, dayIndexToCivilDate } from "../calendar.js";
import type { PopulationDefinitions } from "../population/types.js";
import type { DayIndex, Id } from "../types.js";
import type { World } from "../world.js";
import { buildFinanceIndex } from "./accounts.js";
import { postJournalBatch, type JournalEntryInput } from "./accounting.js";
import { WORKING_CAPITAL_DAYS } from "./constants.js";
import { constructionMaterialRemaining, constructionProjectIsTerminal } from "./constructionModel.js";
import { createReserveMeasure } from "./investment.js";
import { landPerLevelByProvince } from "./land.js";
import {
  buildLabourWageTable,
  buildingProfitability,
  ceilingMap,
  isSelfEmployedProfession,
  jobIsCovered,
  type LabourWageTable,
} from "./labourMarket.js";
import { buildBuildingCapacityIndex, computeBuildingCapacity, type BuildingCapacityIndex } from "./production.js";
import type { BuildingDef, BuildingInstance, EconomyDefinitions, Market, ProfessionDef } from "./types.js";

/** One building refinanced at a month-end. */
export interface RefinancedBuilding {
  readonly buildingId: Id;
  readonly ownerBlockId: Id;
  /** The building's target and its cash before the payment, and the payment, RUSD. */
  readonly targetRUSD: number;
  readonly cashBeforeRUSD: number;
  readonly paidRUSD: number;
}

/** One month-end's refinancing (transient; bench and tests read it). */
export interface RefinanceMonthResult {
  readonly ran: boolean;
  /** Buildings with R ≥ 1 and cash below their target. */
  readonly candidates: number;
  readonly buildings: readonly RefinancedBuilding[];
  readonly paidRUSD: number;
  /** What each owner block paid (RUSD), for the day's measured income. */
  readonly paidByBlock: ReadonlyMap<Id, number>;
  readonly postingIds: readonly number[];
}

const NOTHING: RefinanceMonthResult = {
  ran: false,
  candidates: 0,
  buildings: [],
  paidRUSD: 0,
  paidByBlock: new Map(),
  postingIds: [],
};

/**
 * A building's cost a day at today's staffing, RUSD: the wages of its assigned hired workers at
 * the paid wage, its recipe and optional inputs for its capacity throughput, and the maintenance
 * of its levels, at the market's posted prices. Capacity (`computeBuildingCapacity`) carries the
 * technique, productivity, land and weather factors, which scale what the workers make and so
 * what they use, not what they are paid.
 */
export function workingCapitalCostPerDayRUSD(
  definition: BuildingDef,
  building: BuildingInstance,
  market: Market,
  wages: LabourWageTable,
  capacityTU: number,
  hiredWorkersByProfession: ReadonlyMap<Id, number>,
  professionById: ReadonlyMap<Id, ProfessionDef>,
  yearDays: number,
): number {
  const coverage = wages.coverage(building.provinceId);
  let perDay = 0;
  for (const [professionId, workers] of hiredWorkersByProfession) {
    const profession = professionById.get(professionId);
    if (profession === undefined || isSelfEmployedProfession(profession) || !(workers > 0)) continue;
    const covered = jobIsCovered(definition, profession, coverage, wages.domesticServiceKeys);
    perDay += (workers * wages.paid(building.provinceId, profession.id, covered)) / yearDays;
  }
  let perTU = 0;
  for (const input of definition.inputs) perTU += input.quantityPerThroughputUnit * (market.priceRUSD[input.goodId] ?? 0);
  for (const input of definition.optionalInputs ?? []) perTU += input.quantityPerThroughputUnit * (market.priceRUSD[input.goodId] ?? 0);
  perDay += perTU * Math.max(0, capacityTU);
  for (const item of definition.maintenanceInputs ?? []) {
    perDay += item.quantityPerLevelPerDay * building.level * (market.priceRUSD[item.goodId] ?? 0);
  }
  if (!Number.isFinite(perDay) || perDay < 0) throw new RangeError(`building ${String(building.id)} has an invalid working-capital cost`);
  return perDay;
}

interface Candidate {
  readonly buildingId: Id;
  readonly r: number;
  readonly targetRUSD: number;
  readonly cashRUSD: number;
}

/** The month-end refinancing (see the module comment). Posts to `world.finance`. */
export function runRefinanceMonth(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
  capacityIndex: BuildingCapacityIndex = buildBuildingCapacityIndex(world, definitions),
): RefinanceMonthResult {
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const marketByProvince = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const marketOf = (provinceId: Id): Market | undefined => {
    const marketId = marketByProvince.get(provinceId);
    return marketId === null || marketId === undefined ? undefined : marketById.get(marketId);
  };
  const landPerLevel = landPerLevelByProvince(world, definitionById);
  const yearDays = daysInYear(dayIndexToCivilDate(dayIndex).year);
  const ceilings = ceilingMap(world);
  const wages = buildLabourWageTable(world, definitions);
  const index = buildFinanceIndex(world.finance);
  const buildingById = new Map(world.buildings.map((building) => [building.id, building]));
  // Assigned workers by building and profession, from the employment rows.
  const workersByBuilding = new Map<Id, Map<Id, number>>();
  for (const assignment of world.employment) {
    let byProfession = workersByBuilding.get(assignment.buildingInstanceId);
    if (byProfession === undefined) {
      byProfession = new Map();
      workersByBuilding.set(assignment.buildingInstanceId, byProfession);
    }
    byProfession.set(assignment.professionId, (byProfession.get(assignment.professionId) ?? 0) + assignment.workers);
  }
  const noWorkers: ReadonlyMap<Id, number> = new Map();

  // What each owner account still owes on its live expansions (F4): reserved first.
  const unpaidByOwnerAccount = new Map<Id, number>();
  for (const project of world.construction.projects) {
    if (project.kind !== "expansion" || constructionProjectIsTerminal(project.status)) continue;
    const building = buildingById.get(project.buildingId ?? -1);
    if (building === undefined) continue;
    const market = marketOf(project.provinceId);
    let unpaid = Math.max(0, project.totalCostRUSD - project.spentRUSD);
    for (const material of project.materials) unpaid += constructionMaterialRemaining(material) * (market?.priceRUSD[material.goodId] ?? 0);
    unpaidByOwnerAccount.set(building.ownerAccountId, (unpaidByOwnerAccount.get(building.ownerAccountId) ?? 0) + unpaid);
  }

  const byOwnerAccount = new Map<Id, Candidate[]>();
  let candidates = 0;
  for (const building of [...world.buildings].sort((left, right) => left.id - right.id)) {
    if (building.ownerKind !== "private" || !building.operational) continue;
    const definition = definitionById.get(building.definitionId);
    const market = marketOf(building.provinceId);
    if (definition === undefined || market === undefined) continue;
    const r = buildingProfitability(world, definitions, wages, building, definition, {
      market,
      landPerLevel,
      ceiling: ceilings.get(building.id) ?? 1,
      yearDays,
      professionById,
    });
    if (r === null || !(r >= 1)) continue;
    const capacity = computeBuildingCapacity(world, definitions, building.id, capacityIndex);
    const capacityTU = capacity.isProductionBuilding && capacity.capacityTU > 0 ? capacity.capacityTU : 0;
    const workers = workersByBuilding.get(building.id) ?? noWorkers;
    const target =
      WORKING_CAPITAL_DAYS * workingCapitalCostPerDayRUSD(definition, building, market, wages, capacityTU, workers, professionById, yearDays);
    if (!(target > 0)) continue;
    const cash = index.get("building", building.id, "operating-cash").balanceRUSD;
    if (!(cash < target)) continue;
    candidates += 1;
    const candidate: Candidate = { buildingId: building.id, r, targetRUSD: target, cashRUSD: cash };
    const list = byOwnerAccount.get(building.ownerAccountId);
    if (list === undefined) byOwnerAccount.set(building.ownerAccountId, [candidate]);
    else list.push(candidate);
  }
  if (byOwnerAccount.size === 0) return { ...NOTHING, ran: true };

  const reserves = createReserveMeasure(world, definitions, population, dayIndex);
  const entries: JournalEntryInput[] = [];
  const refinanced: RefinancedBuilding[] = [];
  const paidByBlock = new Map<Id, number>();
  let paidTotal = 0;
  const owners = [...byOwnerAccount.keys()]
    .map((accountId) => ({ accountId, account: index.byId.get(accountId) }))
    .filter((entry) => entry.account !== undefined && entry.account.ownerKind === "popBlock" && entry.account.ownerId !== null)
    .sort((left, right) => (left.account?.ownerId ?? 0) - (right.account?.ownerId ?? 0));
  for (const { accountId, account } of owners) {
    if (account === undefined || account.ownerId === null) continue;
    const reserve = reserves(account.ownerId);
    if (reserve === null) continue;
    // A rounding margin keeps the owner's balance non-negative after the postings.
    let left =
      account.balanceRUSD - reserve - (unpaidByOwnerAccount.get(accountId) ?? 0) - Math.max(1e-6, Math.abs(account.balanceRUSD) * 1e-12);
    if (!(left > 0)) continue;
    const ownerEquity = index.get("popBlock", account.ownerId, "owner-equity");
    const list = (byOwnerAccount.get(accountId) ?? []).sort((a, b) => b.r - a.r || a.buildingId - b.buildingId);
    for (const candidate of list) {
      if (!(left > 0)) break;
      const amount = Math.min(candidate.targetRUSD - candidate.cashRUSD, left);
      if (!(amount > 0)) continue;
      left -= amount;
      entries.push({
        transactionKind: "owner-capital-injection",
        lines: [
          { accountId: index.get("building", candidate.buildingId, "operating-cash").id, side: "debit", amountRUSD: amount },
          { accountId: index.get("building", candidate.buildingId, "owner-equity").id, side: "credit", amountRUSD: amount },
          { accountId, side: "credit", amountRUSD: amount },
          { accountId: ownerEquity.id, side: "debit", amountRUSD: amount },
        ],
        sourceEntityId: account.ownerId,
        targetEntityId: candidate.buildingId,
      });
      refinanced.push({
        buildingId: candidate.buildingId,
        ownerBlockId: account.ownerId,
        targetRUSD: candidate.targetRUSD,
        cashBeforeRUSD: candidate.cashRUSD,
        paidRUSD: amount,
      });
      paidTotal += amount;
      paidByBlock.set(account.ownerId, (paidByBlock.get(account.ownerId) ?? 0) + amount);
    }
  }
  const postingIds = entries.length === 0 ? [] : postJournalBatch(world.finance, dayIndex, entries).map((posting) => posting.id);
  refinanced.sort((left, right) => left.buildingId - right.buildingId);
  return { ran: true, candidates, buildings: refinanced, paidRUSD: paidTotal, paidByBlock, postingIds };
}
