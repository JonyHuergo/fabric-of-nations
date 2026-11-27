/**
 * S1 F5 (Statecraft S1 plan §13.3 rule 3; designer's answers Q45 and Q57 (b)): what a worker
 * earns on the land, the floor of every wage profession's wage in a province.
 *
 *   floor_p = max(0, VA_p) ÷ (L_p + H_p),  RUSD a year
 *
 * - VA_p, RUSD a year: the value added of the province's family farms, the buildings a
 *   subsistence block owns and works (its own workers are assigned there). For each farm:
 *   realised throughput × (Σ outputs × technology factor × price − Σ inputs × price) × the
 *   days of the year. Realised throughput is the capacity (`computeBuildingCapacity`) × the
 *   month's mean utilisation ū (the S1 F2 record, Q38; 1 on day 0 and for a building never
 *   held below capacity). Prices are the market's smoothed prices (today's prices on day 0,
 *   before any smoothing). Kept food is part of the output, so it counts in kind at the
 *   market's prices; profit paid out and transfers do not count.
 * - L_p: the eligible workers of the province's subsistence blocks (those who share the farms'
 *   work, with or without an assignment).
 * - H_p: the hired workers on those farms (assigned workers of other blocks).
 *
 * This is the average product of labour on the land (Lewis), whoever owns the farm. A farm
 * whose inputs cost more than its output is worth earns its workers nothing on the land: the
 * floor's domain starts at 0 (not a repair of a conservation failure). A province with no
 * family farm, or nobody to share them, has no floor (0).
 *
 * Cadence: on day 0 at world creation, and at each labour month before the ceilings take the
 * month's utilisation; the labour month smooths it (PEASANT_ALTERNATIVE_MONTHLY_WEIGHT).
 * Pure in the world it receives.
 */

import { daysInYear, dayIndexToCivilDate } from "../calendar.js";
import type { DayIndex, Id } from "../types.js";
import type { World } from "../world.js";
import { populationTotal } from "../population/state.js";
import { accountOwnerIdAt, accountPosition, ownerKindCode } from "./accountTable.js";
import { buildProvinceOwnerMap } from "./country.js";
import { labourEligibleWorkforce, professionHasRole } from "./labourMarket.js";
import { buildBuildingCapacityIndex, computeBuildingCapacity } from "./production.js";
import { technologyProductivityFactor } from "./technology.js";
import type { EconomyDefinitions } from "./types.js";

const POP_BLOCK_KIND = ownerKindCode("popBlock");

/**
 * The floor of each province with family farms, RUSD a year (provinces without are absent).
 * `utilisation` is the month's mean utilisation by building (`peekMonthUtilisation`), or null
 * on day 0 (every farm at its capacity).
 */
export function measureLandIncome(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  utilisation: ReadonlyMap<Id, number> | null,
): Map<Id, number> {
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const subsistenceBlocks = new Set<Id>();
  const eligibleByProvince = new Map<Id, number>();
  for (const block of world.popBlocks) {
    const profession = professionById.get(block.professionId);
    if (profession === undefined || !professionHasRole(profession, "subsistence")) continue;
    subsistenceBlocks.add(block.id);
    const eligible = labourEligibleWorkforce(block, profession);
    if (eligible > 0) eligibleByProvince.set(block.provinceId, (eligibleByProvince.get(block.provinceId) ?? 0) + eligible);
  }
  const result = new Map<Id, number>();
  if (subsistenceBlocks.size === 0) return result;
  // Workers by building: all, and of each block.
  const workersOn = new Map<Id, number>();
  const blockWorkersOn = new Map<string, number>();
  for (const assignment of world.employment) {
    workersOn.set(assignment.buildingInstanceId, (workersOn.get(assignment.buildingInstanceId) ?? 0) + assignment.workers);
    if (!subsistenceBlocks.has(assignment.popBlockId)) continue;
    const key = `${String(assignment.buildingInstanceId)}:${String(assignment.popBlockId)}`;
    blockWorkersOn.set(key, (blockWorkersOn.get(key) ?? 0) + assignment.workers);
  }
  const accounts = world.finance.accounts;
  const owners = buildProvinceOwnerMap(world);
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  const marketOfProvince = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const capacityIndex = buildBuildingCapacityIndex(world, definitions);
  const yearDays = daysInYear(dayIndexToCivilDate(dayIndex).year);
  const valueAdded = new Map<Id, number>();
  const hired = new Map<Id, number>();
  for (const building of world.buildings) {
    if (!building.operational) continue;
    const definition = definitionById.get(building.definitionId);
    if (definition === undefined || definition.outputs.length === 0 || definition.extracts !== undefined) continue;
    const position = accountPosition(accounts, building.ownerAccountId);
    if (position < 0 || accounts.ownerKind[position] !== POP_BLOCK_KIND) continue;
    const ownerBlockId = accountOwnerIdAt(accounts, position);
    if (ownerBlockId === null || !subsistenceBlocks.has(ownerBlockId)) continue;
    const own = blockWorkersOn.get(`${String(building.id)}:${String(ownerBlockId)}`) ?? 0;
    if (!(own > 0)) continue; // owned, not worked by its owner: not a family farm
    const marketId = marketOfProvince.get(building.provinceId) ?? null;
    const market = marketId === null ? undefined : marketById.get(marketId);
    if (market === undefined) continue;
    const prices = market.priceSmoothedRUSD.length === market.priceRUSD.length ? market.priceSmoothedRUSD : market.priceRUSD;
    const countryId = owners.get(building.provinceId);
    const country = countryId === undefined ? undefined : countryById.get(countryId);
    const technology = country === undefined ? 1 : technologyProductivityFactor(country, definitions, definition.sector);
    let perUnit = 0;
    for (const output of definition.outputs) perUnit += output.quantityPerThroughputUnit * technology * (prices[output.goodId] ?? 0);
    for (const input of definition.inputs) perUnit -= input.quantityPerThroughputUnit * (prices[input.goodId] ?? 0);
    const capacityTU = computeBuildingCapacity(world, definitions, building.id, capacityIndex).capacityTU;
    const meanUtilisation = utilisation === null ? 1 : (utilisation.get(building.id) ?? 1);
    valueAdded.set(building.provinceId, (valueAdded.get(building.provinceId) ?? 0) + capacityTU * meanUtilisation * perUnit * yearDays);
    hired.set(building.provinceId, (hired.get(building.provinceId) ?? 0) + Math.max(0, (workersOn.get(building.id) ?? 0) - own));
  }
  for (const [provinceId, value] of valueAdded) {
    const workers = (eligibleByProvince.get(provinceId) ?? 0) + (hired.get(provinceId) ?? 0);
    result.set(provinceId, workers > 0 ? Math.max(0, value) / workers : 0);
  }
  return result;
}

/**
 * S1 §41 O1: the persons the family farms of each province can feed beyond their households,
 *
 *   room_p = max(0, F_p ÷ FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY − N_p),   persons,
 *
 * - F_p, kcal a day: for each family farm of the province (a building a subsistence block owns
 *   and works, as `measureLandIncome` finds them): its capacity (`computeBuildingCapacity`) ×
 *   Σ outputs × technology factor × kcal a unit (`kcalByGoodId`) × the family's share of its
 *   workers (the owner block's assigned workers ÷ all assigned workers; the hired hands' share
 *   pays their wages). At capacity: whoever joins shares the farm's work and its food (R14).
 * - N_p: the persons of the province's subsistence blocks.
 *
 * Mobility and migration read it as room for arrivals into the subsistence profession, so the
 * jobless can join the family farms that can feed them (Lewis: the land shares its average
 * product). A province without family farms has no room (absent). Cadence: the labour month.
 * Pure in the world it receives.
 */
export function measureFamilyFoodRoom(
  world: World,
  definitions: EconomyDefinitions,
  kcalByGoodId: ArrayLike<number>,
  foodRequirementKcal: number,
): Map<Id, number> {
  if (!(foodRequirementKcal > 0) || !Number.isFinite(foodRequirementKcal)) {
    throw new RangeError("family food room: the food requirement must be positive and finite");
  }
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
  const subsistenceBlocks = new Set<Id>();
  const personsByProvince = new Map<Id, number>();
  for (const block of world.popBlocks) {
    const profession = professionById.get(block.professionId);
    if (profession === undefined || !professionHasRole(profession, "subsistence")) continue;
    subsistenceBlocks.add(block.id);
    personsByProvince.set(block.provinceId, (personsByProvince.get(block.provinceId) ?? 0) + populationTotal(block));
  }
  const result = new Map<Id, number>();
  if (subsistenceBlocks.size === 0) return result;
  const workersOn = new Map<Id, number>();
  const blockWorkersOn = new Map<string, number>();
  for (const assignment of world.employment) {
    workersOn.set(assignment.buildingInstanceId, (workersOn.get(assignment.buildingInstanceId) ?? 0) + assignment.workers);
    if (!subsistenceBlocks.has(assignment.popBlockId)) continue;
    const key = `${String(assignment.buildingInstanceId)}:${String(assignment.popBlockId)}`;
    blockWorkersOn.set(key, (blockWorkersOn.get(key) ?? 0) + assignment.workers);
  }
  const accounts = world.finance.accounts;
  const owners = buildProvinceOwnerMap(world);
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  const capacityIndex = buildBuildingCapacityIndex(world, definitions);
  const food = new Map<Id, number>();
  for (const building of world.buildings) {
    if (!building.operational) continue;
    const definition = definitionById.get(building.definitionId);
    if (definition === undefined || definition.outputs.length === 0 || definition.extracts !== undefined) continue;
    const position = accountPosition(accounts, building.ownerAccountId);
    if (position < 0 || accounts.ownerKind[position] !== POP_BLOCK_KIND) continue;
    const ownerBlockId = accountOwnerIdAt(accounts, position);
    if (ownerBlockId === null || !subsistenceBlocks.has(ownerBlockId)) continue;
    const own = blockWorkersOn.get(`${String(building.id)}:${String(ownerBlockId)}`) ?? 0;
    const all = workersOn.get(building.id) ?? 0;
    if (!(own > 0) || !(all > 0)) continue; // owned, not worked by its owner: not a family farm
    const countryId = owners.get(building.provinceId);
    const country = countryId === undefined ? undefined : countryById.get(countryId);
    const technology = country === undefined ? 1 : technologyProductivityFactor(country, definitions, definition.sector);
    let kcalPerUnit = 0;
    for (const output of definition.outputs) kcalPerUnit += output.quantityPerThroughputUnit * technology * (kcalByGoodId[output.goodId] ?? 0);
    if (!(kcalPerUnit > 0)) continue;
    const capacityTU = computeBuildingCapacity(world, definitions, building.id, capacityIndex).capacityTU;
    food.set(building.provinceId, (food.get(building.provinceId) ?? 0) + capacityTU * kcalPerUnit * (own / all));
  }
  for (const [provinceId, kcal] of food) {
    const room = kcal / foodRequirementKcal - (personsByProvince.get(provinceId) ?? 0);
    if (room > 0) result.set(provinceId, room);
  }
  return result;
}
