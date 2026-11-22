/**
 * S1 F6a (plan §31.4, Q118): the family works its own land.
 *
 * A land-using farm owned by a population block of a self-employed profession (peasants on
 * their family farms, owner-operating farmers) is worked by the block's work-sharers as well
 * as by the workers assigned to it. The work-sharers are the block's eligible workers who are
 * assigned to no building, institution or household; they already count as employed and share
 * the farm's residual (work-sharing, `measureLabourMarket` R2). Their labour now enters the P5
 * farm function: the farm's labour term is `(s + σ)^α` instead of `s^α`, where
 *   s = the farm's staffing (at most 1, `computeBuildingCapacity`);
 *   σ = the owner block's work-sharers ÷ the jobs of all the block's land-using farms
 *       (workers per job, dimensionless, ≥ 0);
 *   α = FARM_LABOUR_ELASTICITY.
 * The land is unchanged, so each added hand adds less than the one before (diminishing
 * returns). World creation divides each farm's technique by `((s₀ + σ₀) ÷ s₀)^α` as well as by
 * its land factor (`normaliseFarmTechniques`), so day 0 keeps the calibrated 1900 output and
 * the rule acts on changes: members who leave the land take their marginal product with them,
 * and a household that joins the block adds its own.
 *
 * Inputs: the employment lists, the blocks' cells, the finance account table (a farm's owner
 * block is the owner of its `household-cash` owner account). Cadence: with the capacity index,
 * daily; nothing is stored. A leaf module: it imports neither production nor the labour
 * market.
 */

import type { Id } from "../types.js";
import type { World } from "../world.js";
import { accountPosition, NO_ACCOUNT_OWNER, ownerKindCode, subtypeCode } from "./accountTable.js";
import { buildingJobs } from "./buildingJobs.js";
import { isSelfEmployedProfession, labourEligibleWorkforce } from "./labourEligibility.js";
import type { BuildingDef, ProfessionDef } from "./types.js";

/** Workers a building's jobs call for at its level and condition (the staffing denominator). */
export function buildingRequiredWorkers(definition: BuildingDef, building: World["buildings"][number]): number {
  let workers = 0;
  for (const job of buildingJobs(definition, building)) {
    workers += job.workersPerThroughputUnit * definition.referenceThroughputPerDayAtLevelOne * building.level * building.condition;
  }
  return workers;
}

/**
 * σ of every family farm whose owner block has work-sharers: building id → the block's
 * work-sharers per job of its land-using farms. Farms without sharers are absent (σ = 0).
 */
export function familyLabourShares(
  world: World,
  definitionById: ReadonlyMap<Id, BuildingDef>,
  professionById: ReadonlyMap<Id, ProfessionDef>,
): Map<Id, number> {
  const table = world.finance.accounts;
  const popBlockKind = ownerKindCode("popBlock");
  const householdCash = subtypeCode("household-cash");
  const blockById = new Map<Id, World["popBlocks"][number]>();
  for (const block of world.popBlocks) blockById.set(block.id, block);

  // Family farms by owner block (ascending building id within a block), and the blocks' jobs.
  const farmsOfBlock = new Map<Id, Id[]>();
  const jobsOfBlock = new Map<Id, number>();
  for (const building of world.buildings) {
    if (!building.operational || building.ownerKind !== "private") continue;
    const definition = definitionById.get(building.definitionId);
    if (definition === undefined || definition.landUse === undefined) continue;
    const position = accountPosition(table, building.ownerAccountId);
    if (position < 0 || table.ownerKind[position] !== popBlockKind || table.subtype[position] !== householdCash) continue;
    const ownerId = table.ownerId[position] ?? NO_ACCOUNT_OWNER;
    if (ownerId === NO_ACCOUNT_OWNER) continue;
    const owner = blockById.get(ownerId);
    const profession = owner === undefined ? undefined : professionById.get(owner.professionId);
    if (profession === undefined || !isSelfEmployedProfession(profession)) continue;
    const jobs = buildingRequiredWorkers(definition, building);
    if (!(jobs > 0)) continue;
    const list = farmsOfBlock.get(ownerId);
    if (list === undefined) farmsOfBlock.set(ownerId, [building.id]);
    else list.push(building.id);
    jobsOfBlock.set(ownerId, (jobsOfBlock.get(ownerId) ?? 0) + jobs);
  }
  const result = new Map<Id, number>();
  if (farmsOfBlock.size === 0) return result;

  // Workers of those blocks assigned anywhere.
  const assigned = new Map<Id, number>();
  const count = (list: readonly { readonly popBlockId: Id; readonly workers: number }[]): void => {
    for (const entry of list) {
      if (farmsOfBlock.has(entry.popBlockId)) assigned.set(entry.popBlockId, (assigned.get(entry.popBlockId) ?? 0) + entry.workers);
    }
  };
  count(world.employment);
  count(world.labourMarket.institutionEmployment);
  count(world.labourMarket.householdEmployment);

  for (const [blockId, farms] of farmsOfBlock) {
    const block = blockById.get(blockId);
    const profession = block === undefined ? undefined : professionById.get(block.professionId);
    if (block === undefined || profession === undefined) continue;
    const sharers = labourEligibleWorkforce(block, profession) - (assigned.get(blockId) ?? 0);
    const jobs = jobsOfBlock.get(blockId) ?? 0;
    if (!(sharers > 0) || !(jobs > 0)) continue;
    const sigma = sharers / jobs;
    for (const buildingId of farms) result.set(buildingId, sigma);
  }
  return result;
}

/**
 * A building's staffing as production computes it: the lowest ratio of assigned to required
 * workers over its professions, in [0, 1] (`computeBuildingCapacity`).
 */
export function buildingStaffing(
  definition: BuildingDef,
  building: World["buildings"][number],
  assignments: readonly { readonly professionId: Id; readonly workers: number }[],
): number {
  let staffing = 1;
  for (const job of buildingJobs(definition, building)) {
    const required = job.workersPerThroughputUnit * definition.referenceThroughputPerDayAtLevelOne * building.level * building.condition;
    if (!(required > 0)) continue;
    let workers = 0;
    for (const assignment of assignments) if (assignment.professionId === job.professionId) workers += assignment.workers;
    staffing = Math.min(staffing, workers / required);
  }
  return Math.min(1, Math.max(0, staffing));
}

/**
 * The family-labour factor of a farm against its staffing alone, ((s + σ) ÷ s)^α, or 1 without
 * sharers: world creation divides the technique by it on day 0. A farm with sharers and no
 * assigned worker on day 0 (s = 0) produced nothing before F6a; it is normalised as if fully
 * staffed, (1 + σ)^α, a documented approximation (none in the 1900 world, a test checks).
 */
export function familyLabourFactor(staffing: number, sigma: number, elasticity: number): number {
  if (!(sigma > 0)) return 1;
  const s = staffing > 0 ? staffing : 1;
  return ((s + sigma) / s) ** elasticity;
}
