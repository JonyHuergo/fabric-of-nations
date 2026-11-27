/**
 * E3 public construction (D-074); S1 F4 owners' expansions (plan §30).
 *
 * Public projects are state-owned productive buildings. Construction consumes
 * actual idle labor, money, and time; materials are not consumed because the
 * current model has no construction bill-of-materials or government procurement
 * demand (GDD §17A.16 explicitly permits the money+labour+time subset).
 *
 * Every construction day:
 * 1. live projects are processed in ascending id order;
 * 2. each project hires only eligible workers who are not assigned to production
 *    jobs (and not claimed by an earlier project that day), up to its definition's
 *    authored crew cap and the treasury cash actually available;
 * 3. gross construction wages are paid to the workers' household blocks and
 *    capitalized into the country's `construction-in-progress` asset; the existing
 *    daily income tax is withheld on those wages;
 * 4. when cumulative gross payroll reaches the authorized cost, the project
 *    completes: a state-owned building and its accounts are created, the
 *    work-in-progress is reclassified to `public-capital`, and a working-capital
 *    endowment (30 days of upkeep, limited by cash) is transferred to the building.
 * 5. cancelled projects write their spent work-in-progress off to country equity.
 *
 * The phase operates on a shallow staged world (finance, projects, buildings, and
 * provinces are copies) and publishes only after complete validation. All postings
 * are balanced and cash-neutral; no construction flow creates cash or expense.
 */

import { provinceLandHa } from "./agriculture.js";
import {
  assertValidDayIndex,
  dayIndexToCivilDate,
  daysInYear,
  isTerminalDayIndex,
} from "../calendar.js";
import { MONEY_TOLERANCE_RUSD } from "../population/constants.js";
import type { PopulationDefinitions } from "../population/types.js";
import type { Day, DayIndex, Id } from "../types.js";
import {
  assertValidWorld,
  assertValidWorldForTick,
  type PhaseValidationOptions,
  type World,
} from "../world.js";
import { postJournalBatch, type JournalEntryInput } from "./accounting.js";
import { createReserveMeasure } from "./ownerReserve.js";
import {
  assertAccountingIdentity,
  buildFinanceIndex,
  cloneFinanceState,
  phaseFinance,
  designatedCashTotal,
} from "./accounts.js";
import { accumulateBudgetMemo } from "./budget.js";
import {
  EXPANSION_ABANDON_DAYS,
  EXPANSION_BUILD_DAYS,
  MAX_ACTIVE_CONSTRUCTION_PROJECTS,
  MAX_CONSTRUCTION_HISTORY_AGGREGATES,
  MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS,
} from "./constants.js";
import {
  constructionCanProgress,
  constructionDailyWage,
  constructionIdleWorkersAll,
  constructionMaterialRemaining,
  constructionMaterialsProgress,
  constructionMaterialsReady,
  constructionScarcestMaterialShare,
  constructionProjectIsTerminal,
  constructionProjectRemaining,
  constructionWorkingCapital,
  constructionLabourCostRatio,
  constructionWagesByProvince,
} from "./constructionModel.js";
import { assertValidEconomyDefinitions } from "./definitions.js";
import { constructionProgressFactor } from "./politics.js";
import { hasResearchedTechnology } from "./technology.js";
import { depositForNewBuilding, hydroCapacityPerDay } from "./resources.js";
import { settledHouseholds, type MarketSettlementResult } from "./settlement.js";
import { assertValidFinanceState } from "./validation.js";
import type {
  BuildingDef,
  BuildingInstance,
  ConstructionProject,
  ConstructionState,
  EconomyDefinitions,
  FinanceState,
  FinancialAccount,
  Market,
  ProfessionDef,
} from "./types.js";
import type { BlockTotals } from "../population/blockTotals.js";
import { lotRemainder } from "./lotQuantity.js";
import { buildProvinceOwnerMap } from "./country.js";

import { appendAccount, accountView } from "./accountTable.js";
import { cloneLotList, filterLots, firstLotOfGood } from "./lotList.js";
/**
 * MONEY_TOLERANCE_RUSD scaled by the largest magnitude, at least 1. Fixed arity (D-139): the
 * former rest parameter allocated an array on every call; a missing value is 0,
 * which never raises the scale above 1, so the result is unchanged.
 */
function toleranceMoney(a: number, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0): number {
  return (
    MONEY_TOLERANCE_RUSD *
    Math.max(1, Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d), Math.abs(e), Math.abs(f), Math.abs(g), Math.abs(h))
  );
}

/** One project's result for a processed day. */
export interface ConstructionProjectResult {
  readonly projectId: Id;
  readonly countryId: Id;
  readonly status: ConstructionProject["status"];
  readonly workersHired: number;
  readonly spentRUSD: number;
  readonly materialsSpentRUSD: number;
  readonly totalCostRUSD: number;
  readonly progress: number;
  readonly materialsProgress: number;
  readonly blockedReason: "labor" | "funds" | "materials" | null;
  readonly buildingId: Id | null;
}

/** Transient result of one construction phase. */
export interface ConstructionPhaseResult {
  readonly ran: boolean;
  readonly dayIndex: DayIndex;
  readonly projects: readonly ConstructionProjectResult[];
  readonly completedProjectIds: readonly Id[];
  /** Public projects' wages and materials paid today (RUSD). */
  readonly spentRUSD: number;
  readonly materialsSpentRUSD: number;
  /** S1 F4: owners' expansions' wages and materials paid today (RUSD). */
  readonly expansionSpentRUSD: number;
  /**
   * S1 F4: what each owner block paid for its expansions today (RUSD): saving spent, which
   * the day's income measure adds back (`updateHouseholdIncomeAndHousing`).
   */
  readonly investedByBlock: ReadonlyMap<Id, number>;
  readonly postingIds: readonly number[];
  /** S1 F2 (plan §11.3): materials taken from each market's lots today, physical units. */
  readonly materialsTaken: readonly MarketTaking[];
}

/** S1 F2: a quantity of a good that left a market's lots outside its clearing. */
export interface MarketTaking {
  readonly marketId: Id;
  readonly goodId: Id;
  readonly quantity: number;
}

function emptyResult(dayIndex: DayIndex): ConstructionPhaseResult {
  return {
    ran: false,
    dayIndex,
    projects: [],
    completedProjectIds: [],
    spentRUSD: 0,
    materialsSpentRUSD: 0,
    expansionSpentRUSD: 0,
    investedByBlock: new Map(),
    postingIds: [],
    materialsTaken: [],
  };
}

function cloneConstructionState(state: ConstructionState): ConstructionState {
  return {
    projects: state.projects.map((project) => ({
      ...project,
      materials: project.materials.map((material) => ({ ...material })),
    })),
    history: state.history.map((aggregate) => ({ ...aggregate })),
    nextProjectId: state.nextProjectId,
    nextBuildingId: state.nextBuildingId,
    profitRuns: state.profitRuns.map((run) => ({ ...run })),
  };
}

function allocateAccount(
  finance: FinanceState,
  ownerKind: "popBlock" | "building" | "country" | "system",
  ownerId: Id | null,
  subtype: FinancialAccount["subtype"],
): FinancialAccount {
  const id = finance.nextAccountId;
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new RangeError("finance.nextAccountId is invalid");
  }
  finance.nextAccountId = id + 1;
  // D-158: appended to the account table (ids ascend); the caller gets a live view.
  const position = appendAccount(finance.accounts, { id, ownerKind, ownerId, subtype, balanceRUSD: 0 });
  return accountView(finance.accounts, position);
}

function provinceOwner(world: World, provinceId: Id): Id | null {
  return buildProvinceOwnerMap(world).get(provinceId) ?? null;
}

/**
 * D-165: a payer's cash account in the construction phase's posting batch (a country's
 * treasury for a public project; S1 F4: the owner block's household cash for an expansion).
 * Every line of the batch on that account adds to one running delta in entry order, and the
 * batch posts only if `balance + delta` is not negative (`assertBatchAffordable`). The phase
 * keeps that delta itself, line by line, and sizes every debit against it, so a purchase or
 * payroll that spends the payer's last cash can never make the batch fail by a rounding residue.
 */
interface PayerInBatch {
  /** The account's balance before the batch (the staged finance is unchanged until it posts). */
  readonly balance: number;
  /** The sum of the batch's lines on the account so far, debits positive, in line order. */
  delta: number;
}

/** Cash left for further debits, as the batch will see it. */
function cashLeft(payer: PayerInBatch): number {
  return payer.balance + payer.delta;
}

/** Whether a further debit of `amount` keeps the batch affordable, in the batch's arithmetic. */
function canDebit(payer: PayerInBatch, amount: number): boolean {
  return payer.balance + (payer.delta - amount) >= 0;
}

/**
 * The largest debit not above `wanted` that keeps the batch affordable: `wanted` itself, or
 * `wanted` stepped down by at least one ulp at a time (0 when nothing is left).
 */
function affordableDebit(payer: PayerInBatch, wanted: number): number {
  let debit = wanted;
  for (let guard = 0; debit > 0 && !canDebit(payer, debit) && guard < 64; guard += 1) {
    const over = -(payer.balance + (payer.delta - debit));
    debit = Math.max(0, debit - Math.max(over, debit * Number.EPSILON * 2));
  }
  return debit > 0 && canDebit(payer, debit) ? debit : 0;
}

/**
 * Who pays for a project and how its postings read. A public project pays from its country's
 * treasury into the country's work in progress; S1 F4: an expansion pays from its building's
 * current owner block (so it follows `reclassify.ts` when that block retires), debiting the
 * owner's equity (no private capital is booked, Q108).
 */
interface ProjectPayer {
  readonly kind: ConstructionProject["kind"];
  readonly cash: FinancialAccount;
  /** The debit leg against the payment: the country's work in progress or the owner's equity. */
  readonly counter: FinancialAccount;
  readonly batch: PayerInBatch;
  readonly entityId: Id;
  /** S1 F4: the owner block, for the day's investment by block (null for a public project). */
  readonly ownerBlockId: Id | null;
}

/** The staged lookups of one construction day (built once, D-158 style; never stored). */
interface ConstructionDayLookups {
  readonly buildingById: Map<Id, BuildingInstance>;
  readonly provinceById: Map<Id, World["provinceEconomies"][number]>;
  readonly marketById: Map<Id, Market>;
  readonly definitionById: Map<Id, BuildingDef>;
  readonly professionById: Map<Id, ProfessionDef>;
  /** Blocks of each country and of each province, ascending id. */
  readonly blocksByCountry: Map<Id, World["popBlocks"][number][]>;
  readonly blocksByProvince: Map<Id, World["popBlocks"][number][]>;
  readonly wagesByProvince: Map<Id, readonly number[] | undefined>;
}

function projectMarket(lookups: ConstructionDayLookups, project: ConstructionProject): Market {
  const province = lookups.provinceById.get(project.provinceId);
  if (province === undefined) {
    throw new RangeError(`construction project province ${String(project.provinceId)} is missing`);
  }
  if (province.marketId === null) {
    throw new RangeError(`construction project province ${String(province.id)} has no market`);
  }
  const market = lookups.marketById.get(province.marketId);
  if (market === undefined) {
    throw new RangeError(`construction project market ${String(province.marketId)} is missing`);
  }
  return market;
}

/**
 * Buy missing project materials from actual market stock and immediately deliver
 * them to the project. Each purchase is a real seller sale: the seller's market
 * lot shrinks, the seller receives operating cash and sales revenue, and the
 * payer capitalizes the purchase into work-in-progress (a public project) or pays
 * it from the owner's cash against the owner's equity (S1 F4, an expansion). A
 * shortage leaves the requirement unfilled and the project waits; an order is never
 * counted as stock.
 *
 * Market lots are consumed in canonical (goodId, sellerBuildingId) order. The
 * delivered counters cap every purchase, so retrying a day or replaying the phase
 * cannot duplicate a delivery or consumption.
 *
 * S1 F4 (Q114, E23): a public project buys all its missing materials at once (E4's order:
 * materials first, then wages). An owner's expansion buys at most each material's required
 * quantity ÷ `EXPANSION_BUILD_DAYS` a day (the pace of its wages), so a level's demand for
 * construction materials and machinery is spread over its build year instead of taking
 * every lot left after the day's market, which starved the residential builders of their
 * input (diagnosis §9 F4). Input: the material's required and delivered quantities (units
 * of the good). Bound: the day's share, and never more than what remains.
 */
function procureProjectMaterials(
  lookups: ConstructionDayLookups,
  project: ConstructionProject,
  market: Market,
  index: ReturnType<typeof buildFinanceIndex>,
  payer: ProjectPayer,
  entries: JournalEntryInput[],
  taken: MarketTaking[],
): {
  readonly spentRUSD: number;
  readonly blockedReason: "funds" | "materials" | null;
} {
  const materials = [...project.materials].sort((left, right) => left.goodId - right.goodId);
  let spentRUSD = 0;
  let blockedReason: "funds" | "materials" | null = null;
  const batch = payer.batch;
  // D-159: lots used up here, removed from the list at the end (indices stay valid until then).
  const removedLots = new Set<number>();
  const expansion = payer.kind === "expansion";
  for (const material of materials) {
    // S1 F4 (Q114, E23): an expansion's purchase today is at most the day's share.
    let remaining = expansion
      ? Math.min(constructionMaterialRemaining(material), material.requiredQuantity / EXPANSION_BUILD_DAYS)
      : constructionMaterialRemaining(material);
    if (!(remaining > toleranceMoney(remaining))) continue;
    const price = market.priceRUSD[material.goodId];
    if (price === undefined || !Number.isFinite(price) || !(price > 0)) {
      throw new RangeError(
        `market ${String(market.id)} has no positive price for construction material ${String(material.goodId)}`,
      );
    }
    let progressed = true;
    while (remaining > toleranceMoney(remaining) && progressed) {
      progressed = false;
      // D-159: the good's lots are one run of the canonical list, in ascending owner order.
      const stock = market.stockLots;
      const lots: number[] = [];
      for (let lotIndex = firstLotOfGood(stock, material.goodId); lotIndex < stock.count; lotIndex += 1) {
        if (stock.good[lotIndex] !== material.goodId) break;
        const quantity = stock.quantity[lotIndex] ?? 0;
        if (removedLots.has(lotIndex) || !(quantity > toleranceMoney(quantity))) continue;
        lots.push(lotIndex);
      }
      if (lots.length === 0) {
        blockedReason = "materials";
        break;
      }
      for (const lotIndex of lots) {
        const lot = { quantity: stock.quantity[lotIndex] ?? 0, ownerBuildingId: stock.owner[lotIndex] ?? 0 };
        if (remaining <= toleranceMoney(remaining)) break;
        const remainingCash = cashLeft(batch);
        if (remainingCash <= toleranceMoney(remainingCash)) {
          blockedReason = "funds";
          break;
        }
        const affordable = remainingCash / price;
        let quantity = Math.min(remaining, lot.quantity, affordable);
        if (!(quantity > toleranceMoney(quantity))) {
          blockedReason = remainingCash < price ? "funds" : "materials";
          break;
        }
        // D-165: the cost the batch can still debit (the last purchase may step down by an ulp).
        const cost = affordableDebit(batch, quantity * price);
        if (!(cost > 0)) {
          blockedReason = "funds";
          break;
        }
        if (cost < quantity * price) quantity = cost / price;
        const seller = lookups.buildingById.get(lot.ownerBuildingId);
        if (seller === undefined) {
          throw new RangeError(
            `market lot ${String(material.goodId)} references unknown seller building ${String(lot.ownerBuildingId)}`,
          );
        }
        const sellerCash = index.get("building", seller.id, "operating-cash");
        const sellerRevenue = index.get("building", seller.id, "sales-revenue");
        // D-165: the shared lot rule (was the money tolerance applied to a quantity).
        lot.quantity = lotRemainder(lot.quantity, quantity);
        stock.quantity[lotIndex] = lot.quantity;
        if (lot.quantity === 0) removedLots.add(lotIndex);
        material.deliveredQuantity = Math.min(
          material.requiredQuantity,
          material.deliveredQuantity + quantity,
        );
        taken.push({ marketId: market.id, goodId: material.goodId, quantity });
        // S1 F4 (Q114, E23): what is left of an expansion's day's share; a public project's
        // whole remaining requirement.
        remaining = expansion ? Math.max(0, remaining - quantity) : constructionMaterialRemaining(material);
        batch.delta -= cost;
        spentRUSD += cost;
        entries.push({
          transactionKind:
            payer.kind === "public" ? "construction-material-purchase" : "expansion-material-purchase",
          lines: [
            { accountId: payer.counter.id, side: "debit", amountRUSD: cost },
            { accountId: payer.cash.id, side: "credit", amountRUSD: cost },
            { accountId: sellerCash.id, side: "debit", amountRUSD: cost },
            { accountId: sellerRevenue.id, side: "credit", amountRUSD: cost },
          ],
          sourceEntityId: payer.entityId,
          targetEntityId: seller.id,
        });
        progressed = true;
        if (blockedReason !== null) break;
      }
      if (blockedReason !== null) break;
    }
    if (blockedReason !== null) break;
  }
  // A lot used up is removed (the list stays in canonical order).
  if (removedLots.size > 0) filterLots(market.stockLots, (lotIndex) => !removedLots.has(lotIndex));
  return { spentRUSD, blockedReason };
}

/**
 * P2b technique of a newly completed building (D-135): the level-weighted mean
 * technique of the country's existing buildings of the same definition, else of all
 * its buildings, else 1. A new plant uses the methods already practised in the
 * country; it neither jumps to another country's technique nor falls to the
 * reference. Provisional until P10 makes technique an investment choice.
 */
export function inheritedTechnique(world: World, countryId: Id, definitionId: Id): number {
  let sameWeight = 0;
  let sameSum = 0;
  let allWeight = 0;
  let allSum = 0;
  for (const building of world.buildings) {
    if (provinceOwner(world, building.provinceId) !== countryId) continue;
    allWeight += building.level;
    allSum += building.level * building.technique;
    if (building.definitionId === definitionId) {
      sameWeight += building.level;
      sameSum += building.level * building.technique;
    }
  }
  if (sameWeight > 0) return sameSum / sameWeight;
  if (allWeight > 0) return allSum / allWeight;
  return 1;
}

function createCompletedBuilding(
  world: World,
  definitionId: Id,
  provinceId: Id,
  countryId: Id,
  dayIndex: Day,
  depositId: Id | null,
): { building: BuildingInstance; operatingCashAccountId: Id; equityAccountId: Id } {
  const finance = world.finance;
  const country = world.countries.find((candidate) => candidate.id === countryId);
  if (country === undefined) throw new RangeError(`unknown country ${String(countryId)}`);
  const province = world.provinceEconomies.find((candidate) => candidate.id === provinceId);
  if (province === undefined) throw new RangeError(`unknown province ${String(provinceId)}`);
  if (provinceOwner(world, provinceId) !== countryId) {
    throw new RangeError(`province ${String(provinceId)} is not owned by country ${String(countryId)}`);
  }
  const buildingId = world.construction.nextBuildingId;
  if (!Number.isSafeInteger(buildingId) || buildingId < 1) {
    throw new RangeError("world.construction.nextBuildingId is invalid");
  }
  if (world.buildings.some((building) => building.id === buildingId)) {
    throw new RangeError(`completed building id ${String(buildingId)} already exists`);
  }
  const operatingCash = allocateAccount(finance, "building", buildingId, "operating-cash");
  const equity = allocateAccount(finance, "building", buildingId, "owner-equity");
  allocateAccount(finance, "building", buildingId, "sales-revenue");
  allocateAccount(finance, "building", buildingId, "input-expense");
  allocateAccount(finance, "building", buildingId, "wage-expense");
  allocateAccount(finance, "building", buildingId, "upkeep-expense");
  allocateAccount(finance, "building", buildingId, "business-tax-expense");
  allocateAccount(finance, "building", buildingId, "subsidy-revenue");
  if (world.trade.enabled) {
    // E6a: a completed asset may ship goods and pay import duty like any enterprise.
    allocateAccount(finance, "building", buildingId, "freight-expense");
    allocateAccount(finance, "building", buildingId, "customs-duty-expense");
  }
  if (world.profitDistribution.enabled) {
    allocateAccount(finance, "building", buildingId, "retained-profit");
  }
  const building: BuildingInstance = {
    id: buildingId,
    definitionId,
    provinceId,
    level: 1,
    condition: 1,
    ownerKind: "state",
    ownerAccountId: country.treasuryAccountId,
    builtOnDay: dayIndex,
    operational: true,
    operatingCashAccountId: operatingCash.id,
    technique: inheritedTechnique(world, countryId, definitionId),
    depositId,
  };
  world.buildings.push(building);
  world.buildings.sort((left, right) => left.id - right.id);
  province.buildingInstanceIds.push(buildingId);
  province.buildingInstanceIds.sort((left, right) => left - right);
  world.construction.nextBuildingId = buildingId + 1;
  world.employmentDirty = true;
  return { building, operatingCashAccountId: operatingCash.id, equityAccountId: equity.id };
}

function mergeConstructionHistory(
  state: ConstructionState,
  project: ConstructionProject,
): void {
  const spent = project.spentRUSD + project.materialsSpentRUSD;
  const expansion = project.kind === "expansion";
  const completed = project.status === "completed" ? 1 : 0;
  const cancelled = project.status === "cancelled" ? 1 : 0;
  const existing = state.history.find((entry) => entry.countryId === project.countryId) ?? {
    countryId: project.countryId,
    projectsCompleted: 0,
    projectsCancelled: 0,
    totalSpentRUSD: 0,
    totalWrittenOffRUSD: 0,
    expansionsCompleted: 0,
    expansionsAbandoned: 0,
    expansionSpentRUSD: 0,
  };
  // S1 F4: an owner's expansion is kept apart from the country's public projects; an abandoned
  // one writes nothing off (its owner's equity fell as it paid).
  const next = expansion
    ? {
        ...existing,
        expansionsCompleted: existing.expansionsCompleted + completed,
        expansionsAbandoned: existing.expansionsAbandoned + cancelled,
        expansionSpentRUSD: existing.expansionSpentRUSD + spent,
      }
    : {
        ...existing,
        projectsCompleted: existing.projectsCompleted + completed,
        projectsCancelled: existing.projectsCancelled + cancelled,
        totalSpentRUSD: existing.totalSpentRUSD + spent,
        totalWrittenOffRUSD: existing.totalWrittenOffRUSD + (cancelled === 1 ? spent : 0),
      };
  const position = state.history.findIndex((entry) => entry.countryId === project.countryId);
  if (position < 0) state.history.push(next);
  else state.history[position] = next;
  state.history.sort((left, right) => left.countryId - right.countryId);
  if (state.history.length > MAX_CONSTRUCTION_HISTORY_AGGREGATES) {
    throw new RangeError(
      `construction history exceeds ${String(MAX_CONSTRUCTION_HISTORY_AGGREGATES)} aggregates`,
    );
  }
}

/** Retain active projects and only the newest bounded terminated records. */
function compactConstructionProjects(state: ConstructionState): void {
  const terminated = state.projects
    .filter((project) => constructionProjectIsTerminal(project.status))
    .sort((left, right) => left.id - right.id);
  if (terminated.length <= MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS) return;
  const remove = new Set(
    terminated
      .slice(0, terminated.length - MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS)
      .map((project) => project.id),
  );
  for (const project of terminated) {
    if (remove.has(project.id)) mergeConstructionHistory(state, project);
  }
  state.projects = state.projects.filter((project) => !remove.has(project.id));
}

/**
 * Run the construction phase on a staged world copy. Exported for direct tests
 * and `runEconomicDay`; not re-exported as an app/UI operation.
 *
 * S1 F4 (plan §30.4): an owner's expansion is processed in the same id order as a public
 * project. It buys its materials and pays its wages from its building's owner's household
 * cash; it spends at most its labour cost ÷ `EXPANSION_BUILD_DAYS` on wages a day, with no
 * crew cap, hiring idle eligible workers of its province first and then of the rest of its
 * country (Q106, Q109); it buys at most each material's quantity ÷ `EXPANSION_BUILD_DAYS` a
 * day and pays its wages whether or not its materials are complete (Q114, E23), but its labour
 * runs at most one day's share ahead of its scarcest material; one that can pay no wage for
 * want of materials waits for them with no workers (Q115). On completion its building's level
 * rises by one. An expansion with no progress for `EXPANSION_ABANDON_DAYS` is abandoned (Q110).
 */
export function runConstructionPhase(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  settlement?: MarketSettlementResult,
  options: PhaseValidationOptions & {
    /** D-158: the day's measured block totals (working-age persons; cells summed when absent). */
    readonly blockTotals?: BlockTotals;
    /**
     * S1 §41 (H3): the population definitions, for the owners' reserves. An expansion pays from
     * its owner's cash above the reserve; without them (unit tests of the mechanics) it may pay
     * from all of it.
     */
    readonly population?: PopulationDefinitions;
  } = {},
): ConstructionPhaseResult {
  assertValidDayIndex(dayIndex);
  if (isTerminalDayIndex(dayIndex)) {
    throw new RangeError("the terminal 2000-01-01 boundary cannot run construction");
  }
  if (world.dayIndex !== dayIndex) {
    throw new RangeError(
      `construction phase day ${String(dayIndex)} does not match world.dayIndex ${String(world.dayIndex)}`,
    );
  }
  if (
    definitions.dataVersion !== world.dataVersion ||
    definitions.scenarioId !== world.scenarioId
  ) {
    throw new RangeError("construction definitions do not match the world data/scenario identity");
  }
  // Staged mode: the integrated day validated the definitions once at its start.
  if (options.validateWorld !== false) assertValidEconomyDefinitions(definitions);
  if (settlement !== undefined) {
    if (settlement.dayIndex !== dayIndex) {
      throw new RangeError("construction settlement day does not match the processed day");
    }
    if (settlement.worldSeed !== world.seed) {
      throw new RangeError("construction settlement does not belong to this world");
    }
  }
  if (world.construction.projects.length === 0) return emptyResult(dayIndex);
  // S1 F4: with expansions the list always holds terminated records; a day on which no project
  // can progress and nothing needs compacting stages nothing.
  if (
    !world.construction.projects.some((project) => constructionCanProgress(project, dayIndex)) &&
    world.construction.projects.filter((project) => constructionProjectIsTerminal(project.status)).length <=
      MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS
  ) {
    return emptyResult(dayIndex);
  }
  if (options.validateWorld !== false) assertValidWorldForTick(world);

  // Opening designated cash before any posting (D-137, see `phaseFinance`).
  const openingCash = designatedCashTotal(world.finance);
  const stagedFinance = phaseFinance(world.finance, options.financeInPlace);
  const stagedConstruction = cloneConstructionState(world.construction);
  const stagedBuildings = world.buildings.map((building) => ({ ...building }));
  const stagedProvinces = world.provinceEconomies.map((province) => ({
    ...province,
    buildingInstanceIds: [...province.buildingInstanceIds],
  }));
  // Material procurement is a physical market-stock mutation. Stage the markets
  // too, so a failed construction phase cannot consume another project's goods.
  const stagedMarkets = world.markets.map((market) => ({
    ...market,
    priceRUSD: [...market.priceRUSD],
    stockLots: cloneLotList(market.stockLots),
  }));
  const staged: World = {
    ...world,
    finance: stagedFinance,
    construction: stagedConstruction,
    buildings: stagedBuildings,
    provinceEconomies: stagedProvinces,
    markets: stagedMarkets,
  };
  const index = buildFinanceIndex(stagedFinance);
  const yearDays = daysInYear(dayIndexToCivilDate(dayIndex).year);
  const settledWages = settlement === undefined ? undefined : settledHouseholds(settlement);
  const owners = buildProvinceOwnerMap(staged);
  const blocksByCountry = new Map<Id, World["popBlocks"][number][]>();
  const blocksByProvince = new Map<Id, World["popBlocks"][number][]>();
  for (const block of [...staged.popBlocks].sort((left, right) => left.id - right.id)) {
    const inProvince = blocksByProvince.get(block.provinceId);
    if (inProvince === undefined) blocksByProvince.set(block.provinceId, [block]);
    else inProvince.push(block);
    const owner = owners.get(block.provinceId);
    if (owner === undefined) continue;
    const list = blocksByCountry.get(owner);
    if (list === undefined) blocksByCountry.set(owner, [block]);
    else list.push(block);
  }
  const lookups: ConstructionDayLookups = {
    buildingById: new Map(stagedBuildings.map((building) => [building.id, building])),
    provinceById: new Map(stagedProvinces.map((province) => [province.id, province])),
    marketById: new Map(stagedMarkets.map((market) => [market.id, market])),
    definitionById: new Map(definitions.buildings.map((definition) => [definition.id, definition])),
    professionById: new Map(definitions.professions.map((profession) => [profession.id, profession])),
    blocksByCountry,
    blocksByProvince,
    // S1 §41 D3d: construction pays the labour market's covered wage of the worker's province.
    wagesByProvince: constructionWagesByProvince(staged, definitions),
  };
  // S1 F4: idle workers of every block, counted once for the day (was once per country with
  // a project, each recounting every block's eligible workers).
  let idle: Map<Id, number> | null = null;
  const idleBlocksByCountry = new Map<Id, readonly World["popBlocks"][number][]>();
  const idleBlocksByProvince = new Map<Id, readonly World["popBlocks"][number][]>();
  const claimed = new Map<Id, number>();
  const batches = new Map<Id, PayerInBatch>();
  const batchOf = (account: FinancialAccount): PayerInBatch => {
    let batch = batches.get(account.id);
    if (batch === undefined) {
      batch = { balance: account.balanceRUSD, delta: 0 };
      batches.set(account.id, batch);
    }
    return batch;
  };
  // S1 §41 (H3): an expansion pays from its owner's cash above the owner's reserve
  // (`CASH_RESERVE_DAYS` × its planned spending a day, the reserve F4 left it when it ordered
  // the project), so a project never takes the money the household lives on. Each project paid
  // whatever cash its owner had left after the day's market, so an owner building a factory
  // started every day with nothing until its monthly payout (plan §41.7). The batch only gates
  // what the phase may debit; the postings carry the amounts.
  const reserveOf =
    options.population === undefined ? null : createReserveMeasure(world, definitions, options.population, dayIndex);
  const ownerBatchOf = (account: FinancialAccount, ownerBlockId: Id): PayerInBatch => {
    let batch = batches.get(account.id);
    if (batch === undefined) {
      const reserve = reserveOf === null ? 0 : (reserveOf(ownerBlockId) ?? 0);
      batch = { balance: account.balanceRUSD - reserve, delta: 0 };
      batches.set(account.id, batch);
    }
    return batch;
  };
  const entries: JournalEntryInput[] = [];
  const results = new Map<Id, ConstructionProjectResult>();
  const completions: ConstructionProject[] = [];
  const investedByBlock = new Map<Id, number>();
  let totalSpent = 0;
  let totalMaterialsSpent = 0;
  let expansionSpent = 0;
  const materialsTaken: MarketTaking[] = [];

  for (const project of [...stagedConstruction.projects].sort((left, right) => left.id - right.id)) {
    if (!constructionCanProgress(project, dayIndex)) continue;
    const expansion = project.kind === "expansion";
    const definition = lookups.definitionById.get(project.definitionId);
    if (definition === undefined) {
      throw new RangeError(
        `construction project ${String(project.id)} references unknown definition ${String(project.definitionId)}`,
      );
    }
    if (!expansion && !definition.ownershipAllowed.includes("state")) {
      throw new RangeError(
        `construction project ${String(project.id)} definition does not permit state ownership`,
      );
    }
    const country = staged.countries.find((entry) => entry.id === project.countryId);
    if (country === undefined) {
      throw new RangeError(
        `construction project ${String(project.id)} references unknown country`,
      );
    }
    if (owners.get(project.provinceId) !== country.id) {
      throw new RangeError(
        `construction project ${String(project.id)} province is not owned by its country`,
      );
    }
    const treasury = index.get("country", country.id, "treasury-cash");
    const treasuryBatch = batchOf(treasury);
    let payer: ProjectPayer;
    if (expansion) {
      const building = lookups.buildingById.get(project.buildingId ?? -1);
      if (building === undefined || building.ownerKind !== "private") {
        throw new RangeError(`expansion ${String(project.id)} has no private building`);
      }
      const cash = index.byId.get(building.ownerAccountId);
      if (cash === undefined || cash.ownerKind !== "popBlock" || cash.subtype !== "household-cash" || cash.ownerId === null) {
        throw new RangeError(`expansion ${String(project.id)} owner account is not a household's cash`);
      }
      payer = {
        kind: "expansion",
        cash,
        counter: index.get("popBlock", cash.ownerId, "owner-equity"),
        batch: ownerBatchOf(cash, cash.ownerId),
        entityId: cash.ownerId,
        ownerBlockId: cash.ownerId,
      };
    } else {
      payer = {
        kind: "public",
        cash: treasury,
        counter: index.get("country", country.id, "construction-in-progress"),
        batch: treasuryBatch,
        entityId: country.id,
        ownerBlockId: null,
      };
    }
    const market = projectMarket(lookups, project);
    let progressedToday = false;
    let blockedToday: "labor" | "funds" | "materials" | null = null;
    if (!constructionMaterialsReady(project)) {
      const procurement = procureProjectMaterials(
        lookups,
        project,
        market,
        index,
        payer,
        entries,
        materialsTaken,
      );
      project.materialsSpentRUSD += procurement.spentRUSD;
      if (procurement.spentRUSD > 0) {
        progressedToday = true;
        if (expansion) {
          expansionSpent += procurement.spentRUSD;
          investedByBlock.set(payer.entityId, (investedByBlock.get(payer.entityId) ?? 0) + procurement.spentRUSD);
        } else {
          totalMaterialsSpent += procurement.spentRUSD;
          accumulateBudgetMemo(stagedFinance, country.id, {
            constructionSpentRUSD: procurement.spentRUSD,
            constructionMaterialsSpentRUSD: procurement.spentRUSD,
          });
        }
      }
      // S1 F4 (Q114, E23): missing materials hold back a public project's wages (materials
      // first); an expansion pays its wages from its first day while its materials arrive.
      if (!expansion && !constructionMaterialsReady(project)) {
        blockedToday = procurement.blockedReason ?? "materials";
      }
    }
    let hired = 0;
    let gross = 0;
    const remaining = constructionProjectRemaining(project);
    // S1 F4 (Q115): an expansion's labour may run at most one day's share ahead of its scarcest
    // material, so a day without a material slows the building instead of leaving its wages
    // done and its materials owed. A public project buys every material first (`blockedToday`).
    const allowance = expansion
      ? project.totalCostRUSD * Math.min(1, constructionScarcestMaterialShare(project) + 1 / EXPANSION_BUILD_DAYS) -
        project.spentRUSD
      : remaining;
    if (blockedToday === null) {
      const labourDone = !(remaining > toleranceMoney(remaining, project.totalCostRUSD));
      if (labourDone && constructionMaterialsReady(project)) {
        completions.push(project);
        results.set(project.id, projectResult(project, 0));
        continue;
      }
      // Q115: an expansion that can pay no wage for want of materials waits for them, with no
      // workers, and the abandonment rule below applies to it.
      if (labourDone || !(allowance > toleranceMoney(allowance, project.totalCostRUSD))) {
        blockedToday = "materials";
      }
    }
    if (blockedToday === null) {
      if (idle === null) idle = constructionIdleWorkersAll(staged, definitions, options.blockTotals);
      // S1 §41: each day's lists keep only the blocks with idle workers, in the same order, so a
      // project no longer walks every block of its country when its labour is used up (with
      // thousands of expansions live the scan cost most of the day).
      const idleNow = idle;
      const withIdle = (list: readonly World["popBlocks"][number][]): readonly World["popBlocks"][number][] =>
        list.filter((block) => (idleNow.get(block.id) ?? 0) > 0);
      let countryBlocks = idleBlocksByCountry.get(country.id);
      if (countryBlocks === undefined) {
        countryBlocks = withIdle(lookups.blocksByCountry.get(country.id) ?? []);
        idleBlocksByCountry.set(country.id, countryBlocks);
      }
      let provinceBlocks = idleBlocksByProvince.get(project.provinceId);
      if (provinceBlocks === undefined) {
        provinceBlocks = withIdle(lookups.blocksByProvince.get(project.provinceId) ?? []);
        idleBlocksByProvince.set(project.provinceId, provinceBlocks);
      }
      // S1 F4 (Q109): an expansion hires in its own province first, then in the rest of the
      // country; a public project keeps E3's order (the whole country by block id).
      const blocks: readonly (readonly World["popBlocks"][number][])[] = expansion
        ? [provinceBlocks, countryBlocks]
        : [countryBlocks];
      // S1 F4 (Q106): an expansion's wages a day are at most its labour cost ÷ the build days,
      // with no crew cap, and (Q115) at most what brings its labour to its scarcest material's
      // share plus one day's; a public project keeps the crew cap and pays up to what remains.
      const target = expansion
        ? Math.min(remaining, project.totalCostRUSD / EXPANSION_BUILD_DAYS, allowance)
        : remaining;
      const crewCap = expansion
        ? Number.MAX_SAFE_INTEGER
        : Math.max(1, Math.floor(definition.constructionWorkers * constructionProgressFactor(country)));
      const groupGross = new Map<Id, number>();
      let blocked: "labor" | "funds" | null = null;
      let minimumWage = Number.POSITIVE_INFINITY;
      scan: for (let segment = 0; segment < blocks.length; segment += 1) {
        for (const block of blocks[segment] ?? []) {
          // The second segment of an expansion is the rest of the country (its province came first).
          if (segment === 1 && block.provinceId === project.provinceId) continue;
          if (hired >= crewCap) break scan;
          const profession = lookups.professionById.get(block.professionId);
          if (profession === undefined) continue;
          const wage = constructionDailyWage(profession, yearDays, lookups.wagesByProvince.get(block.provinceId));
          if (!(wage > 0)) continue;
          minimumWage = Math.min(minimumWage, wage);
          const totalIdle = idle.get(block.id) ?? 0;
          const alreadyClaimed = claimed.get(block.id) ?? 0;
          const available = Math.max(0, totalIdle - alreadyClaimed);
          if (expansion) {
            // S1 F4: an expansion hires a block's workers at once (hundreds a day each, so the
            // per-worker loop below would cost more than the rest of the phase): the whole
            // wages the batch can still pay, then at most one worker for the part of a day's
            // wage that is left of the target.
            if (!(available > 0)) continue;
            let full = Math.min(available, Math.floor((target - gross) / wage));
            if (full > 0 && !canDebit(payer.batch, gross + full * wage)) {
              full = Math.max(0, Math.min(full, Math.floor((cashLeft(payer.batch) - gross) / wage)));
              while (full > 0 && !canDebit(payer.batch, gross + full * wage)) full -= 1;
              blocked = "funds";
            }
            if (full > 0) {
              const pay = full * wage;
              gross += pay;
              hired += full;
              claimed.set(block.id, alreadyClaimed + full);
              groupGross.set(block.id, (groupGross.get(block.id) ?? 0) + pay);
            }
            if (blocked !== null) break scan;
            const left = target - gross;
            if (full < available && left > toleranceMoney(left, target)) {
              const pay = Math.min(wage, left);
              if (!canDebit(payer.batch, gross + pay)) {
                blocked = "funds";
                break scan;
              }
              gross += pay;
              hired += 1;
              claimed.set(block.id, alreadyClaimed + full + 1);
              groupGross.set(block.id, (groupGross.get(block.id) ?? 0) + pay);
            }
            if (gross >= target - toleranceMoney(gross, target)) break scan;
            continue;
          }
          const blockHired = Math.min(
            available,
            crewCap - hired,
            Math.ceil((target - gross) / wage) + 1,
          );
          for (let indexInBlock = 0; indexInBlock < blockHired; indexInBlock += 1) {
            const left = target - gross;
            if (left <= toleranceMoney(left, target)) break;
            const pay = Math.min(wage, left);
            // D-165: the wage line debits the whole gross once; this worker is hired only if the
            // batch can still debit the gross with their pay.
            if (!canDebit(payer.batch, gross + pay)) {
              blocked = "funds";
              break;
            }
            gross += pay;
            hired += 1;
            claimed.set(block.id, (claimed.get(block.id) ?? 0) + 1);
            groupGross.set(block.id, (groupGross.get(block.id) ?? 0) + pay);
            if (pay < wage - toleranceMoney(pay, wage)) break;
            if (gross >= target - toleranceMoney(gross, target)) break;
          }
          if (blocked !== null) break scan;
          if (gross >= target - toleranceMoney(gross, target)) break scan;
        }
      }
      if (gross > 0) {
        const wageLines: JournalEntryInput["lines"][number][] = [];
        for (const [popBlockId, amount] of [...groupGross.entries()].sort(
          (left, right) => left[0] - right[0],
        )) {
          wageLines.push({ accountId: index.get("popBlock", popBlockId, "household-cash").id, side: "debit", amountRUSD: amount });
          wageLines.push({ accountId: index.get("popBlock", popBlockId, "wage-income").id, side: "credit", amountRUSD: amount });
        }
        wageLines.push({ accountId: payer.counter.id, side: "debit", amountRUSD: gross });
        wageLines.push({ accountId: payer.cash.id, side: "credit", amountRUSD: gross });
        entries.push({
          transactionKind: expansion ? "expansion-wage" : "construction-wage",
          lines: wageLines,
          sourceEntityId: payer.entityId,
          targetEntityId: null,
        });
        const dailyAllowance = country.fiscal.incomeTaxAllowanceRUSDPerYear / yearDays;
        const taxLines: JournalEntryInput["lines"][number][] = [];
        let taxTotal = 0;
        for (const [popBlockId, amount] of [...groupGross.entries()].sort(
          (left, right) => left[0] - right[0],
        )) {
          const marketWage = settledWages?.wagesReceivedRUSD(popBlockId) ?? 0;
          const remainingAllowance = Math.max(0, dailyAllowance - marketWage);
          const taxable = Math.max(0, amount - remainingAllowance);
          const tax = country.fiscal.incomeTaxRate * taxable;
          if (!(tax > toleranceMoney(tax))) continue;
          taxLines.push({ accountId: index.get("popBlock", popBlockId, "income-tax-expense").id, side: "debit", amountRUSD: tax });
          taxLines.push({ accountId: index.get("popBlock", popBlockId, "household-cash").id, side: "credit", amountRUSD: tax });
          taxTotal += tax;
        }
        if (taxTotal > 0) {
          taxLines.push({ accountId: treasury.id, side: "debit", amountRUSD: taxTotal });
          taxLines.push({ accountId: index.get("country", country.id, "income-tax-revenue").id, side: "credit", amountRUSD: taxTotal });
          entries.push({
            transactionKind: "income-tax",
            lines: taxLines,
            sourceEntityId: country.id,
            targetEntityId: null,
          });
        }
        payer.batch.delta -= gross;
        if (taxTotal > 0) treasuryBatch.delta += taxTotal;
        progressedToday = true;
        if (expansion) {
          expansionSpent += gross;
          investedByBlock.set(payer.entityId, (investedByBlock.get(payer.entityId) ?? 0) + gross);
        } else {
          totalSpent += gross;
          accumulateBudgetMemo(stagedFinance, country.id, { constructionSpentRUSD: gross });
        }
      }
      project.spentRUSD += gross;
      if (project.spentRUSD >= project.totalCostRUSD - toleranceMoney(project.spentRUSD)) {
        project.spentRUSD = project.totalCostRUSD;
        completions.push(project);
      } else if (hired === 0) {
        blockedToday =
          Number.isFinite(minimumWage) && !canDebit(payer.batch, minimumWage) ? "funds" : "labor";
      }
    }
    if (progressedToday) project.lastProgressDay = dayIndex;
    if (blockedToday === null || hired > 0) {
      project.status = "active";
      project.lastWorkers = hired;
      project.blockedReason = null;
      if (project.startedDay === null) project.startedDay = dayIndex;
    } else {
      project.status = "waiting";
      project.lastWorkers = 0;
      project.blockedReason = blockedToday;
    }
    // S1 F4 (Q110): an expansion that has made no progress for the abandonment period ends;
    // what it spent stays spent (no write-off: its owner's equity fell as it paid).
    if (
      expansion &&
      !progressedToday &&
      dayIndex - (project.lastProgressDay ?? project.authorizedDay) >= EXPANSION_ABANDON_DAYS
    ) {
      project.status = "cancelled";
      project.cancelledDay = dayIndex;
      project.blockedReason = null;
      project.lastWorkers = 0;
    }
    results.set(project.id, projectResult(project, hired));
  }

  const wagePostings = postJournalBatch(stagedFinance, dayIndex, entries);

  const completionEntries: JournalEntryInput[] = [];
  const completionCash = new Map<Id, number>();
  for (const project of completions) {
    if (constructionProjectIsTerminal(project.status)) continue;
    if (project.spentRUSD < project.totalCostRUSD - toleranceMoney(project.spentRUSD)) {
      continue;
    }
    if (!constructionMaterialsReady(project)) continue;
    if (project.kind === "expansion") {
      // S1 F4: the building gains one level; its new jobs are vacancies at the next employment
      // refresh; its run of profitable months ends (at most one level a year).
      const building = lookups.buildingById.get(project.buildingId ?? -1);
      if (building === undefined) throw new RangeError(`expansion ${String(project.id)} building is missing`);
      building.level += 1;
      staged.employmentDirty = true;
      stagedConstruction.profitRuns = stagedConstruction.profitRuns.filter((run) => run.buildingId !== building.id);
      project.status = "completed";
      project.completedDay = dayIndex;
      project.blockedReason = null;
      results.set(project.id, { ...projectResult(project, project.lastWorkers), progress: 1, materialsProgress: 1 });
      continue;
    }
    const country = staged.countries.find((entry) => entry.id === project.countryId);
    if (country === undefined) throw new RangeError("missing completion country");
    const definition = lookups.definitionById.get(project.definitionId);
    // P5b: an extraction building works the province's richest discovered deposit of
    // its kind at completion; without one it cannot be completed.
    let depositId: Id | null = null;
    if (definition?.extracts !== undefined) {
      depositId = depositForNewBuilding(staged, definition.extracts, project.provinceId);
      if (depositId === null) continue;
    }
    const created = createCompletedBuilding(
      staged,
      project.definitionId,
      project.provinceId,
      project.countryId,
      dayIndex,
      depositId,
    );
    const treasury = index.get("country", country.id, "treasury-cash");
    const wip = index.get("country", country.id, "construction-in-progress");
    const publicCapital = index.get("country", country.id, "public-capital");
    let capitalized = project.spentRUSD + project.materialsSpentRUSD;
    // D-127: the work-in-progress balance and the project's running totals add the
    // same amounts in a different order. When no other project of the country carries
    // work in progress, the account balance is this project's alone, so it is
    // capitalized exactly (after checking it agrees within the money tolerance) and no
    // floating residue is left behind.
    const othersInProgress = staged.construction.projects.some(
      (other) =>
        other.id !== project.id &&
        other.kind === "public" &&
        other.countryId === project.countryId &&
        !constructionProjectIsTerminal(other.status) &&
        other.spentRUSD + other.materialsSpentRUSD > 0,
    );
    if (
      !othersInProgress &&
      wip.balanceRUSD > 0 &&
      Math.abs(wip.balanceRUSD - capitalized) <= toleranceMoney(wip.balanceRUSD, capitalized)
    ) {
      capitalized = wip.balanceRUSD;
    }
    if (capitalized > 0) {
      completionEntries.push({
        transactionKind: "construction-capitalization",
        lines: [
          {
            accountId: wip.id,
            side: "credit" as const,
            amountRUSD: capitalized,
          },
          {
            accountId: publicCapital.id,
            side: "debit" as const,
            amountRUSD: capitalized,
          },
        ],
        sourceEntityId: country.id,
        targetEntityId: created.building.id,
      });
    }
    if (!completionCash.has(country.id)) {
      completionCash.set(country.id, Math.max(0, treasury.balanceRUSD));
    }
    const available = completionCash.get(country.id) ?? 0;
    const paid = Math.min(project.workingCapitalRUSD, available);
    if (paid > 0) {
      completionEntries.push({
        transactionKind: "construction-working-capital",
        lines: [
          {
            accountId: treasury.id,
            side: "credit" as const,
            amountRUSD: paid,
          },
          {
            accountId: created.operatingCashAccountId,
            side: "debit" as const,
            amountRUSD: paid,
          },
          {
            accountId: index.get("country", country.id, "owner-equity").id,
            side: "debit" as const,
            amountRUSD: paid,
          },
          {
            accountId: created.equityAccountId,
            side: "credit" as const,
            amountRUSD: paid,
          },
        ],
        sourceEntityId: country.id,
        targetEntityId: created.building.id,
      });
      completionCash.set(country.id, available - paid);
    }
    project.workingCapitalPaidRUSD = paid;
    project.status = "completed";
    project.completedDay = dayIndex;
    project.buildingId = created.building.id;
    project.blockedReason = null;
    results.set(project.id, {
      projectId: project.id,
      countryId: project.countryId,
      status: project.status,
      workersHired: project.lastWorkers,
      spentRUSD: project.spentRUSD,
      materialsSpentRUSD: project.materialsSpentRUSD,
      totalCostRUSD: project.totalCostRUSD,
      progress: 1,
      materialsProgress: 1,
      blockedReason: null,
      buildingId: project.buildingId,
    });
  }
  const completionPostings = postJournalBatch(stagedFinance, dayIndex, completionEntries);

  compactConstructionProjects(stagedConstruction);
  // D-137 (as the business-tax phase): inside the integrated day the whole-finance checks are
  // the day's own validation; direct callers keep them. The batch validated every posting.
  if (options.validateWorld !== false) {
    assertValidFinanceState(stagedFinance);
    assertAccountingIdentity(stagedFinance);
  }
  const closingCash = designatedCashTotal(stagedFinance);
  if (Math.abs(openingCash - closingCash) > toleranceMoney(openingCash, closingCash)) {
    throw new RangeError("construction phase did not conserve aggregate designated cash");
  }
  if (options.validateWorld !== false) {
    assertValidWorldForTick(staged);
  }

  world.finance = staged.finance;
  world.construction = staged.construction;
  world.buildings = staged.buildings;
  world.provinceEconomies = staged.provinceEconomies;
  world.markets = staged.markets;
  world.employmentDirty = staged.employmentDirty;
  const postingIds = [...wagePostings, ...completionPostings].map((posting) => posting.id);
  return {
    ran: true,
    dayIndex,
    projects: [...results.values()].sort((left, right) => left.projectId - right.projectId),
    completedProjectIds: completions
      .filter((project) => project.status === "completed")
      .map((project) => project.id)
      .sort((left, right) => left - right),
    spentRUSD: totalSpent,
    materialsSpentRUSD: totalMaterialsSpent,
    expansionSpentRUSD: expansionSpent,
    investedByBlock,
    postingIds,
    materialsTaken,
  };
}

/** One project's result row for the day. */
function projectResult(project: ConstructionProject, workersHired: number): ConstructionProjectResult {
  return {
    projectId: project.id,
    countryId: project.countryId,
    status: project.status,
    workersHired,
    spentRUSD: project.spentRUSD,
    materialsSpentRUSD: project.materialsSpentRUSD,
    totalCostRUSD: project.totalCostRUSD,
    progress: project.totalCostRUSD > 0 ? project.spentRUSD / project.totalCostRUSD : 1,
    materialsProgress: constructionMaterialsProgress(project),
    blockedReason: project.blockedReason,
    buildingId: project.buildingId,
  };
}

/** Input for starting a public-construction project. */
export interface ConstructionStartInput {
  readonly countryId: Id;
  readonly provinceId: Id;
  readonly definitionId: Id;
}

/** Structural definition checks shared by validation and application. */
function assertBuildableDefinition(
  definition: EconomyDefinitions["buildings"][number] | undefined,
  definitionId: Id,
): asserts definition is EconomyDefinitions["buildings"][number] {
  if (definition === undefined) {
    throw new RangeError(`unknown construction definition ${String(definitionId)}`);
  }
  if (!definition.ownershipAllowed.includes("state")) {
    throw new RangeError(
      `definition ${String(definitionId)} does not permit state ownership in E3`,
    );
  }
  if (definition.outputs.length === 0) {
    throw new RangeError(`definition ${String(definitionId)} has no productive output`);
  }
  if (!(definition.constructionCostRUSD > 0)) {
    throw new RangeError(`definition ${String(definitionId)} has no construction cost`);
  }
  if (!Number.isInteger(definition.constructionWorkers) || definition.constructionWorkers < 1) {
    throw new RangeError(`definition ${String(definitionId)} has no construction crew`);
  }
  if (definition.resourceRequirements.length > 0) {
    throw new RangeError(
      `definition ${String(definitionId)} requires resource inputs that E3 does not model`,
    );
  }
}

/** P5b (C-12): a hydro definition's output per level-one day at reference throughput. */
function hydroReferenceOutputPerDay(definition: BuildingDef, level = 1, condition = 1): number {
  return (
    definition.referenceThroughputPerDayAtLevelOne *
    level *
    condition *
    (definition.outputs[0]?.quantityPerThroughputUnit ?? 0)
  );
}

/**
 * P5b (C-12): a province's daily hydro capacity less the reference output of the hydro
 * stations in it and of the hydro projects under way there (output units per day). May be
 * negative where stations work at better techniques than the reference.
 */
export function hydroRoomPerDay(world: World, definitions: EconomyDefinitions, provinceId: Id): number {
  const province = world.provinceEconomies.find((entry) => entry.id === provinceId);
  if (province === undefined) throw new RangeError(`unknown province ${String(provinceId)}`);
  let room = hydroCapacityPerDay(province);
  for (const building of world.buildings) {
    if (building.provinceId !== provinceId) continue;
    const definition = definitions.buildings.find((entry) => entry.id === building.definitionId);
    if (definition?.usesHydroPotential !== true) continue;
    room -= hydroReferenceOutputPerDay(definition, building.level, building.condition);
  }
  for (const project of world.construction.projects) {
    if (project.provinceId !== provinceId || constructionProjectIsTerminal(project.status)) continue;
    const definition = definitions.buildings.find((entry) => entry.id === project.definitionId);
    if (definition?.usesHydroPotential !== true) continue;
    room -= hydroReferenceOutputPerDay(definition);
  }
  return room;
}

/** Validate a project start without mutating. */
export function validateConstructionStart(
  world: World,
  definitions: EconomyDefinitions,
  input: ConstructionStartInput,
): void {
  const country = world.countries.find((entry) => entry.id === input.countryId);
  if (country === undefined) throw new RangeError(`unknown country ${String(input.countryId)}`);
  const definition = definitions.buildings.find((entry) => entry.id === input.definitionId);
  assertBuildableDefinition(definition, input.definitionId);
  if (
    definition.requiredTechnologyId !== null &&
    !hasResearchedTechnology(country, definition.requiredTechnologyId)
  ) {
    throw new RangeError(
      `definition ${String(definition.id)} requires un-researched technology ${String(definition.requiredTechnologyId)}`,
    );
  }
  const province = world.provinceEconomies.find((entry) => entry.id === input.provinceId);
  if (province === undefined) throw new RangeError(`unknown province ${String(input.provinceId)}`);
  if (provinceOwner(world, province.id) !== country.id) {
    throw new RangeError(`province ${String(province.id)} is not owned by country ${String(country.id)}`);
  }
  if (world.markets.length > 0 && province.marketId === null) {
    throw new RangeError(`province ${String(province.id)} has no market`);
  }
  // P5 (D-143 §1): a farm needs land of its kind in the province.
  if (definition.landUse !== undefined && !(provinceLandHa(province, definition.landUse) > 0)) {
    throw new RangeError(`province ${String(province.id)} has no ${definition.landUse} for this building`);
  }
  // P5b (plan §4.2): an extraction building needs a discovered deposit of its kind.
  if (definition.extracts !== undefined && depositForNewBuilding(world, definition.extracts, province.id) === null) {
    throw new RangeError(`province ${String(province.id)} has no discovered ${definition.extracts} deposit for this building`);
  }
  // P5b (C-8): crop bands — the province must lie within the building's latitude limit.
  if (
    definition.maxAbsLatitudeDeg !== undefined &&
    province.absLatitudeDeg !== null &&
    province.absLatitudeDeg > definition.maxAbsLatitudeDeg
  ) {
    throw new RangeError(`province ${String(province.id)} lies outside this building's latitude band`);
  }
  // P5b (C-12): a hydro station needs room under its province's river flow for one more
  // level-one station at reference output, after the stations already there.
  if (definition.usesHydroPotential === true) {
    const room = hydroRoomPerDay(world, definitions, province.id);
    if (!(room >= hydroReferenceOutputPerDay(definition))) {
      throw new RangeError(`province ${String(province.id)} has no hydro potential left for this building`);
    }
  }
  if (!world.profitDistribution.enabled) {
    throw new RangeError(
      "public construction requires the state-enterprise profit-distribution policy",
    );
  }
  const active = world.construction.projects.filter(
    (project) => project.kind === "public" && !constructionProjectIsTerminal(project.status),
  ).length;
  if (active >= MAX_ACTIVE_CONSTRUCTION_PROJECTS) {
    throw new RangeError(
      `active construction projects would exceed ${String(MAX_ACTIVE_CONSTRUCTION_PROJECTS)}`,
    );
  }
  const index = buildFinanceIndex(world.finance);
  const treasury = index.get("country", country.id, "treasury-cash");
  const required =
    definition.constructionCostRUSD * constructionLabourCostRatio(world, definitions, province.id) +
    constructionWorkingCapital(definition, definitions.goods);
  if (treasury.balanceRUSD + toleranceMoney(treasury.balanceRUSD, required) < required) {
    throw new RangeError(
      `treasury cash ${String(treasury.balanceRUSD)} does not cover the project cost and working capital ${String(required)}`,
    );
  }
  if (world.construction.nextProjectId < 1 || !Number.isSafeInteger(world.construction.nextProjectId)) {
    throw new RangeError("world.construction.nextProjectId is invalid");
  }
}

/** Start one public-construction project atomically. */
export function startConstruction(
  world: World,
  definitions: EconomyDefinitions,
  input: ConstructionStartInput,
): ConstructionProject {
  validateConstructionStart(world, definitions, input);
  const definition = definitions.buildings.find((entry) => entry.id === input.definitionId);
  if (definition === undefined) throw new RangeError("missing buildable definition");
  const project: ConstructionProject = {
    id: world.construction.nextProjectId,
    kind: "public",
    countryId: input.countryId,
    provinceId: input.provinceId,
    definitionId: input.definitionId,
    status: "authorized",
    authorizedDay: world.dayIndex,
    startedDay: null,
    completedDay: null,
    cancelledDay: null,
    // S1 §41 D3d: the labour at the province's own construction wage.
    totalCostRUSD: definition.constructionCostRUSD * constructionLabourCostRatio(world, definitions, input.provinceId),
    workingCapitalRUSD: constructionWorkingCapital(definition, definitions.goods),
    workingCapitalPaidRUSD: 0,
    spentRUSD: 0,
    materialsSpentRUSD: 0,
    materials: definition.constructionMaterials
      .map((material) => ({
        goodId: material.goodId,
        requiredQuantity: material.quantity,
        deliveredQuantity: 0,
      }))
      .sort((left, right) => left.goodId - right.goodId),
    lastWorkers: 0,
    blockedReason: null,
    buildingId: null,
    lastProgressDay: null,
  };
  const construction: ConstructionState = {
    ...cloneConstructionState(world.construction),
    nextProjectId: world.construction.nextProjectId + 1,
  };
  construction.projects.push(project);
  construction.projects.sort((left, right) => left.id - right.id);
  const candidate: World = { ...world, construction };
  assertValidWorld(candidate);
  world.construction = construction;
  return project;
}

/** Input for cancelling/pausing a project. */
export interface ConstructionProjectInput {
  readonly countryId: Id;
  readonly projectId: Id;
}

function findProject(world: World, countryId: Id, projectId: Id): ConstructionProject {
  const project = world.construction.projects.find((entry) => entry.id === projectId);
  if (project === undefined) throw new RangeError(`unknown construction project ${String(projectId)}`);
  if (project.countryId !== countryId) {
    throw new RangeError(
      `construction project ${String(projectId)} does not belong to country ${String(countryId)}`,
    );
  }
  return project;
}

/**
 * Validate a cancellation without mutating. S1 F4: an owner's expansion is not the state's to
 * cancel; only a province transfer ends one (`allowExpansion`).
 */
export function validateConstructionCancel(
  world: World,
  input: ConstructionProjectInput,
  options: { readonly allowExpansion?: boolean } = {},
): void {
  const project = findProject(world, input.countryId, input.projectId);
  if (constructionProjectIsTerminal(project.status)) {
    throw new RangeError(`construction project ${String(project.id)} is already terminal`);
  }
  if (project.kind === "expansion" && options.allowExpansion !== true) {
    throw new RangeError(`construction project ${String(project.id)} is an owner's expansion, not the state's`);
  }
}

/** Cancel one project, writing spent work-in-progress off atomically. */
export function cancelConstruction(
  world: World,
  input: ConstructionProjectInput,
  dayIndex: DayIndex,
  options: { readonly allowExpansion?: boolean } = {},
): { project: ConstructionProject; postingIds: readonly number[] } {
  validateConstructionCancel(world, input, options);
  assertValidDayIndex(dayIndex);
  if (world.dayIndex !== dayIndex) {
    throw new RangeError("construction cancellation day must match the world day");
  }
  const project = findProject(world, input.countryId, input.projectId);
  const stagedFinance = cloneFinanceState(world.finance);
  const index = buildFinanceIndex(stagedFinance);
  let postings: { id: number }[] = [];
  // S1 F4: an expansion has no work in progress to write off (its owner's equity fell as it paid).
  const writtenOff = project.kind === "expansion" ? 0 : project.spentRUSD + project.materialsSpentRUSD;
  if (writtenOff > toleranceMoney(writtenOff)) {
    const wip = index.get("country", project.countryId, "construction-in-progress");
    const equity = index.get("country", project.countryId, "owner-equity");
    postings = postJournalBatch(stagedFinance, dayIndex, [
      {
        transactionKind: "construction-writeoff",
        lines: [
          { accountId: wip.id, side: "credit", amountRUSD: writtenOff },
          { accountId: equity.id, side: "debit", amountRUSD: writtenOff },
        ],
        sourceEntityId: project.countryId,
        targetEntityId: null,
      },
    ]);
    accumulateBudgetMemo(stagedFinance, project.countryId, {
      constructionWrittenOffRUSD: writtenOff,
    });
  }
  const construction: ConstructionState = cloneConstructionState(world.construction);
  const target = construction.projects.find((entry) => entry.id === project.id);
  if (target === undefined) throw new RangeError("construction project disappeared");
  target.status = "cancelled";
  target.cancelledDay = dayIndex;
  target.blockedReason = null;
  target.lastWorkers = 0;
  compactConstructionProjects(construction);
  const candidate: World = { ...world, finance: stagedFinance, construction };
  assertValidFinanceState(stagedFinance);
  assertAccountingIdentity(stagedFinance);
  assertValidWorld(candidate);
  world.finance = stagedFinance;
  world.construction = construction;
  return { project: { ...target }, postingIds: postings.map((posting) => posting.id) };
}

/** Validate a pause/resume request without mutating. */
export function validateConstructionPause(
  world: World,
  input: ConstructionProjectInput,
  paused: boolean,
): void {
  if (typeof paused !== "boolean") throw new TypeError("construction paused flag must be boolean");
  const project = findProject(world, input.countryId, input.projectId);
  if (project.kind === "expansion") {
    throw new RangeError(`construction project ${String(project.id)} is an owner's expansion, not the state's`);
  }
  if (constructionProjectIsTerminal(project.status)) {
    throw new RangeError(`construction project ${String(project.id)} is already terminal`);
  }
  if (paused && project.status === "paused") return;
  if (!paused && project.status !== "paused") {
    throw new RangeError(`construction project ${String(project.id)} is not paused`);
  }
}

/** Pause or resume one project atomically. */
export function setConstructionPaused(
  world: World,
  input: ConstructionProjectInput,
  paused: boolean,
): ConstructionProject {
  validateConstructionPause(world, input, paused);
  const construction = cloneConstructionState(world.construction);
  const project = construction.projects.find((entry) => entry.id === input.projectId);
  if (project === undefined) throw new RangeError("construction project disappeared");
  if (paused) {
    project.status = "paused";
    project.blockedReason = null;
    project.lastWorkers = 0;
  } else {
    project.status = project.startedDay === null ? "authorized" : "active";
    project.blockedReason = null;
  }
  const candidate: World = { ...world, construction };
  assertValidWorld(candidate);
  world.construction = construction;
  return { ...project };
}

