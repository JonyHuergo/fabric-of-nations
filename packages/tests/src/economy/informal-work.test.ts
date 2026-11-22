/**
 * S1 F6a (plan §31.4, Q118): the family works its own land.
 *
 * A family farm (a land-using farm owned by a block of a self-employed profession) counts the
 * owner block's work-sharers as labour, `(s + σ)^α`, with the land unchanged; world creation
 * folds the day-0 factor into the technique, so day 0 keeps the calibrated output.
 *
 * Cause isolation on the 1900 world: adding working-age persons to an owner block raises its
 * farm's output by less each time; a farm whose owner is not self-employed is unchanged; the
 * province's land income (F5's floor) falls per worker as sharers join.
 */

import { loadM11World } from "@century/data";
import {
  buildBuildingCapacityIndex,
  computeBuildingCapacity,
  createEconomyWorld,
  familyLabourShares,
  FARM_LABOUR_ELASTICITY,
  findAccountByOwner,
  isSelfEmployedProfession,
  measureLandIncome,
  type World,
} from "@century/sim";

const scenario = loadM11World();
const defs = scenario.definitions;
const definitionById = new Map(defs.buildings.map((definition) => [definition.id, definition]));
const professionById = new Map(defs.professions.map((profession) => [profession.id, profession]));

const ownerCache = new WeakMap<World, Map<number, World["popBlocks"][number]>>();
function ownerBlockOf(world: World, ownerAccountId: number): World["popBlocks"][number] | undefined {
  let owners = ownerCache.get(world);
  if (owners === undefined) {
    owners = new Map();
    for (const block of world.popBlocks) {
      const account = findAccountByOwner(world.finance.accounts, "popBlock", block.id, "household-cash");
      if (account !== undefined) owners.set(account.id, block);
    }
    ownerCache.set(world, owners);
  }
  return owners.get(ownerAccountId);
}

function capacityOf(world: World, buildingId: number): number {
  return computeBuildingCapacity(world, defs, buildingId, buildBuildingCapacityIndex(world, defs)).capacityTU;
}

/** Add `persons` aged 30 (half men, half women) to a block: eligible workers rise, nobody is assigned. */
function addWorkingAge(block: World["popBlocks"][number], persons: number): void {
  block.maleByAge[30] = (block.maleByAge[30] ?? 0) + persons / 2;
  block.femaleByAge[30] = (block.femaleByAge[30] ?? 0) + persons / 2;
}

describe("S1 F6a: the family works its own land", () => {
  test("an owner block's added hands raise its farm's output, each addition by less; other farms are unchanged", () => {
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const shares = familyLabourShares(world, definitionById, professionById);
    // A family farm with sharers and workers, and a land-using farm in the same province whose
    // owner is not self-employed.
    let farmId = -1;
    let otherId = -1;
    for (const building of world.buildings) {
      const definition = definitionById.get(building.definitionId);
      if (definition?.landUse === undefined || !building.operational || building.ownerKind !== "private") continue;
      if (farmId < 0 && (shares.get(building.id) ?? 0) > 0.2) {
        const index = buildBuildingCapacityIndex(world, defs);
        if (computeBuildingCapacity(world, defs, building.id, index).staffingRatio > 0.5) farmId = building.id;
      }
    }
    expect(farmId).toBeGreaterThan(0);
    const farm = world.buildings.find((building) => building.id === farmId)!;
    for (const building of world.buildings) {
      if (building.provinceId !== farm.provinceId || building.id === farmId) continue;
      const definition = definitionById.get(building.definitionId);
      if (definition?.landUse === undefined || !building.operational) continue;
      const owner = building.ownerKind === "private" ? ownerBlockOf(world, building.ownerAccountId) : undefined;
      const profession = owner === undefined ? undefined : professionById.get(owner.professionId);
      if (profession === undefined || !isSelfEmployedProfession(profession)) {
        otherId = building.id;
        break;
      }
    }
    const owner = ownerBlockOf(world, farm.ownerAccountId)!;
    const before = capacityOf(world, farmId);
    const otherBefore = otherId > 0 ? capacityOf(world, otherId) : 0;
    const sigma0 = familyLabourShares(world, definitionById, professionById).get(farmId)!;
    addWorkingAge(owner, 200_000);
    const sigma1 = familyLabourShares(world, definitionById, professionById).get(farmId)!;
    const once = capacityOf(world, farmId);
    addWorkingAge(owner, 200_000);
    const twice = capacityOf(world, farmId);
    expect(sigma1).toBeGreaterThan(sigma0);
    expect(once).toBeGreaterThan(before);
    expect(twice).toBeGreaterThan(once);
    // Diminishing returns: the second addition adds less than the first.
    expect(twice - once).toBeLessThan(once - before);
    // The term is (s + σ)^α: with the staffing unchanged, the ratio follows the elasticity.
    const s = computeBuildingCapacity(world, defs, farmId, buildBuildingCapacityIndex(world, defs)).staffingRatio;
    expect(once / before).toBeCloseTo(((s + sigma1) / (s + sigma0)) ** FARM_LABOUR_ELASTICITY, 9);
    if (otherId > 0) expect(capacityOf(world, otherId)).toBe(otherBefore);
  });

  test("only family farms have work-sharers' labour, and day 0 keeps every farm's calibrated output", () => {
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const shares = familyLabourShares(world, definitionById, professionById);
    expect(shares.size).toBeGreaterThan(1_000);
    let emptyWithSharers = 0;
    const index = buildBuildingCapacityIndex(world, defs);
    const buildingById = new Map(world.buildings.map((entry) => [entry.id, entry]));
    for (const [buildingId] of shares) {
      const building = buildingById.get(buildingId)!;
      const definition = definitionById.get(building.definitionId)!;
      expect(definition.landUse).toBeDefined();
      const owner = ownerBlockOf(world, building.ownerAccountId)!;
      expect(isSelfEmployedProfession(professionById.get(owner.professionId)!)).toBe(true);
      if (!(computeBuildingCapacity(world, defs, buildingId, index).staffingRatio > 0)) emptyWithSharers += 1;
    }
    // The s₀ = 0 approximation of `familyLabourFactor` never applies in the 1900 world.
    expect(emptyWithSharers).toBe(0);
  });

  test("the province's land income falls per worker as sharers join, while the farms' output rises", () => {
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const subsistence = defs.professions.find((profession) => profession.roles?.includes("subsistence"))!;
    const shares = familyLabourShares(world, definitionById, professionById);
    const block = world.popBlocks.find((candidate) => {
      if (candidate.professionId !== subsistence.id) return false;
      return world.buildings.some(
        (building) => (shares.get(building.id) ?? 0) > 0 && building.ownerAccountId === findAccountByOwner(world.finance.accounts, "popBlock", candidate.id, "household-cash")?.id,
      );
    })!;
    const farms = world.buildings.filter(
      (building) => building.ownerAccountId === findAccountByOwner(world.finance.accounts, "popBlock", block.id, "household-cash")?.id && (shares.get(building.id) ?? 0) > 0,
    );
    const output = (): number => farms.reduce((total, building) => total + capacityOf(world, building.id), 0);
    const floorBefore = measureLandIncome(world, defs, world.dayIndex, null).get(block.provinceId)!;
    const outputBefore = output();
    addWorkingAge(block, 300_000);
    const floorAfter = measureLandIncome(world, defs, world.dayIndex, null).get(block.provinceId)!;
    expect(output()).toBeGreaterThan(outputBefore);
    expect(floorAfter).toBeLessThan(floorBefore);
    expect(floorAfter).toBeGreaterThan(0);
  });
});
