/**
 * E3 construction model helpers and construction-state validation.
 *
 * This module is deliberately free of finance/validation imports so both the
 * construction phase and the world validator can use it without a cycle. It
 * defines the pure project projections (progress, remaining cost, planned jobs,
 * working-capital target, idle construction labor) and validates the persisted
 * project queue's structure, ownership references, caps, and status semantics.
 */

import { assertValidDayIndex } from "../calendar.js";
import { MONEY_TOLERANCE_RUSD } from "../population/constants.js";
import type { Day, Id } from "../types.js";
import type { World } from "../world.js";
import {
  MAX_ACTIVE_CONSTRUCTION_PROJECTS,
  MAX_CONSTRUCTION_HISTORY_AGGREGATES,
  MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS,
  CONSTRUCTION_WORKING_CAPITAL_DAYS,
} from "./constants.js";
import { buildLabourWageTable, labourEligibleWorkforce, labourMarketEnabled, type LabourWageTable } from "./labourMarket.js";
import type { BlockTotals } from "../population/blockTotals.js";
import type {
  BuildingDef,
  ConstructionProject,
  ConstructionProjectStatus,
  ConstructionState,
  EconomyDefinitions,
  ProfessionDef,
} from "./types.js";
import { buildProvinceOwnerMap, countryProvinceIds } from "./country.js";

/** True for statuses that no longer consume the active-project cap. */
export function constructionProjectIsTerminal(status: ConstructionProjectStatus): boolean {
  return status === "completed" || status === "cancelled";
}

/** True for statuses that may progress on a construction day. */
export function constructionProjectIsLive(status: ConstructionProjectStatus): boolean {
  return status === "authorized" || status === "active" || status === "waiting";
}

/** Completed fraction in 0..1, derived from capitalized labor actually spent. */
export function constructionProjectProgress(project: ConstructionProject): number {
  if (!(project.totalCostRUSD > 0)) return 1;
  const progress = project.spentRUSD / project.totalCostRUSD;
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return progress;
}

/** Delivered fraction of all required materials in 0..1. */
export function constructionMaterialsProgress(project: ConstructionProject): number {
  let required = 0;
  let delivered = 0;
  for (const material of project.materials) {
    required += material.requiredQuantity;
    delivered += Math.min(material.requiredQuantity, material.deliveredQuantity);
  }
  if (required <= 0) return 1;
  return Math.min(1, Math.max(0, delivered / required));
}

/**
 * S1 F4 (Q115): the delivered share of the project's scarcest material in 0..1 (1 with no
 * materials). A crew cannot build past the material it has least of, so this bounds an
 * expansion's labour progress (see `runConstructionPhase`).
 */
export function constructionScarcestMaterialShare(project: ConstructionProject): number {
  let share = 1;
  for (const material of project.materials) {
    if (!(material.requiredQuantity > 0)) continue;
    share = Math.min(share, material.deliveredQuantity / material.requiredQuantity);
  }
  return Math.min(1, Math.max(0, share));
}

/** True when every authored material requirement has been delivered. */
export function constructionMaterialsReady(project: ConstructionProject): boolean {
  return project.materials.every(
    (material) =>
      material.deliveredQuantity >=
      material.requiredQuantity - toleranceMoney(material.requiredQuantity),
  );
}

/** Remaining physical quantity for one project material. */
export function constructionMaterialRemaining(
  material: ConstructionProject["materials"][number],
): number {
  return Math.max(0, material.requiredQuantity - material.deliveredQuantity);
}

/** Remaining authorized construction cost, never negative. */
export function constructionProjectRemaining(project: ConstructionProject): number {
  return Math.max(0, project.totalCostRUSD - project.spentRUSD);
}

/** Total planned jobs at level 1, condition 1 (a data-derived crew/size proxy). */
export function constructionPlannedJobs(definition: BuildingDef): number {
  let jobs = 0;
  for (const job of definition.jobs) {
    jobs += job.workersPerThroughputUnit * definition.referenceThroughputPerDayAtLevelOne;
  }
  return jobs;
}

/**
 * S1 F1: a definition's daily upkeep per level at reference prices: its maintenance goods
 * and services (`maintenanceInputs`) valued at each good's `basePrice1900RUSD`. RUSD per
 * level per day; 0 for a definition with no maintenance.
 */
export function dailyMaintenanceRUSDAtLevelOne(
  definition: BuildingDef,
  goods: readonly { readonly id: number; readonly basePrice1900RUSD: number }[],
): number {
  let total = 0;
  for (const item of definition.maintenanceInputs ?? []) {
    const good = goods.find((entry) => entry.id === item.goodId);
    total += item.quantityPerLevelPerDay * (good?.basePrice1900RUSD ?? 0);
  }
  return total;
}

/** Documented completion working-capital target: 30 days of daily upkeep (maintenance at reference prices). */
export function constructionWorkingCapital(
  definition: BuildingDef,
  goods: readonly { readonly id: number; readonly basePrice1900RUSD: number }[],
): number {
  return dailyMaintenanceRUSDAtLevelOne(definition, goods) * CONSTRUCTION_WORKING_CAPITAL_DAYS;
}

/**
 * S1 §41 D3d: the profession whose wage indexes the cost of construction labour. A definition's
 * `constructionCostRUSD` is one year of its wage bill at the 1900 United States reference wages
 * (generator, D-135 A3); construction work is laborers' work.
 */
export const CONSTRUCTION_WAGE_PROFESSION_KEY = "laborers";

/**
 * S1 §41 D3d: the local cost of construction labour in a province ÷ its 1900 reference cost,
 * dimensionless: the laborers' covered wage there (the labour market's wage paid, with the
 * minimum wage at its compliance) ÷ their 1900 reference wage. A project's labour costs
 * `constructionCostRUSD` × this ratio, so building in a province where labour is cheap costs what
 * its own labour charges (the median province's ratio on 1 January 1900 is about 0.05). 1 without
 * a labour market or the reference profession.
 */
export function constructionLabourCostRatio(
  world: World,
  definitions: EconomyDefinitions,
  provinceId: Id,
  wages?: LabourWageTable,
): number {
  if (!labourMarketEnabled(world)) return 1;
  const profession = definitions.professions.find((entry) => entry.key === CONSTRUCTION_WAGE_PROFESSION_KEY);
  if (profession === undefined || !(profession.baseWage1900RUSDPerYear > 0)) return 1;
  const table = wages ?? buildLabourWageTable(world, definitions);
  const ratio = table.paid(provinceId, profession.id, true) / profession.baseWage1900RUSDPerYear;
  if (!Number.isFinite(ratio) || !(ratio > 0)) {
    throw new RangeError(`province ${String(provinceId)} has an invalid construction labour cost ratio`);
  }
  return ratio;
}

/**
 * S1 §41 D3d: each province's construction wages by profession, RUSD a year: under the labour
 * market, the covered wage paid there; otherwise the province's own wage table (P2b, D-135).
 */
export function constructionWagesByProvince(
  world: World,
  definitions: EconomyDefinitions,
): Map<Id, readonly number[]> {
  const result = new Map<Id, readonly number[]>();
  if (!labourMarketEnabled(world)) {
    for (const province of world.provinceEconomies) result.set(province.id, province.wageRUSDPerYearByProfession);
    return result;
  }
  const table = buildLabourWageTable(world, definitions);
  for (const province of world.provinceEconomies) {
    result.set(province.id, definitions.professions.map((profession) => table.paid(province.id, profession.id, true)));
  }
  return result;
}

/**
 * Daily base wage in RUSD for a profession and civil year. P2b: the worker's province
 * wage table applies when given (D-135); otherwise the profession's reference wage.
 */
export function constructionDailyWage(
  profession: ProfessionDef,
  yearDays: number,
  provinceWages?: readonly number[],
): number {
  const annual = provinceWages?.[profession.id] ?? profession.baseWage1900RUSDPerYear;
  return annual / yearDays;
}

/**
 * Eligible-but-unassigned workers of every block of the world (S1 F4: counted once for a
 * construction day, with the day's block totals when given; D-158).
 *
 * The construction queue may hire only workers who are not already assigned to
 * a production job or an institution post, so the same worker is never counted twice.
 * Returned counts are whole workers by block id.
 */
export function constructionIdleWorkersAll(
  world: World,
  definitions: EconomyDefinitions,
  totals?: BlockTotals,
): Map<Id, number> {
  const assigned = new Map<Id, number>();
  for (const assignment of world.employment) {
    assigned.set(
      assignment.popBlockId,
      (assigned.get(assignment.popBlockId) ?? 0) + assignment.workers,
    );
  }
  // P7 (D-154): institution staff are employed too; eligibility is the labour rule.
  for (const assignment of world.labourMarket.institutionEmployment) {
    assigned.set(assignment.popBlockId, (assigned.get(assignment.popBlockId) ?? 0) + assignment.workers);
  }
  const professionById = new Map(
    definitions.professions.map((profession) => [profession.id, profession]),
  );
  const idle = new Map<Id, number>();
  for (const block of world.popBlocks) {
    const profession = professionById.get(block.professionId);
    if (profession === undefined) continue;
    const eligible = labourEligibleWorkforce(block, profession, totals);
    const already = assigned.get(block.id) ?? 0;
    const available = Math.floor(eligible - already);
    idle.set(block.id, Math.max(0, available));
  }
  return idle;
}

/**
 * Eligible-but-unassigned workers for one country, by block, in ascending block id order
 * (`constructionIdleWorkersAll` restricted to the country's provinces).
 */
export function constructionIdleWorkersByBlock(
  world: World,
  definitions: EconomyDefinitions,
  countryId: Id,
): Map<Id, number> {
  const country = world.countries.find((candidate) => candidate.id === countryId);
  if (country === undefined) throw new RangeError(`unknown country ${String(countryId)}`);
  const provinceIds = new Set(countryProvinceIds(world, country.id));
  const all = constructionIdleWorkersAll(world, definitions);
  const idle = new Map<Id, number>();
  for (const block of [...world.popBlocks].sort((left, right) => left.id - right.id)) {
    if (!provinceIds.has(block.provinceId)) continue;
    const count = all.get(block.id);
    if (count !== undefined) idle.set(block.id, count);
  }
  return idle;
}

/** Total idle construction workers in a country. */
export function constructionIdleWorkers(
  world: World,
  definitions: EconomyDefinitions,
  countryId: Id,
): number {
  let total = 0;
  for (const count of constructionIdleWorkersByBlock(world, definitions, countryId).values()) {
    total += count;
  }
  return total;
}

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

function requireProjectState(project: ConstructionProject): void {
  const path = `world.construction.projects[${String(project.id)}]`;
  if (!Number.isInteger(project.id) || project.id < 1) {
    throw new RangeError(`${path}.id must be a positive integer`);
  }
  if (project.kind !== "public" && project.kind !== "expansion") {
    throw new RangeError(`${path}.kind is invalid`);
  }
  // S1 F4: an expansion names its building from the start, carries no working capital and is
  // never paused (it is not the state's).
  const expansion = project.kind === "expansion";
  if (expansion) {
    if (project.buildingId === null) throw new RangeError(`${path} expansion must name its building`);
    if (project.workingCapitalRUSD !== 0 || project.workingCapitalPaidRUSD !== 0) {
      throw new RangeError(`${path} expansion must carry no working capital`);
    }
    if (project.status === "paused") throw new RangeError(`${path} expansion cannot be paused`);
  }
  if (project.lastProgressDay !== null) {
    assertValidDayIndex(project.lastProgressDay);
    if (project.lastProgressDay < project.authorizedDay) {
      throw new RangeError(`${path}.lastProgressDay must not precede authorizedDay`);
    }
  }
  if (
    project.status !== "authorized" &&
    project.status !== "active" &&
    project.status !== "waiting" &&
    project.status !== "paused" &&
    project.status !== "completed" &&
    project.status !== "cancelled"
  ) {
    throw new RangeError(`${path}.status is invalid`);
  }
  assertValidDayIndex(project.authorizedDay);
  for (const [field, value] of [
    ["startedDay", project.startedDay],
    ["completedDay", project.completedDay],
    ["cancelledDay", project.cancelledDay],
  ] as const) {
    if (value !== null) {
      assertValidDayIndex(value);
      if (value < project.authorizedDay) {
        throw new RangeError(`${path}.${field} must not precede authorizedDay`);
      }
    }
  }
  if (!Number.isFinite(project.totalCostRUSD) || !(project.totalCostRUSD > 0)) {
    throw new RangeError(`${path}.totalCostRUSD must be positive and finite`);
  }
  for (const [field, value] of [
    ["workingCapitalRUSD", project.workingCapitalRUSD],
    ["workingCapitalPaidRUSD", project.workingCapitalPaidRUSD],
    ["spentRUSD", project.spentRUSD],
    ["materialsSpentRUSD", project.materialsSpentRUSD],
  ] as const) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${path}.${field} must be finite and non-negative`);
    }
  }
  if (!Array.isArray(project.materials)) {
    throw new RangeError(`${path}.materials must be an array`);
  }
  const materialGoods = new Set<Id>();
  for (let index = 0; index < project.materials.length; index += 1) {
    const material = project.materials[index];
    const materialPath = `${path}.materials[${String(index)}]`;
    if (material === undefined) throw new RangeError(`${materialPath} is missing`);
    if (!Number.isInteger(material.goodId) || material.goodId < 0) {
      throw new RangeError(`${materialPath}.goodId must be a non-negative integer`);
    }
    if (materialGoods.has(material.goodId)) {
      throw new RangeError(`${path}.materials contains duplicate good ${String(material.goodId)}`);
    }
    materialGoods.add(material.goodId);
    if (!Number.isFinite(material.requiredQuantity) || !(material.requiredQuantity > 0)) {
      throw new RangeError(`${materialPath}.requiredQuantity must be positive and finite`);
    }
    if (
      !Number.isFinite(material.deliveredQuantity) ||
      material.deliveredQuantity < 0 ||
      material.deliveredQuantity >
        material.requiredQuantity + toleranceMoney(material.requiredQuantity)
    ) {
      throw new RangeError(`${materialPath}.deliveredQuantity is outside its requirement`);
    }
  }
  if (
    project.spentRUSD >
    project.totalCostRUSD + toleranceMoney(project.spentRUSD, project.totalCostRUSD)
  ) {
    throw new RangeError(`${path}.spentRUSD must not exceed totalCostRUSD`);
  }
  if (
    project.workingCapitalPaidRUSD >
    project.workingCapitalRUSD +
      toleranceMoney(project.workingCapitalPaidRUSD, project.workingCapitalRUSD)
  ) {
    throw new RangeError(`${path}.workingCapitalPaidRUSD must not exceed its target`);
  }
  if (!Number.isInteger(project.lastWorkers) || project.lastWorkers < 0) {
    throw new RangeError(`${path}.lastWorkers must be a non-negative integer`);
  }
  if (
    project.blockedReason !== null &&
    project.blockedReason !== "labor" &&
    project.blockedReason !== "funds" &&
    project.blockedReason !== "materials"
  ) {
    throw new RangeError(`${path}.blockedReason is invalid`);
  }
  if (project.buildingId !== null) {
    if (!Number.isInteger(project.buildingId) || project.buildingId < 0) {
      throw new RangeError(`${path}.buildingId must be a non-negative integer or null`);
    }
  }
  if (project.workingCapitalPaidRUSD > 0 && project.status !== "completed") {
    throw new RangeError(`${path}.workingCapitalPaidRUSD must be zero before completion`);
  }
  if (project.status === "active" && project.lastWorkers < 0) {
    throw new RangeError(`${path} active project must report a non-negative worker count`);
  }
  const nearComplete =
    Math.abs(project.spentRUSD - project.totalCostRUSD) <=
    toleranceMoney(project.spentRUSD, project.totalCostRUSD);
  if (project.status === "authorized") {
    if (project.spentRUSD !== 0 || project.startedDay !== null) {
      throw new RangeError(`${path} authorized project must not have started or spent`);
    }
    if (
      project.materialsSpentRUSD !== 0 ||
      project.materials.some((material) => material.deliveredQuantity !== 0)
    ) {
      throw new RangeError(`${path} authorized project must not have procured materials`);
    }
    if ((!expansion && project.buildingId !== null) || project.completedDay !== null) {
      throw new RangeError(`${path} authorized project must not be completed`);
    }
    if (project.cancelledDay !== null || project.blockedReason !== null) {
      throw new RangeError(`${path} authorized project has an invalid terminal/blocked state`);
    }
  } else if (project.status === "active") {
    if ((!expansion && project.buildingId !== null) || project.completedDay !== null) {
      throw new RangeError(`${path} active project must not have a building`);
    }
    if (project.cancelledDay !== null || project.blockedReason !== null) {
      throw new RangeError(`${path} active project has an invalid terminal/blocked state`);
    }
    if (!(project.spentRUSD > 0)) {
      throw new RangeError(`${path} active project must have spending`);
    }
  } else if (project.status === "waiting") {
    if ((!expansion && project.buildingId !== null) || project.completedDay !== null) {
      throw new RangeError(`${path} waiting project must not have a building`);
    }
    if (project.cancelledDay !== null || project.blockedReason === null) {
      throw new RangeError(`${path} waiting project must record a blocked reason`);
    }
    if (project.lastWorkers !== 0) {
      throw new RangeError(`${path} waiting project must not report workers`);
    }
  } else if (project.status === "paused") {
    if (project.buildingId !== null || project.completedDay !== null) {
      throw new RangeError(`${path} paused project must not have a building`);
    }
    if (project.cancelledDay !== null || project.blockedReason !== null) {
      throw new RangeError(`${path} paused project has an invalid blocked/terminal state`);
    }
    if (project.lastWorkers !== 0) {
      throw new RangeError(`${path} paused project must not report workers`);
    }
  } else if (project.status === "completed") {
    if (!nearComplete) {
      throw new RangeError(`${path} completed project must have spent its full cost`);
    }
    if (!constructionMaterialsReady(project)) {
      throw new RangeError(`${path} completed project must have delivered all materials`);
    }
    if (project.buildingId === null || project.completedDay === null) {
      throw new RangeError(`${path} completed project must record its building and day`);
    }
    if (project.cancelledDay !== null || project.blockedReason !== null) {
      throw new RangeError(`${path} completed project has an invalid terminal/blocked state`);
    }
  } else {
    if ((!expansion && project.buildingId !== null) || project.completedDay !== null) {
      throw new RangeError(`${path} cancelled project must not have a building`);
    }
    if (project.cancelledDay === null || project.blockedReason !== null) {
      throw new RangeError(`${path} cancelled project must record its cancellation day`);
    }
    if (project.workingCapitalPaidRUSD !== 0) {
      throw new RangeError(`${path} cancelled project must not have working capital`);
    }
  }
}

/** Validate the complete authoritative construction state. */
export function assertValidConstructionState(world: World): void {
  const construction = world.construction as ConstructionState | undefined;
  if (construction === undefined || construction === null) {
    throw new RangeError("world.construction is required");
  }
  if (!Array.isArray(construction.projects)) {
    throw new RangeError("world.construction.projects must be an array");
  }
  if (!Array.isArray(construction.history)) {
    throw new RangeError("world.construction.history must be an array");
  }
  const countryIds = new Set(world.countries.map((country) => country.id));
  const provinceOwners = buildProvinceOwnerMap(world);
  const buildingById = new Map(world.buildings.map((building) => [building.id, building]));
  const buildingIds = new Set(buildingById.keys());
  const provinceIds = new Set(world.provinceEconomies.map((province) => province.id));
  const projectIds = new Set<Id>();
  // S1 F4: at most one live expansion per building.
  const expandingBuildings = new Set<Id>();
  let active = 0;
  let terminated = 0;
  let previousId = 0;
  for (const project of construction.projects) {
    requireProjectState(project);
    if (projectIds.has(project.id)) {
      throw new RangeError(`duplicate construction project id ${String(project.id)}`);
    }
    if (project.id <= previousId) {
      throw new RangeError("world.construction.projects must be ordered by ascending id");
    }
    previousId = project.id;
    projectIds.add(project.id);
    if (!countryIds.has(project.countryId)) {
      throw new RangeError(
        `construction project ${String(project.id)} references unknown country ${String(project.countryId)}`,
      );
    }
    if (!provinceIds.has(project.provinceId)) {
      throw new RangeError(
        `construction project ${String(project.id)} references unknown province ${String(project.provinceId)}`,
      );
    }
    if (provinceOwners.get(project.provinceId) !== project.countryId) {
      throw new RangeError(
        `construction project ${String(project.id)} province must be owned by its country`,
      );
    }
    const live = !constructionProjectIsTerminal(project.status);
    if (!live) terminated += 1;
    else if (project.kind === "public") active += 1;
    if (project.kind === "expansion" && live) {
      if (expandingBuildings.has(project.buildingId ?? -1)) {
        throw new RangeError(`building ${String(project.buildingId)} has more than one live expansion`);
      }
      expandingBuildings.add(project.buildingId ?? -1);
    }
    if (project.buildingId !== null) {
      const building = buildingById.get(project.buildingId);
      if (building === undefined) {
        throw new RangeError(
          `construction project ${String(project.id)} references unknown building ${String(project.buildingId)}`,
        );
      }
      if (building.definitionId !== project.definitionId || building.provinceId !== project.provinceId) {
        throw new RangeError(
          `construction project ${String(project.id)} building does not match its definition/province`,
        );
      }
      if (project.kind === "public" && building.ownerKind !== "state") {
        throw new RangeError(
          `construction project ${String(project.id)} building must be state-owned`,
        );
      }
      if (project.kind === "expansion" && building.ownerKind !== "private") {
        throw new RangeError(
          `construction project ${String(project.id)} expansion must expand a private building`,
        );
      }
    }
    if (!world.profitDistribution.enabled) {
      throw new RangeError(
        "construction projects require the state-enterprise profit-distribution policy",
      );
    }
  }
  if (active > MAX_ACTIVE_CONSTRUCTION_PROJECTS) {
    throw new RangeError(
      `world.construction.projects has ${String(active)} active projects; maximum ${String(
        MAX_ACTIVE_CONSTRUCTION_PROJECTS,
      )}`,
    );
  }
  if (terminated > MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS) {
    throw new RangeError(
      `world.construction.projects retains ${String(terminated)} terminated projects; maximum ${String(
        MAX_RETAINED_TERMINATED_CONSTRUCTION_PROJECTS,
      )}`,
    );
  }
  if (!Number.isInteger(construction.nextProjectId) || construction.nextProjectId < 1) {
    throw new RangeError("world.construction.nextProjectId must be a positive integer");
  }
  if (construction.nextProjectId <= previousId) {
    throw new RangeError(
      "world.construction.nextProjectId must be greater than every retained project id",
    );
  }
  if (!Number.isInteger(construction.nextBuildingId) || construction.nextBuildingId < 1) {
    throw new RangeError("world.construction.nextBuildingId must be a positive integer");
  }
  for (const buildingId of buildingIds) {
    if (construction.nextBuildingId <= buildingId) {
      throw new RangeError(
        "world.construction.nextBuildingId must be greater than every building id",
      );
    }
  }
  if (construction.history.length > MAX_CONSTRUCTION_HISTORY_AGGREGATES) {
    throw new RangeError(
      `world.construction.history must contain at most ${String(
        MAX_CONSTRUCTION_HISTORY_AGGREGATES,
      )} entries`,
    );
  }
  assertValidProfitRuns(world, buildingById);
  const historyCountries = new Set<Id>();
  for (const aggregate of construction.history) {
    if (!countryIds.has(aggregate.countryId)) {
      throw new RangeError(
        `construction history references unknown country ${String(aggregate.countryId)}`,
      );
    }
    if (historyCountries.has(aggregate.countryId)) {
      throw new RangeError(
        `duplicate construction history aggregate for country ${String(aggregate.countryId)}`,
      );
    }
    historyCountries.add(aggregate.countryId);
    for (const [field, value] of [
      ["projectsCompleted", aggregate.projectsCompleted],
      ["projectsCancelled", aggregate.projectsCancelled],
      ["expansionsCompleted", aggregate.expansionsCompleted],
      ["expansionsAbandoned", aggregate.expansionsAbandoned],
    ] as const) {
      if (!Number.isInteger(value) || value < 0) {
        throw new RangeError(`construction history ${field} must be a non-negative integer`);
      }
    }
    for (const [field, value] of [
      ["totalSpentRUSD", aggregate.totalSpentRUSD],
      ["totalWrittenOffRUSD", aggregate.totalWrittenOffRUSD],
      ["expansionSpentRUSD", aggregate.expansionSpentRUSD],
    ] as const) {
      if (!Number.isFinite(value) || value < 0) {
        throw new RangeError(`construction history ${field} must be finite and non-negative`);
      }
    }
  }
}

/**
 * S1 F4: the private buildings' runs of profitable months: ascending unique ids of existing
 * private buildings, at least one month each, and a positive finite sum (every month in a run
 * has a positive net).
 */
function assertValidProfitRuns(world: World, buildingById: ReadonlyMap<Id, World["buildings"][number]>): void {
  const runs = (world.construction as ConstructionState).profitRuns as ConstructionState["profitRuns"] | undefined;
  if (!Array.isArray(runs)) throw new RangeError("world.construction.profitRuns must be an array");
  let previous = -1;
  for (let index = 0; index < runs.length; index += 1) {
    const run = runs[index];
    const path = `world.construction.profitRuns[${String(index)}]`;
    if (run === undefined) throw new RangeError(`${path} is missing`);
    if (!Number.isInteger(run.buildingId) || run.buildingId <= previous) {
      throw new RangeError(`${path}.buildingId must be an integer above the previous run's`);
    }
    previous = run.buildingId;
    const building = buildingById.get(run.buildingId);
    if (building === undefined) throw new RangeError(`${path} references unknown building ${String(run.buildingId)}`);
    if (building.ownerKind !== "private") throw new RangeError(`${path} building must be private`);
    if (!Number.isInteger(run.months) || run.months < 1) throw new RangeError(`${path}.months must be a positive integer`);
    if (!Number.isFinite(run.netSumRUSD) || !(run.netSumRUSD > 0)) {
      throw new RangeError(`${path}.netSumRUSD must be positive and finite`);
    }
  }
}

/** Type guard for a day on which a project may progress. */
export function constructionCanProgress(project: ConstructionProject, dayIndex: Day): boolean {
  if (project.authorizedDay >= dayIndex) return false;
  return constructionProjectIsLive(project.status);
}

/** A bounded description used by reports/tests; not persisted. */
export interface ConstructionProjectSummary {
  readonly projectId: Id;
  readonly status: ConstructionProjectStatus;
  readonly progress: number;
  readonly remainingRUSD: number;
}

/** Summarize one project for callers that do not need the full record. */
export function summarizeConstructionProject(project: ConstructionProject): ConstructionProjectSummary {
  return {
    projectId: project.id,
    status: project.status,
    progress: constructionProjectProgress(project),
    remainingRUSD: constructionProjectRemaining(project),
  };
}
