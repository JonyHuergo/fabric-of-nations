/**
 * P5 (D-143) land, harvests and own consumption.
 *
 * Land. A province's HYDE 3.3 cropland (`arableLandHa`) and grazing land (`pastureHa`)
 * are shared among its operational buildings that farm that kind of land
 * (`BuildingDef.landUse`), in proportion to their levels. A building's land factor is
 * `(hectares per level / FARM_REFERENCE_HECTARES_PER_LEVEL)^FARM_LAND_ELASTICITY`, and
 * its staffing enters as `staffing^FARM_LABOUR_ELASTICITY` (production.ts). Because
 * the elasticities sum to 1 the function has constant returns, and the marginal
 * product of labour falls as labour per hectare rises. A building with no land of its
 * kind produces nothing; world creation and construction reject such placements.
 *
 * Harvest weather. One keyed draw per (province, calendar year), purpose
 * `harvest.weather`, gives a lognormal factor with mean 1. It is a pure function of the
 * seed, province and year, so nothing is stored and replay is exact.
 *
 * Own consumption. A household that owns a primary food building (an agriculture
 * building without inputs, owned privately by a population block) keeps the
 * subsistence quantities of the food goods it makes before anything reaches the
 * market. The plan is computed before market clearing from the same capacity results
 * production uses; production diverts the kept quantity from the owner's output lot,
 * the block's market demand is reduced by it, its calories count toward food
 * sufficiency, and settlement treats its value at the opening price as a wage in kind
 * to the owner block (day.ts, settlement.ts). No money moves.
 *
 * Cadence: land shares and weather are evaluated with the daily capacity; the plan is
 * daily. All functions are pure in the world they receive.
 */

import { civilDateToDayIndex, dayIndexToCivilDate } from "../calendar.js";
import { FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY, QUANTITY_TOLERANCE } from "../population/constants.js";
import { populationTotal } from "../population/state.js";
import type { PopulationDefinitions } from "../population/types.js";
import { drawUint32 } from "../rng.js";
import type { Id, Seed } from "../types.js";
import type { World } from "../world.js";
import type { FinanceIndex } from "./accounts.js";
import {
  HARVEST_WEATHER_PURPOSE,
  HARVEST_WEATHER_SIGMA,
} from "./constants.js";
import type { BuildingCapacityResult, ProductionLookups } from "./production.js";
import { technologyProductivityFactor } from "./technology.js";
import { farmLandFactor, landKey, landPerLevelByProvince } from "./land.js";
export { farmLandFactor, landKey, landPerLevelByProvince, provinceLandHa } from "./land.js";
import type { BuildingDef, EconomyDefinitions } from "./types.js";

const UINT32_RANGE = 4_294_967_296;

/**
 * Harvest weather factor of a province in a calendar year, dimensionless, mean 1.
 * Z is standard normal by Box–Muller from two keyed uniforms (draw indices 0 and 1)
 * keyed to 1 January of the year; factor = exp(σZ − σ²/2).
 */
export function harvestWeatherFactor(seed: Seed, provinceId: Id, year: number): number {
  const day = civilDateToDayIndex(year, 1, 1);
  const first = drawUint32({ seed, day, entityId: provinceId, purpose: HARVEST_WEATHER_PURPOSE, drawIndex: 0 });
  const second = drawUint32({ seed, day, entityId: provinceId, purpose: HARVEST_WEATHER_PURPOSE, drawIndex: 1 });
  // (0, 1]: never log(0).
  const u1 = (first + 1) / UINT32_RANGE;
  const u2 = second / UINT32_RANGE;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.exp(HARVEST_WEATHER_SIGMA * z - (HARVEST_WEATHER_SIGMA * HARVEST_WEATHER_SIGMA) / 2);
}





/**
 * World creation (D-143 §1): divide each land-using building's technique by its land
 * factor under the starting land shares, so its 1900 output is the scenario's
 * calibrated output. A land-using building in a province without land of its kind is
 * rejected: it could never produce.
 */
export function normaliseFarmTechniques(world: World, definitions: EconomyDefinitions): void {
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const perLevel = landPerLevelByProvince(world, definitionById);
  for (const building of world.buildings) {
    const use = definitionById.get(building.definitionId)?.landUse;
    if (use === undefined) continue;
    if (!building.operational) {
      throw new RangeError(
        `building ${String(building.id)} farms ${use} but starts closed; land shares need operational farms`,
      );
    }
    const factor = farmLandFactor(perLevel.get(landKey(building.provinceId, use)) ?? 0);
    if (!(factor > 0)) {
      throw new RangeError(
        `building ${String(building.id)} farms ${use} in province ${String(building.provinceId)}, which has none`,
      );
    }
    building.technique /= factor;
    if (!Number.isFinite(building.technique) || !(building.technique > 0)) {
      throw new RangeError(`building ${String(building.id)} has an invalid land-normalised technique`);
    }
  }
}

/** One building's kept output of one good (physical units). */
export interface OwnConsumptionEntry {
  readonly buildingId: Id;
  readonly popBlockId: Id;
  readonly goodId: number;
  readonly quantity: number;
}

/**
 * The day's own-consumption plan. `byBuilding` and `byBlock` index kept quantities by
 * good id; `entries` lists them in (block, building, good) order.
 */
export interface OwnConsumptionPlan {
  readonly goodCount: number;
  readonly byBuilding: ReadonlyMap<Id, Float64Array>;
  readonly byBlock: ReadonlyMap<Id, Float64Array>;
  /** Owner block of every building in the plan. */
  readonly ownerBlockOf: ReadonlyMap<Id, Id>;
  /**
   * S1 F2 (plan §11.4, Q42): per building in the plan, the largest share of its sure
   * output (capacity, fill 0) that its household keeps, in (0, 1]. Its utilisation is never
   * below it, so the price and cover rule acts on the surplus only.
   */
  readonly keptShare: ReadonlyMap<Id, number>;
  readonly entries: readonly OwnConsumptionEntry[];
  /**
   * S1 §41 (R14): kcal per unit of each kept good, by good id (0 for goods without food
   * energy); household demand nets the kept food against its committed food by calories.
   */
  readonly kcalByGood: Float64Array;
}

export const EMPTY_OWN_CONSUMPTION: OwnConsumptionPlan = {
  goodCount: 0,
  byBuilding: new Map(),
  byBlock: new Map(),
  ownerBlockOf: new Map(),
  keptShare: new Map(),
  entries: [],
  kcalByGood: new Float64Array(0),
};

/** Whether a definition is a primary food producer whose owner keeps its food. */
export function isOwnFoodBuilding(definition: BuildingDef, foodGoodIds: ReadonlySet<number>): boolean {
  return (
    definition.sector === "agriculture" &&
    definition.inputs.length === 0 &&
    definition.outputs.some((output) => foodGoodIds.has(output.goodId))
  );
}

/**
 * Build the day's plan. For each owner block and good its own food buildings make,
 * kept = min(subsistence quantity per person × population, the buildings' output
 * today), spread over the buildings in proportion to their output. Expected output is
 * `quantityPerThroughputUnit × capacityTU × technology factor`, the exact expression
 * production uses for a building without inputs.
 */
export function planOwnConsumption(
  world: World,
  definitions: EconomyDefinitions,
  populationDefinitions: PopulationDefinitions,
  lookups: ProductionLookups,
  index: FinanceIndex,
  /**
   * Presentation only: plan the buildings of these provinces alone (the UI's focused
   * province). The simulation always plans the whole world.
   */
  onlyProvinceIds?: ReadonlySet<Id>,
): OwnConsumptionPlan {
  const goodCount = definitions.goods.length;
  const goodIdByKey = new Map(definitions.goods.map((good) => [good.key, good.id]));
  const subsistence = new Float64Array(goodCount);
  const subsistenceGoods = new Set<number>();
  for (const need of populationDefinitions.needs) {
    if (need.tier !== "subsistence") continue;
    for (const item of need.items) {
      const goodId = goodIdByKey.get(item.goodKey);
      if (goodId === undefined) continue;
      subsistence[goodId] = (subsistence[goodId] ?? 0) + item.quantityPerCapitaPerDay;
      subsistenceGoods.add(goodId);
    }
  }
  if (subsistenceGoods.size === 0) return EMPTY_OWN_CONSUMPTION;
  // S1 §41 (R14): kcal per unit of each subsistence good (`foodEnergy`); goods without food energy are not kept.
  const kcalByGood = new Float64Array(goodCount);
  for (const entry of populationDefinitions.foodEnergy) {
    const goodId = goodIdByKey.get(entry.goodKey);
    if (goodId !== undefined && subsistenceGoods.has(goodId)) kcalByGood[goodId] = entry.kcalPerUnit;
  }
  const definitionById = lookups.definitionById ?? new Map(definitions.buildings.map((d) => [d.id, d]));

  // Owner block → its own food buildings (ascending id) with their expected output.
  const buildingsOfBlock = new Map<Id, { buildingId: Id; output: Float64Array }[]>();
  const blockById = new Map(world.popBlocks.map((block) => [block.id, block]));
  for (const building of world.buildings) {
    if (!building.operational || building.ownerKind !== "private") continue;
    if (onlyProvinceIds !== undefined && !onlyProvinceIds.has(building.provinceId)) continue;
    const definition = definitionById.get(building.definitionId);
    if (definition === undefined || !isOwnFoodBuilding(definition, subsistenceGoods)) continue;
    const account = index.account(building.ownerAccountId);
    if (account === undefined || account.ownerKind !== "popBlock" || account.ownerId === null) continue;
    if (account.subtype !== "household-cash" || !blockById.has(account.ownerId)) continue;
    const capacity: BuildingCapacityResult = lookups.capacityOf(building.id);
    if (!capacity.isProductionBuilding || !(capacity.capacityTU > 0)) continue;
    const ownerId = lookups.provinceOwners.get(building.provinceId);
    const owner = ownerId === undefined ? undefined : lookups.countryById.get(ownerId);
    const technologyFactor =
      owner === undefined ? 1 : technologyProductivityFactor(owner, definitions, definition.sector);
    // P5b (D-146 C-9, D-148): optional inputs are bought after this plan is made, so the
    // household plans on the output it is sure of, the harvest without them (fill 0).
    let guaranteedOptionalFactor = 1;
    for (const item of definition.optionalInputs ?? []) guaranteedOptionalFactor *= 1 - item.outputElasticity;
    const output = new Float64Array(goodCount);
    let any = false;
    for (const item of definition.outputs) {
      if (!subsistenceGoods.has(item.goodId)) continue;
      const quantity = item.quantityPerThroughputUnit * capacity.capacityTU * technologyFactor * guaranteedOptionalFactor;
      if (quantity > 0) {
        output[item.goodId] = quantity;
        any = true;
      }
    }
    if (!any) continue;
    const list = buildingsOfBlock.get(account.ownerId);
    if (list === undefined) buildingsOfBlock.set(account.ownerId, [{ buildingId: building.id, output }]);
    else list.push({ buildingId: building.id, output });
  }

  const byBuilding = new Map<Id, Float64Array>();
  const byBlock = new Map<Id, Float64Array>();
  const ownerBlockOf = new Map<Id, Id>();
  const keptShare = new Map<Id, number>();
  const entries: OwnConsumptionEntry[] = [];
  const blockIds = [...buildingsOfBlock.keys()].sort((left, right) => left - right);
  for (const blockId of blockIds) {
    const block = blockById.get(blockId);
    const list = buildingsOfBlock.get(blockId);
    if (block === undefined || list === undefined) continue;
    const population = populationTotal(block);
    if (population <= 0) continue;
    list.sort((left, right) => left.buildingId - right.buildingId);
    const kept = new Float64Array(goodCount);
    // S1 §41 (R14, the designer's rule): the household covers its food requirement from its own
    // farms by calories. It keeps the same share of every food good they make, enough for
    // FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY a person (all of it when they make less), and
    // sells the rest. Was: good by good up to the older needs table's subsistence quantities
    // (grain 0.527 a person, 1,792 kcal), which left the committed meat, fish and processed food
    // to be bought from cash.
    let availableKcal = 0;
    for (const entry of list) {
      for (let goodId = 0; goodId < goodCount; goodId += 1) availableKcal += (entry.output[goodId] ?? 0) * (kcalByGood[goodId] ?? 0);
    }
    if (!(availableKcal > 0)) continue;
    const requiredKcal = population * FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY;
    const share = requiredKcal >= availableKcal ? 1 : requiredKcal / availableKcal;
    for (let goodId = 0; goodId < goodCount; goodId += 1) {
      if (!((kcalByGood[goodId] ?? 0) > 0)) continue;
      let available = 0;
      for (const entry of list) available += entry.output[goodId] ?? 0;
      if (!(available > 0)) continue;
      for (const entry of list) {
        const produced = entry.output[goodId] ?? 0;
        if (!(produced > 0)) continue;
        const quantity = share === 1 ? produced : produced * share;
        if (!(quantity > QUANTITY_TOLERANCE)) continue;
        let row = byBuilding.get(entry.buildingId);
        if (row === undefined) {
          row = new Float64Array(goodCount);
          byBuilding.set(entry.buildingId, row);
          ownerBlockOf.set(entry.buildingId, blockId);
        }
        row[goodId] = quantity;
        kept[goodId] = (kept[goodId] ?? 0) + quantity;
        if (share > (keptShare.get(entry.buildingId) ?? 0)) keptShare.set(entry.buildingId, share);
      }
    }
    let anyKept = false;
    for (let goodId = 0; goodId < goodCount; goodId += 1) if ((kept[goodId] ?? 0) > 0) anyKept = true;
    if (anyKept) byBlock.set(blockId, kept);
  }
  for (const blockId of blockIds) {
    for (const entry of buildingsOfBlock.get(blockId) ?? []) {
      const row = byBuilding.get(entry.buildingId);
      if (row === undefined) continue;
      for (let goodId = 0; goodId < goodCount; goodId += 1) {
        const quantity = row[goodId] ?? 0;
        if (quantity > 0) entries.push({ buildingId: entry.buildingId, popBlockId: blockId, goodId, quantity });
      }
    }
  }
  return { goodCount, byBuilding, byBlock, ownerBlockOf, keptShare, entries, kcalByGood };
}

/** Calendar year of a world day (harvest weather key). */
export function harvestYearOf(dayIndex: number): number {
  return dayIndexToCivilDate(dayIndex).year;
}
