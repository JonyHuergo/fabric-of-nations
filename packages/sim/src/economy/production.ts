/**
 * M3c production phase.
 *
 * This module computes and applies one physical production phase. It does not
 * allocate scarce market stock, clear markets, post wages, settle purchases, or
 * mutate financial accounts. Input reservations are supplied explicitly by a
 * future market-clearing stage and remain transient.
 *
 * All plans are computed against the opening inventory snapshot before any
 * inventory is changed. An invalid reservation set is rejected before mutation.
 */

import { buildingJobs } from "./buildingJobs.js";
import { freightGoodId } from "./purchaseGoods.js";
import { QUANTITY_TOLERANCE } from "../population/constants.js";
import { assertValidWorldForTick, type World } from "../world.js";
import { assertValidEconomyDefinitions } from "./definitions.js";
import {
  copyLotTable,
  deriveStockByGood,
  lotTableFromLots,
  lotTableToLots,
  type LotTable,
} from "./inventory.js";
import { productionStrikeFactor } from "./politics.js";
import {
  laborHoursFactor,
  qualificationProductivityFactor,
} from "./labor.js";
import { technologyProductivityFactor } from "./technology.js";
import { scratchF64, scratchI32, type DayScratch } from "./dayScratch.js";
import {
  type OwnConsumptionPlan,
  farmLandFactor,
  harvestWeatherFactor,
  harvestYearOf,
  landKey,
  landPerLevelByProvince,
} from "./agriculture.js";
import { FARM_LABOUR_ELASTICITY, MINOR_INPUT_VALUE_SHARE } from "./constants.js";
import { depositRemaining } from "./resourceState.js";
import { findDeposit, hydroCapacityPerDay } from "./resources.js";
import type {
  BuildingDef,
  BuildingInstance,
  EconomyDefinitions,
  EmploymentAssignment,
  GoodQuantityDef,
  LandUse,
  ProfessionDef,
  StockLot,
} from "./types.js";
import { buildProvinceOwnerMap, marketProvinceIds } from "./country.js";
import {
  attachProductionColumns,
  createProductionColumns,
  finishProductionColumns,
  productionBuildingObjects,
  pushProductionInput,
  pushProductionOutput,
  pushProductionRow,
  type ProductionBuildingColumns,
} from "./productionColumns.js";

export interface InputReservation {
  readonly buyerBuildingId: number;
  readonly marketId: number;
  readonly goodId: number;
  readonly sellerBuildingId: number;
  /** Physical units reserved from the seller lot. */
  readonly quantity: number;
}

export interface BuildingCapacityResult {
  readonly buildingId: number;
  readonly isProductionBuilding: boolean;
  readonly operational: boolean;
  readonly referenceThroughputPerDayAtLevelOne: number;
  readonly level: number;
  readonly condition: number;
  readonly assignedWorkers: number;
  readonly requiredWorkersByProfession: readonly {
    readonly professionId: number;
    readonly requiredWorkers: number;
  }[];
  readonly staffingRatio: number;
  readonly productivityFactor: number;
  readonly capacityTU: number;
  readonly desiredInputs: readonly {
    readonly goodId: number;
    readonly quantity: number;
  }[];
}

export interface ReservationUse {
  readonly buyerBuildingId: number;
  readonly marketId: number;
  readonly goodId: number;
  readonly sellerBuildingId: number;
  readonly reservedQuantity: number;
  readonly usedQuantity: number;
  readonly releasedQuantity: number;
}

export interface BuildingProductionResult {
  readonly buildingId: number;
  readonly capacityTU: number;
  readonly executedTU: number;
  readonly staffingRatio: number;
  readonly productivityFactor: number;
  readonly inputs: readonly {
    readonly goodId: number;
    readonly reserved: number;
    readonly used: number;
    readonly released: number;
  }[];
  readonly outputs: readonly {
    readonly goodId: number;
    /** Quantity added to the building's lot (marketed). */
    readonly quantity: number;
    /** P5 (D-143 §2): quantity the owner household kept; absent when none. */
    readonly ownConsumption?: number;
  }[];
  /**
   * P5b (plan §4.2): what an extraction building took from its deposit today, in the
   * deposit's unit. The day commits it through `extractFromDeposit` after the market
   * phase; production itself never changes the deposits.
   */
  readonly extraction?: { readonly depositId: number; readonly quantity: number };
}

export interface InventoryFlow {
  readonly goodId: number;
  readonly openingStock: number;
  readonly production: number;
  readonly usedAsInput: number;
  readonly recordedLoss: number;
  readonly closingStock: number;
}

export interface OverflowLoss {
  readonly goodId: number;
  readonly ownerBuildingId: number;
  readonly quantity: number;
}

export interface ProductionPhaseResult {
  readonly marketId: number;
  readonly buildings: readonly BuildingProductionResult[];
  readonly reservationUses: readonly ReservationUse[];
  readonly inventory: readonly InventoryFlow[];
  readonly overflowLosses: readonly OverflowLoss[];
}

export interface ProductionPhaseOptions {
  /**
   * Apply end-of-phase storage overflow. Defaults to true to preserve M3c
   * callers. M3d passes false so produced goods can serve Pass B before final
   * overflow is calculated.
   */
  readonly applyOverflow?: boolean;
  /**
   * M5 market scope. Defaults to `world.markets[0]` for the existing single-market
   * callers. Production, reservations, storage capacity, and overflow are all
   * scoped to that market so a multi-market world never mixes inventories.
   */
  readonly marketId?: number;
  /**
   * Whole-world validation control. Defaults to true. The integrated economic
   * day passes false because it validates once at the day boundary and again
   * before publishing the staged world; the phase's own input, reservation, and
   * inventory-conservation checks still run.
   */
  readonly validateWorld?: boolean;
  /**
   * Day-level lookups shared by every market's production (D-137). Blocks,
   * buildings, employment and province ownership do not change while markets
   * clear, so one capacity index and one capacity result per building serve the
   * whole market phase. Built for the call when omitted.
   */
  readonly lookups?: ProductionLookups;
}

/** See `ProductionPhaseOptions.lookups`. */
export interface ProductionLookups {
  readonly buildingById: ReadonlyMap<number, BuildingInstance>;
  readonly provinceOwners: ReadonlyMap<number, number>;
  readonly countryById: ReadonlyMap<number, World["countries"][number]>;
  readonly provinceIdsByMarket: ReadonlyMap<number, ReadonlySet<number>>;
  /** Building ids per market (owner province's market), ascending. */
  readonly buildingIdsByMarket: ReadonlyMap<number, readonly number[]>;
  readonly capacityIndex: BuildingCapacityIndex;
  /** `computeBuildingCapacity` for the day's state, computed once per building. */
  readonly capacityOf: (buildingId: number) => BuildingCapacityResult;
  /** Building definitions by id (D-139). */
  readonly definitionById?: ReadonlyMap<number, BuildingDef>;
  /** `deriveStorageCapacityByGood` of a market, computed once per market (D-139). */
  readonly storageCapacityOf?: (marketId: number) => readonly number[];
  /**
   * P5 (D-143 §2): the day's own-consumption plan. Production diverts each planned
   * quantity from the building's output before it reaches the building's lot; the
   * owner household consumes it. Absent means nothing is kept.
   */
  readonly ownConsumption?: OwnConsumptionPlan;
  /**
   * D-158: `technologyProductivityFactor` of (country, sector) for the day, derived once each
   * (a country's researched technologies do not change during the market phase).
   */
  readonly technologyFactor?: (country: World["countries"][number], sector: BuildingDef["sector"]) => number;
  /** D-160: `extraPurchaseSpecs` of a definition, derived once per day. */
  readonly extraPurchasesOf?: (definition: BuildingDef) => readonly ExtraPurchaseSpec[];
  /**
   * S1 F2 (plan §11.2): the day's utilisation u in [0, 1] of each building's capacity, from
   * its margin and its market's stock cover (`supplyResponse.ts`); production runs at most
   * capacity × u. Absent means 1 (callers without the rule).
   */
  readonly utilisationOf?: (buildingId: number) => number;
}

export function buildProductionLookups(
  world: World,
  definitions: EconomyDefinitions,
): ProductionLookups {
  const buildingById = new Map<number, BuildingInstance>();
  for (const building of world.buildings) {
    if (!buildingById.has(building.id)) buildingById.set(building.id, building);
  }
  const provinceIdsByMarket = new Map<number, Set<number>>();
  const marketByProvince = new Map<number, number>();
  for (const province of world.provinceEconomies) {
    if (province.marketId === null) continue;
    marketByProvince.set(province.id, province.marketId);
    let set = provinceIdsByMarket.get(province.marketId);
    if (set === undefined) {
      set = new Set<number>();
      provinceIdsByMarket.set(province.marketId, set);
    }
    set.add(province.id);
  }
  const buildingIdsByMarket = new Map<number, number[]>();
  for (const building of world.buildings) {
    const marketId = marketByProvince.get(building.provinceId);
    if (marketId === undefined) continue;
    const list = buildingIdsByMarket.get(marketId);
    if (list === undefined) buildingIdsByMarket.set(marketId, [building.id]);
    else list.push(building.id);
  }
  for (const list of buildingIdsByMarket.values()) list.sort((a, b) => a - b);
  const capacityIndex = buildBuildingCapacityIndex(world, definitions);
  const capacities = new Map<number, BuildingCapacityResult>();
  // Storage: operational buildings bucketed by market in `world.buildings` order, the
  // order `deriveStorageCapacityByGood` sums them in.
  const storageBuildings = new Map<number, BuildingInstance[]>();
  for (const building of world.buildings) {
    if (!building.operational) continue;
    const marketId = marketByProvince.get(building.provinceId);
    if (marketId === undefined) continue;
    const list = storageBuildings.get(marketId);
    if (list === undefined) storageBuildings.set(marketId, [building]);
    else list.push(building);
  }
  const storage = new Map<number, number[]>();
  const definitionsById = capacityIndex.definitionById;
  const technologyFactors = new Map<number, Map<string, number>>();
  const extraPurchases = new Map<BuildingDef, readonly ExtraPurchaseSpec[]>();
  return {
    extraPurchasesOf(definition) {
      let specs = extraPurchases.get(definition);
      if (specs === undefined) {
        specs = extraPurchaseSpecs(definition);
        extraPurchases.set(definition, specs);
      }
      return specs;
    },
    technologyFactor(country, sector) {
      let bySector = technologyFactors.get(country.id);
      if (bySector === undefined) {
        bySector = new Map();
        technologyFactors.set(country.id, bySector);
      }
      let factor = bySector.get(sector);
      if (factor === undefined) {
        factor = technologyProductivityFactor(country, definitions, sector);
        bySector.set(sector, factor);
      }
      return factor;
    },
    definitionById: definitionsById,
    storageCapacityOf(marketId) {
      let capacities_ = storage.get(marketId);
      if (capacities_ === undefined) {
        capacities_ = new Array<number>(definitions.goods.length).fill(0);
        for (const building of storageBuildings.get(marketId) ?? []) {
          const definition = definitionsById.get(building.definitionId);
          if (definition === undefined) {
            throw new RangeError(`building ${String(building.id)} has no definition`);
          }
          for (const item of definition.storageCapacityByGood) {
            const quantity = item.quantity * building.level * building.condition;
            if (!Number.isFinite(quantity) || quantity < 0) {
              throw new RangeError(`building ${String(building.id)} has invalid storage capacity`);
            }
            capacities_[item.goodId] = (capacities_[item.goodId] ?? 0) + quantity;
          }
        }
        storage.set(marketId, capacities_);
      }
      return capacities_;
    },
    buildingById,
    provinceOwners: buildProvinceOwnerMap(world),
    countryById: new Map(world.countries.map((country) => [country.id, country])),
    provinceIdsByMarket,
    buildingIdsByMarket,
    capacityIndex,
    capacityOf(buildingId) {
      let capacity = capacities.get(buildingId);
      if (capacity === undefined) {
        capacity = computeBuildingCapacity(world, definitions, buildingId, capacityIndex);
        capacities.set(buildingId, capacity);
      }
      return capacity;
    },
  };
}

/**
 * QUANTITY_TOLERANCE scaled by the largest magnitude, at least 1. Fixed arity (D-139): the
 * former rest parameter allocated an array on every call; a missing value is 0,
 * which never raises the scale above 1, so the result is unchanged.
 */
function tolerance(a: number, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0): number {
  return (
    QUANTITY_TOLERANCE *
    Math.max(1, Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d), Math.abs(e), Math.abs(f), Math.abs(g), Math.abs(h))
  );
}


function profileById(
  definitions: EconomyDefinitions,
): Map<number, ProfessionDef> {
  return new Map(definitions.professions.map((profession) => [profession.id, profession]));
}

function definitionById(
  definitions: EconomyDefinitions,
): Map<number, BuildingDef> {
  return new Map(definitions.buildings.map((definition) => [definition.id, definition]));
}

function inputQuantity(
  definition: BuildingDef,
  goodId: number,
): number {
  const input = definition.inputs.find((candidate) => candidate.goodId === goodId);
  return input?.quantityPerThroughputUnit ?? 0;
}

/**
 * P5b (D-146): whether a building may buy `goodId` — a recipe input, an optional
 * input (fertiliser) or a maintenance good — and in which role.
 */
export function purchaseRole(
  definition: BuildingDef,
  goodId: number,
): "input" | "optional" | "maintenance" | null {
  if (inputQuantity(definition, goodId) > 0) return "input";
  if ((definition.optionalInputs ?? []).some((item) => item.goodId === goodId)) return "optional";
  if ((definition.maintenanceInputs ?? []).some((item) => item.goodId === goodId)) return "maintenance";
  return null;
}

/**
 * P1 read-only lookup tables for repeated capacity evaluation (D-116 hot path).
 *
 * Built once from the current world and reused for every building of one phase.
 * The index preserves the iteration orders of the linear scans it replaces
 * (assignments in `world.employment` order, the first owning country in
 * `world.countries` order), so capacity results are bit-identical. It must not be
 * reused after employment, buildings, blocks, or province ownership change.
 */
export interface BuildingCapacityIndex {
  readonly buildingById: ReadonlyMap<number, BuildingInstance>;
  readonly definitionById: ReadonlyMap<number, BuildingDef>;
  readonly professionById: ReadonlyMap<number, ProfessionDef>;
  readonly assignmentsByBuilding: ReadonlyMap<number, readonly EmploymentAssignment[]>;
  readonly blockById: ReadonlyMap<number, World["popBlocks"][number]>;
  readonly ownerByProvince: ReadonlyMap<number, World["countries"][number]>;
  /** P5 (D-143): hectares per level by `landKey(province, land kind)`. */
  readonly landPerLevel: ReadonlyMap<number, number>;
  /** P5: world seed and calendar year of the harvest weather. */
  readonly seed: number;
  readonly harvestYear: number;
  /** P5: harvest weather by province, filled on first use (a pure derived cache). */
  readonly weatherByProvince: Map<number, number>;
}

/**
 * S1 §41 (U1): a strike withdraws hired labour. A province's strike factor f cuts a building's
 * capacity by its hired share h of the jobs: 1 − (1 − f) × h, so a family farm or workshop worked
 * by its own household (self-employed professions: the subsistence and owner-operator roles) keeps
 * working, and a factory of hired hands stops by the whole of the factor. Before, every building of
 * a striking province lost half its output, the family farms too, and hunger fed itself through the
 * strikes (plan §40.25, §41.6).
 */
function hiredStrikeFactor(
  factor: number,
  required: readonly { readonly professionId: number; readonly requiredWorkers: number }[],
  index: BuildingCapacityIndex,
): number {
  if (!(factor < 1)) return factor;
  let hired = 0;
  let all = 0;
  for (const job of required) {
    all += job.requiredWorkers;
    const profession = index.professionById.get(job.professionId);
    const selfEmployed = profession?.roles?.includes("subsistence") === true || profession?.roles?.includes("owner-operator") === true;
    if (!selfEmployed) hired += job.requiredWorkers;
  }
  const share = all > 0 ? hired / all : 1;
  return 1 - (1 - factor) * share;
}

/** Build the capacity lookup tables for the current world state. */
export function buildBuildingCapacityIndex(
  world: World,
  definitions: EconomyDefinitions,
): BuildingCapacityIndex {
  const buildingById = new Map<number, BuildingInstance>();
  for (const building of world.buildings) {
    if (!buildingById.has(building.id)) buildingById.set(building.id, building);
  }
  const assignmentsByBuilding = new Map<number, EmploymentAssignment[]>();
  for (const assignment of world.employment) {
    const list = assignmentsByBuilding.get(assignment.buildingInstanceId);
    if (list === undefined) assignmentsByBuilding.set(assignment.buildingInstanceId, [assignment]);
    else list.push(assignment);
  }
  const blockById = new Map<number, World["popBlocks"][number]>();
  for (const block of world.popBlocks) {
    if (!blockById.has(block.id)) blockById.set(block.id, block);
  }
  const ownerByProvince = new Map<number, World["countries"][number]>();
  const countryById = new Map(world.countries.map((country) => [country.id, country]));
  for (const [provinceId, countryId] of buildProvinceOwnerMap(world)) {
    const country = countryById.get(countryId);
    if (country !== undefined) ownerByProvince.set(provinceId, country);
  }
  const definitionsById = definitionById(definitions);
  return {
    buildingById,
    definitionById: definitionsById,
    professionById: profileById(definitions),
    assignmentsByBuilding,
    blockById,
    ownerByProvince,
    landPerLevel: landPerLevelByProvince(world, definitionsById),
    seed: world.seed,
    harvestYear: harvestYearOf(world.dayIndex),
    weatherByProvince: new Map(),
  };
}

/**
 * P5 (D-143 §1): the land, labour and weather terms of a land-using building, or 1
 * for every other building. Returns the multiplier that replaces the linear staffing
 * ratio: staffing^labourElasticity × land factor × harvest weather.
 */
function farmFactor(
  index: BuildingCapacityIndex,
  building: BuildingInstance,
  use: LandUse,
  staffingRatio: number,
): number {
  if (!(staffingRatio > 0)) return 0;
  const land = farmLandFactor(index.landPerLevel.get(landKey(building.provinceId, use)) ?? 0);
  if (!(land > 0)) return 0;
  let weather = index.weatherByProvince.get(building.provinceId);
  if (weather === undefined) {
    weather = harvestWeatherFactor(index.seed, building.provinceId, index.harvestYear);
    index.weatherByProvince.set(building.provinceId, weather);
  }
  return staffingRatio ** FARM_LABOUR_ELASTICITY * land * weather;
}

const NO_ASSIGNMENTS: readonly EmploymentAssignment[] = [];

/**
 * D-160: the workers of `professionId` among `assignments`, summed from 0 in assignment order
 * (the former per-profession running sums).
 */
function assignedWorkersOf(assignments: readonly EmploymentAssignment[], professionId: number): number {
  let workers = 0;
  let found = false;
  for (let item = 0; item < assignments.length; item += 1) {
    const assignment = assignments[item] as EmploymentAssignment;
    if (assignment.professionId !== professionId) continue;
    workers = found ? workers + assignment.workers : 0 + assignment.workers;
    found = true;
  }
  return workers;
}

/** D-160: whether assignment `item` is the first of its profession (first-assignment order). */
function firstOfProfession(assignments: readonly EmploymentAssignment[], item: number): boolean {
  const professionId = (assignments[item] as EmploymentAssignment).professionId;
  for (let earlier = 0; earlier < item; earlier += 1) {
    if ((assignments[earlier] as EmploymentAssignment).professionId === professionId) return false;
  }
  return true;
}

/**
 * Compute a building's capacity and desired inputs from current staffing.
 *
 * Callers evaluating many buildings against one unchanged state pass an `index`
 * from `buildBuildingCapacityIndex`; otherwise one is built for this call.
 */
export function computeBuildingCapacity(
  world: World,
  definitions: EconomyDefinitions,
  buildingId: number,
  index: BuildingCapacityIndex = buildBuildingCapacityIndex(world, definitions),
): BuildingCapacityResult {
  const building = index.buildingById.get(buildingId);
  if (building === undefined) throw new RangeError(`unknown building ${String(buildingId)}`);
  const definition = index.definitionById.get(building.definitionId);
  if (definition === undefined) {
    throw new RangeError(`building ${String(building.id)} has no definition`);
  }
  const professions = index.professionById;
  const assignments = index.assignmentsByBuilding.get(building.id) ?? NO_ASSIGNMENTS;
  // D-158: workers by profession in first-assignment order (the former map's order); the same
  // sums. D-160: computed by scanning the building's few assignments (`assignedWorkersOf`,
  // `firstOfProfession`) instead of building two arrays and a closure per building.
  let assignedWorkers = 0;
  for (let item = 0; item < assignments.length; item += 1) {
    if (firstOfProfession(assignments, item)) {
      assignedWorkers += assignedWorkersOf(assignments, (assignments[item] as EmploymentAssignment).professionId);
    }
  }
  const requiredWorkersByProfession: { professionId: number; requiredWorkers: number }[] = [];
  for (const job of buildingJobs(definition, building)) {
    const requiredWorkers =
      job.workersPerThroughputUnit *
      definition.referenceThroughputPerDayAtLevelOne *
      building.level *
      building.condition;
    if (requiredWorkers > 0) requiredWorkersByProfession.push({ professionId: job.professionId, requiredWorkers });
  }
  // D-158: sorted only when the jobs are not already in profession order (a job mix always is).
  for (let item = 1; item < requiredWorkersByProfession.length; item += 1) {
    if ((requiredWorkersByProfession[item - 1] as { professionId: number }).professionId > (requiredWorkersByProfession[item] as { professionId: number }).professionId) {
      requiredWorkersByProfession.sort((left, right) => left.professionId - right.professionId);
      break;
    }
  }

  const isProductionBuilding = definition.outputs.length > 0;
  if (!isProductionBuilding || !building.operational) {
    return {
      buildingId: building.id,
      isProductionBuilding,
      operational: building.operational,
      referenceThroughputPerDayAtLevelOne:
        definition.referenceThroughputPerDayAtLevelOne,
      level: building.level,
      condition: building.condition,
      assignedWorkers,
      requiredWorkersByProfession,
      staffingRatio: isProductionBuilding ? 0 : 1,
      productivityFactor: 1,
      capacityTU: 0,
      desiredInputs: [],
    };
  }

  let staffingRatio = 1;
  for (const job of requiredWorkersByProfession) {
    const workers = assignedWorkersOf(assignments, job.professionId);
    const ratio = workers / job.requiredWorkers;
    if (ratio < staffingRatio) staffingRatio = ratio;
  }
  staffingRatio = Math.min(1, Math.max(0, staffingRatio));

  let productivityFactor = 1;
  if (assignedWorkers > 0) {
    let weighted = 0;
    for (let item = 0; item < assignments.length; item += 1) {
      if (!firstOfProfession(assignments, item)) continue;
      const professionId = (assignments[item] as EmploymentAssignment).professionId;
      const workers = assignedWorkersOf(assignments, professionId);
      const profession = professions.get(professionId);
      if (profession === undefined) {
        throw new RangeError(
          `building ${String(building.id)} has an unknown profession ${String(professionId)}`,
        );
      }
      weighted += workers * profession.laborProductivityModifier;
    }
    productivityFactor = weighted / assignedWorkers;
  }

  const owner = index.ownerByProvince.get(building.provinceId);
  // E5: qualification raises effective labour productivity; part-time training time
  // reduces it. Both are weighted over the building's actual assignments.
  let e5LaborFactor = 1;
  if (owner !== undefined && assignedWorkers > 0) {
    let weighted = 0;
    for (const assignment of assignments) {
      const block = index.blockById.get(assignment.popBlockId);
      if (block === undefined) continue;
      weighted +=
        assignment.workers *
        qualificationProductivityFactor(block, owner.labor.trainingParticipation);
    }
    e5LaborFactor = weighted / assignedWorkers;
  }
  const hoursFactor =
    owner === undefined ? 1 : laborHoursFactor(owner, definitions);

  // P5 (D-143): a farm's labour has diminishing returns on its share of the province's
  // land, and its harvest follows the year's weather.
  const staffingTerm =
    definition.landUse === undefined
      ? staffingRatio
      : farmFactor(index, building, definition.landUse, staffingRatio);
  let capacityTU =
    definition.referenceThroughputPerDayAtLevelOne *
    building.level *
    building.condition *
    // P2b (D-135): the plant's technique scales output per staffed throughput unit.
    building.technique *
    staffingTerm *
    productivityFactor *
    e5LaborFactor *
    hoursFactor *
    (owner === undefined ? 1 : hiredStrikeFactor(productionStrikeFactor(world, owner.id, building.provinceId), requiredWorkersByProfession, index));
  if (!Number.isFinite(capacityTU) || capacityTU < 0) {
    throw new RangeError(`building ${String(building.id)} has invalid capacity`);
  }
  // P5b (plan §4.2): an extraction building's output scales with its deposit's
  // quality, and an exhausted deposit yields nothing (so nothing is bought for it).
  if (definition.extracts !== undefined) {
    const deposit = building.depositId === null ? undefined : findDeposit(world, building.depositId);
    if (deposit === undefined) throw new RangeError(`extraction building ${String(building.id)} has no deposit`);
    capacityTU = depositRemaining(deposit) > 0 ? capacityTU * deposit.quality : 0;
  }

  const desiredInputs = sortedByGood(definition.inputs).map((input) => ({
    goodId: input.goodId,
    quantity: input.quantityPerThroughputUnit * capacityTU,
  }));

  return {
    buildingId: building.id,
    isProductionBuilding,
    operational: building.operational,
    referenceThroughputPerDayAtLevelOne:
      definition.referenceThroughputPerDayAtLevelOne,
    level: building.level,
    condition: building.condition,
    assignedWorkers,
    requiredWorkersByProfession,
    staffingRatio,
    productivityFactor,
    capacityTU,
    desiredInputs,
  };
}

/**
 * Derive per-good storage capacity from operational buildings.
 *
 * Provisional M3c rule: a storage contribution is
 * `definition.quantity × level × condition`. This is reversible and makes a
 * partially damaged or lower-level warehouse contribute less capacity.
 * Warehouses provide capacity only; they do not own stock.
 */
export function deriveStorageCapacityByGood(
  world: World,
  definitions: EconomyDefinitions,
  marketId?: number,
): number[] {
  const capacities = new Array<number>(definitions.goods.length).fill(0);
  const definitionsById = definitionById(definitions);
  const market =
    marketId === undefined ? undefined : world.markets.find((candidate) => candidate.id === marketId);
  if (marketId !== undefined && market === undefined) {
    throw new RangeError(`unknown market ${String(marketId)} for storage capacity`);
  }
  const provinceIds = market === undefined ? undefined : new Set(marketProvinceIds(world, market.id));
  for (const building of world.buildings) {
    if (!building.operational) continue;
    if (provinceIds !== undefined && !provinceIds.has(building.provinceId)) continue;
    const definition = definitionsById.get(building.definitionId);
    if (definition === undefined) {
      throw new RangeError(`building ${String(building.id)} has no definition`);
    }
    for (const storage of definition.storageCapacityByGood) {
      const quantity = storage.quantity * building.level * building.condition;
      if (!Number.isFinite(quantity) || quantity < 0) {
        throw new RangeError(`building ${String(building.id)} has invalid storage capacity`);
      }
      capacities[storage.goodId] = (capacities[storage.goodId] ?? 0) + quantity;
    }
  }
  return capacities;
}

function lotKey(goodId: number, ownerBuildingId: number): string {
  return `${String(goodId)}:${String(ownerBuildingId)}`;
}

function assertReservationShape(
  reservation: InputReservation,
  path: string,
): void {
  for (const [name, value] of [
    ["buyerBuildingId", reservation.buyerBuildingId],
    ["marketId", reservation.marketId],
    ["goodId", reservation.goodId],
    ["sellerBuildingId", reservation.sellerBuildingId],
  ] as const) {
    if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
      throw new RangeError(`${path}.${name} must be an unsigned integer`);
    }
  }
  if (!Number.isFinite(reservation.quantity) || !(reservation.quantity > 0)) {
    throw new RangeError(`${path}.quantity must be a finite positive number`);
  }
}

/**
 * Storage overflow on a lot table (D-139; same arithmetic and order as the former
 * map version). Per good, the positive lots in ascending owner order lose the
 * overflow pro rata; the floating residual goes to the last lots with headroom.
 */
/** Ids of the goods that cannot be stored (P5b), cached per definitions object. */
const nonStorableCache = new WeakMap<EconomyDefinitions, ReadonlySet<number>>();
export function nonStorableGoodIds(definitions: EconomyDefinitions): ReadonlySet<number> {
  let ids = nonStorableCache.get(definitions);
  if (ids === undefined) {
    ids = new Set(definitions.goods.filter((good) => good.storable === false).map((good) => good.id));
    nonStorableCache.set(definitions, ids);
  }
  return ids;
}

export function applyOverflowToTable(
  table: LotTable,
  capacityByGood: readonly number[],
  goodCount: number,
  /**
   * P5b (D-146 A4, D-148): goods that cannot be stored. Whatever is left of them is lost
   * in full, including a remainder inside the float tolerance, so no lot of a
   * non-storable good survives the day.
   */
  nonStorableGoods?: ReadonlySet<number>,
  /** D-161: reusable buffers for the per-good slot scratch. */
  scratch?: DayScratch,
): OverflowLoss[] {
  const overflowLosses: OverflowLoss[] = [];
  const ownerCount = table.owners.length;
  // D-160: typed scratch with a fill count (was cleared with `length = 0` per good).
  const slots = scratchI32(scratch, "overflow.slots", ownerCount);
  const amounts = scratchF64(scratch, "overflow.amounts", ownerCount);
  for (let goodId = 0; goodId < goodCount && goodId < table.goodCount; goodId += 1) {
    const base = goodId * ownerCount;
    let slotCount = 0;
    let total = 0;
    for (let slot = 0; slot < ownerCount; slot += 1) {
      const quantity = table.quantity[base + slot] ?? 0;
      if (table.present[base + slot] === 1 && quantity > 0) {
        slots[slotCount] = slot;
        slotCount += 1;
        total += quantity;
      }
    }
    const clearAll = nonStorableGoods !== undefined && nonStorableGoods.has(goodId) && total > 0;
    const capacity = clearAll ? 0 : (capacityByGood[goodId] ?? 0);
    if (!clearAll && total <= capacity + tolerance(total, capacity)) continue;
    const overflow = total - capacity;
    let lost = 0;
    for (let index = 0; index < slotCount; index += 1) {
      const slot = slots[index] ?? 0;
      // A non-storable good loses every lot whole (no proportional rounding).
      const amount = clearAll ? (table.quantity[base + slot] ?? 0) : ((table.quantity[base + slot] ?? 0) * overflow) / total;
      amounts[index] = amount;
      lost += amount;
    }
    let residual = clearAll ? 0 : overflow - lost;
    for (let index = slotCount - 1; index >= 0 && residual > tolerance(residual); index -= 1) {
      const quantity = table.quantity[base + (slots[index] ?? 0)] ?? 0;
      const headroom = quantity - (amounts[index] ?? 0);
      if (headroom <= 0) continue;
      const amount = Math.min(headroom, residual);
      amounts[index] = (amounts[index] ?? 0) + amount;
      residual -= amount;
    }
    if (residual > tolerance(residual)) {
      throw new RangeError(`unable to allocate overflow loss for good ${String(goodId)}`);
    }
    for (let index = 0; index < slotCount; index += 1) {
      let amount = amounts[index] ?? 0;
      if (!(amount > 0)) continue;
      const slot = slots[index] ?? 0;
      const cell = base + slot;
      const quantity = table.quantity[cell] ?? 0;
      let remaining = quantity - amount;
      const owner = table.owners[slot] ?? 0;
      if (remaining < -tolerance(quantity, amount)) {
        throw new RangeError(`overflow loss makes lot ${lotKey(goodId, owner)} negative`);
      }
      // P5 (D-143 §5): a proportional cut repeated every day shrinks a lot that never
      // sells geometrically, into subnormal quantities whose price × quantity is 0 (the
      // P4 century run failed settlement on such a lot in 1917). A lot that would be
      // left below the quantity tolerance is lost whole; the dust is part of the
      // recorded loss, so the inventory identity still holds exactly.
      if (remaining > 0 && remaining < QUANTITY_TOLERANCE) {
        amount = quantity;
        remaining = 0;
      }
      if (remaining <= 0) {
        table.present[cell] = 0;
        table.quantity[cell] = 0;
      } else {
        table.quantity[cell] = remaining;
      }
      overflowLosses.push({ goodId, ownerBuildingId: owner, quantity: amount });
    }
  }
  return overflowLosses;
}

/** Storage capacity of one market, from the day lookups when available (D-139). */
export function storageCapacityOf(
  world: World,
  definitions: EconomyDefinitions,
  marketId: number,
  lookups: ProductionLookups | undefined,
): readonly number[] {
  return lookups?.storageCapacityOf !== undefined
    ? lookups.storageCapacityOf(marketId)
    : deriveStorageCapacityByGood(world, definitions, marketId);
}

/**
 * Apply final storage overflow to the market's current lots. M3d calls this
 * after Pass B; M3c's default production phase calls it internally.
 */
export function applyOverflowLosses(
  world: World,
  definitions: EconomyDefinitions,
  marketId?: number,
  options: ProductionPhaseOptions = {},
): OverflowLoss[] {
  if (options.validateWorld !== false) assertValidWorldForTick(world);
  // Staged mode: the integrated day validated the definitions once at its start.
  if (options.validateWorld !== false) assertValidEconomyDefinitions(definitions);
  const market =
    marketId === undefined
      ? world.markets[0]
      : world.markets.find((candidate) => candidate.id === marketId);
  if (market === undefined) throw new RangeError("M3 overflow requires a market");
  const table = lotTableFromLots(market.stockLots, [], definitions.goods.length);
  const capacityByGood = storageCapacityOf(world, definitions, market.id, options.lookups);
  const losses = applyOverflowToTable(table, capacityByGood, definitions.goods.length, nonStorableGoodIds(definitions));
  const canonicalLots = lotTableToLots(table);
  if (options.validateWorld !== false) {
    const candidateWorld: World = {
      ...world,
      markets: world.markets.map((candidate) =>
        candidate.id === market.id ? { ...candidate, stockLots: canonicalLots } : candidate,
      ),
    };
    assertValidWorldForTick(candidateWorld);
  }
  market.stockLots = canonicalLots;
  // Already in (good, owner) order: goods ascending, owners ascending within a good.
  return losses;
}

/**
 * Input reservations in columns (D-139), in reservation order. The market day hands
 * these to production without building one object per reservation.
 */
export interface ReservationColumns {
  /** D-160: arrays or typed arrays (the market day passes typed columns). */
  readonly buyer: ArrayLike<number>;
  readonly good: ArrayLike<number>;
  readonly seller: ArrayLike<number>;
  readonly quantity: ArrayLike<number>;
}

/** Reservation uses in columns, in (buyer, good, seller) order. */
export interface ReservationUseColumns {
  readonly buyer: number[];
  readonly good: number[];
  readonly seller: number[];
  readonly reserved: number[];
  readonly used: number[];
}

/** What `runProductionCore` returns besides the market's new lots. */
export interface ProductionCoreResult {
  /** Full detail (D-160: empty when the call does not build objects). */
  readonly buildings: BuildingProductionResult[];
  /** D-160: every building's result in typed columns. */
  readonly columns: ProductionBuildingColumns;
  readonly uses: ReservationUseColumns;
  readonly inventory: InventoryFlow[];
  readonly overflowLosses: OverflowLoss[];
  /** The market's lots after production (and overflow when applied). */
  readonly lots: LotTable;
}

/**
 * The M3c production phase on columns (D-139). The checks, their order and messages,
 * and every floating operation are those of the former object/map implementation;
 * `runProductionPhase` and the M3d market day both run it. `opening` is the market's
 * opening lot table and is not changed.
 */
/** S1 §41 (R3): a recipe's output value per throughput unit at the given prices, RUSD/TU. */
function recipeOutputValue(definition: BuildingDef, prices: readonly number[]): number {
  let value = 0;
  for (const output of definition.outputs) value += output.quantityPerThroughputUnit * (prices[output.goodId] ?? 0);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function runProductionCore(
  world: World,
  definitions: EconomyDefinitions,
  market: World["markets"][number],
  lookups: ProductionLookups,
  opening: LotTable,
  reservations: ReservationColumns,
  applyOverflow: boolean,
  /**
   * P5b (D-146 A4): production waves. When given, only these buildings produce in this
   * call (the others are left untouched); absent, every building of the market does.
   */
  onlyBuildings?: ReadonlySet<number>,
  /**
   * D-158: the reservations were made by the same market day from its own lots, so their
   * reference and lot checks are skipped (the over-reservation check stays).
   */
  trustedReservations = false,
  /**
   * D-160: build the per-building result objects (`buildings`); the typed `columns` are always
   * written. The market day passes false outside full detail.
   */
  buildObjects = true,
  /**
   * D-161: reusable buffers for the reservation tables and the returned lot table, whose
   * cells are a view of the slot `lotsSlot` (valid until that slot is requested again; the
   * market day gives each production wave its own). Absent, everything is allocated.
   */
  scratch?: DayScratch,
  lotsSlot = "production.lots",
): ProductionCoreResult {
  const marketProvinceIdSet: ReadonlySet<number> =
    lookups.provinceIdsByMarket.get(market.id) ?? new Set(marketProvinceIds(world, market.id));
  const provinceOwners = lookups.provinceOwners;
  const buildingById = lookups.buildingById;
  const definitionsById = lookups.definitionById ?? definitionById(definitions);
  const goods = definitions.goods;
  const goodCount = goods.length;
  const goodKnown = new Uint8Array(goodCount);
  for (const good of goods) if (Number.isInteger(good.id) && good.id >= 0 && good.id < goodCount) goodKnown[good.id] = 1;
  // P5b: a second production wave starts from the first wave's lots, not the market's.
  const openingByGood =
    onlyBuildings === undefined ? deriveStockByGood(market, goodCount) : stockByGoodOfTable(opening, goodCount);
  const ownerCount = opening.owners.length;
  const buildingIds = lookups.buildingIdsByMarket.get(market.id) ?? [];
  // Buyer slots: the market's buildings in ascending id order.
  const buyerSlot = new Map<number, number>();
  for (let slot = 0; slot < buildingIds.length; slot += 1) buyerSlot.set(buildingIds[slot] ?? 0, slot);

  const count = reservations.buyer.length;
  // D-136: reservations are differences of cumulative interval ends (D-133), so the
  // lot checks' tolerance scales with the good's reserved total.
  const reservedByGood = new Float64Array(goodCount);
  for (let index = 0; index < count; index += 1) {
    const goodId = reservations.good[index] ?? 0;
    if (goodId >= 0 && goodId < goodCount) {
      reservedByGood[goodId] = (reservedByGood[goodId] ?? 0) + (reservations.quantity[index] ?? 0);
    }
  }
  const reservedByLot = scratchF64(scratch, "production.reservedByLot", goodCount * ownerCount);
  const reservedByBuyerGood = scratchF64(scratch, "production.reservedByBuyerGood", buildingIds.length * goodCount);
  // Reservations of each (buyer, good) as a linked list in reservation order.
  const groupHead = scratchI32(scratch, "production.groupHead", buildingIds.length * goodCount, -1);
  const groupTail = scratchI32(scratch, "production.groupTail", buildingIds.length * goodCount, -1);
  const groupNext = scratchI32(scratch, "production.groupNext", count, -1);
  const reservationKeys = new Set<number>();
  for (let index = 0; index < count; index += 1) {
    const buyerId = reservations.buyer[index] ?? 0;
    const goodId = reservations.good[index] ?? 0;
    const sellerId = reservations.seller[index] ?? 0;
    const quantity = reservations.quantity[index] ?? 0;
    if (trustedReservations) {
      const sellerSlot = opening.slotOf.get(sellerId);
      const cell = sellerSlot === undefined ? -1 : goodId * ownerCount + sellerSlot;
      const slot = buyerSlot.get(buyerId) ?? -1;
      if (cell < 0 || slot < 0) throw new RangeError(`${reservationPath(index)} references an unknown lot or buyer`);
      const lotQuantity = opening.quantity[cell] ?? 0;
      const reserved = (reservedByLot[cell] ?? 0) + quantity;
      if (reserved > lotQuantity + tolerance(lotQuantity, reserved, reservedByGood[goodId] ?? 0)) {
        throw new RangeError(`${reservationPath(index)} over-reserves seller lot ${lotKey(goodId, sellerId)}`);
      }
      reservedByLot[cell] = reserved;
      const group = slot * goodCount + goodId;
      reservedByBuyerGood[group] = (reservedByBuyerGood[group] ?? 0) + quantity;
      if (groupHead[group] === -1) groupHead[group] = index;
      else groupNext[groupTail[group] ?? 0] = index;
      groupTail[group] = index;
      continue;
    }
    if (!(goodId >= 0 && goodId < goodCount && goodKnown[goodId] === 1)) {
      throw new RangeError(`${reservationPath(index)}.goodId references an unknown good`);
    }
    const buyer = buildingById.get(buyerId);
    if (buyer === undefined) {
      throw new RangeError(`${reservationPath(index)} references an unknown buyer building`);
    }
    if (!buyer.operational) {
      throw new RangeError(`${reservationPath(index)} references a non-operational buyer building`);
    }
    const buyerDefinition = definitionsById.get(buyer.definitionId);
    if (buyerDefinition === undefined) {
      throw new RangeError(`${reservationPath(index)} buyer has no definition`);
    }
    // S1 F1: a warehouse reserves maintenance only; a shipper reserves freight services.
    const role = purchaseRole(buyerDefinition, goodId) ?? (goodId === freightGoodId(definitions) ? "freight" : null);
    if (buyerDefinition.outputs.length === 0 && role !== "maintenance") {
      throw new RangeError(`${reservationPath(index)} buyer has no production recipe`);
    }
    if (role === null) {
      throw new RangeError(`${reservationPath(index)}.goodId is not an input of the buyer recipe`);
    }
    if (!marketProvinceIdSet.has(buyer.provinceId)) {
      throw new RangeError(`${reservationPath(index)} buyer building is outside the market`);
    }
    const seller = buildingById.get(sellerId);
    if (seller === undefined) {
      throw new RangeError(`${reservationPath(index)} references an unknown seller building`);
    }
    if (!marketProvinceIdSet.has(seller.provinceId)) {
      // E6a: an imported lot is owned by a building in another market. The opening
      // lot existence check below is the real guard; a foreign owner is legitimate
      // only when trade is enabled (D-079 §8).
      if (!world.trade.enabled) {
        throw new RangeError(`${reservationPath(index)} seller building is outside the market`);
      }
      if (!seller.operational) {
        throw new RangeError(`${reservationPath(index)} seller building is not operational`);
      }
    }
    const sellerSlot = opening.slotOf.get(sellerId);
    const cell = sellerSlot === undefined ? -1 : goodId * ownerCount + sellerSlot;
    if (cell < 0 || opening.present[cell] !== 1) {
      throw new RangeError(`${reservationPath(index)} references a seller lot that does not exist on opening inventory`);
    }
    const lotQuantity = opening.quantity[cell] ?? 0;
    const slot = buyerSlot.get(buyerId) ?? -1;
    if (slot < 0) throw new RangeError(`${reservationPath(index)} buyer building is outside the market`);
    const duplicateKey = (slot * goodCount + goodId) * ownerCount + (sellerSlot ?? 0);
    if (reservationKeys.has(duplicateKey)) {
      throw new RangeError(`${reservationPath(index)} duplicates a buyer/good/seller reservation`);
    }
    reservationKeys.add(duplicateKey);
    const reserved = (reservedByLot[cell] ?? 0) + quantity;
    if (reserved > lotQuantity + tolerance(lotQuantity, reserved, reservedByGood[goodId] ?? 0)) {
      throw new RangeError(`${reservationPath(index)} over-reserves seller lot ${lotKey(goodId, sellerId)}`);
    }
    reservedByLot[cell] = reserved;
    const group = slot * goodCount + goodId;
    reservedByBuyerGood[group] = (reservedByBuyerGood[group] ?? 0) + quantity;
    if (groupHead[group] === -1) groupHead[group] = index;
    else groupNext[groupTail[group] ?? 0] = index;
    groupTail[group] = index;
  }

  const productionByGood = new Array<number>(goodCount).fill(0);
  const usedByGood = new Array<number>(goodCount).fill(0);
  // D-160: per-building results in typed columns (objects from them in full detail only).
  const resultColumns = createProductionColumns(buildingIds.length);
  const uses: ReservationUseColumns = { buyer: [], good: [], seller: [], reserved: [], used: [] };
  const next = copyLotTable(opening, scratch, lotsSlot);
  // P5b (plan §4.2): stock left in each deposit for today's extraction, in building
  // order; the day commits the takings through `extractFromDeposit`.
  const depositLeft = new Map<number, number>();
  // P5b (C-12): river flow left today for each province's hydro stations, in building
  // order. A province's stations all sit in its market and produce in the same wave (their
  // output cannot be stored), so one call sees all of them.
  const hydroLeft = new Map<number, number>();

  const freightGood = freightGoodId(definitions);
  /**
   * Use `used` of a buyer's reservations of one good (the group's lots in reservation
   * order, pro rata; whole when `used` covers the group), record each use for payment,
   * take it from the seller lots and count it in the good's use. Returns what was used.
   */
  /**
   * Take a reservation's use from its seller's lot and return what was taken. A lot that
   * reaches zero is removed (a slightly negative remainder, inside the tolerance, counts as
   * zero).
   *
   * S1 Q52: reservations may over-reserve a lot by float dust (the over-reservation check's
   * tolerance), so earlier buyers can empty and remove a lot that a later reservation still
   * names. Such a reservation takes nothing when its use is within float tolerance of zero,
   * `QUANTITY_TOLERANCE × max(1, use)`: that much was already taken, inside the same
   * tolerance, when the lot was emptied. Its reservation is released whole. A larger use of a
   * missing lot is an error. Units: the good's units; no coefficient beyond QUANTITY_TOLERANCE.
   */
  const takeFromSellerLot = (goodId: number, sellerId: number, wanted: number): number => {
    const cell = goodId * ownerCount + (next.slotOf.get(sellerId) ?? 0);
    if (next.present[cell] !== 1) {
      if (wanted <= tolerance(wanted)) return 0;
      throw new RangeError(`missing seller lot ${lotKey(goodId, sellerId)}`);
    }
    const current = next.quantity[cell] ?? 0;
    const remaining = current - wanted;
    if (remaining < -tolerance(current, wanted, reservedByGood[goodId] ?? 0)) {
      throw new RangeError(`seller lot ${lotKey(goodId, sellerId)} would become negative`);
    }
    if (remaining <= 0) {
      next.present[cell] = 0;
      next.quantity[cell] = 0;
    } else {
      next.quantity[cell] = remaining;
    }
    return wanted;
  };

  const consumeReserved = (buyerId: number, buyerIndex: number, goodId: number, used: number): number => {
    const group = buyerIndex * goodCount + goodId;
    let actualUsed = 0;
    const head = groupHead[group] ?? -1;
    if (head >= 0) {
      let totalReserved = 0;
      for (let item = head; item >= 0; item = groupNext[item] ?? -1) totalReserved += reservations.quantity[item] ?? 0;
      for (let item = head; item >= 0; item = groupNext[item] ?? -1) {
        const quantity = reservations.quantity[item] ?? 0;
        const sellerId = reservations.seller[item] ?? 0;
        let reservationUsed: number;
        if (used <= tolerance(totalReserved)) reservationUsed = 0;
        else if (used >= totalReserved - tolerance(totalReserved, used)) reservationUsed = quantity;
        else reservationUsed = (used * quantity) / totalReserved;
        reservationUsed = takeFromSellerLot(goodId, sellerId, Math.min(quantity, Math.max(0, reservationUsed)));
        actualUsed += reservationUsed;
        uses.buyer.push(buyerId);
        uses.good.push(goodId);
        uses.seller.push(sellerId);
        uses.reserved.push(quantity);
        uses.used.push(reservationUsed);
      }
    }
    usedByGood[goodId] = (usedByGood[goodId] ?? 0) + actualUsed;
    return actualUsed;
  };

  for (let buyerIndex = 0; buyerIndex < buildingIds.length; buyerIndex += 1) {
    const buildingId = buildingIds[buyerIndex] ?? 0;
    if (onlyBuildings !== undefined && !onlyBuildings.has(buildingId)) continue;
    const building = buildingById.get(buildingId);
    if (building === undefined) throw new RangeError(`unknown building ${String(buildingId)}`);
    const definition = definitionsById.get(building.definitionId);
    if (definition === undefined) throw new RangeError(`building ${String(building.id)} has no definition`);
    const capacity = lookups.capacityOf(building.id);
    if (!capacity.isProductionBuilding) {
      // S1 F1: a building with no recipe (a warehouse) buys maintenance only; its
      // reservations are used whole. It has no production row.
      for (const purchase of lookups.extraPurchasesOf?.(definition) ?? extraPurchaseSpecs(definition)) {
        const reserved = reservedByBuyerGood[buyerIndex * goodCount + purchase.goodId] ?? 0;
        if (reserved > 0) consumeReserved(building.id, buyerIndex, purchase.goodId, reserved);
      }
      continue;
    }

    // S1 F2: the day's supply response limits throughput before inputs, deposit and river.
    let executedTU = capacity.capacityTU * (lookups.utilisationOf?.(building.id) ?? 1);
    const sortedInputs = sortedByGood(definition.inputs);
    // S1 §41 (R3): a supply, an input worth under MINOR_INPUT_VALUE_SHARE of the recipe's output
    // at the market's prices, does not set the throughput: a shop does not close for want of a
    // sheet of paper. It is used as far as it was bought.
    const minorBelow = MINOR_INPUT_VALUE_SHARE * recipeOutputValue(definition, market.priceRUSD);
    const isSupply = (input: { readonly goodId: number; readonly quantityPerThroughputUnit: number }): boolean =>
      minorBelow > 0 && input.quantityPerThroughputUnit * (market.priceRUSD[input.goodId] ?? 0) < minorBelow;
    for (const input of sortedInputs) {
      if (isSupply(input)) continue;
      const reserved = reservedByBuyerGood[buyerIndex * goodCount + input.goodId] ?? 0;
      const fromInput = reserved / input.quantityPerThroughputUnit;
      if (fromInput < executedTU) executedTU = fromInput;
    }
    if (!Number.isFinite(executedTU) || executedTU < 0) {
      throw new RangeError(`building ${String(building.id)} has invalid executed throughput`);
    }
    // P5b: an extraction building takes no more than its deposit has left today.
    const ownerIdForTechnology = provinceOwners.get(building.provinceId);
    const ownerForTechnology =
      ownerIdForTechnology === undefined ? undefined : lookups.countryById.get(ownerIdForTechnology);
    const technologyFactor =
      ownerForTechnology === undefined
        ? 1
        : lookups.technologyFactor !== undefined
          ? lookups.technologyFactor(ownerForTechnology, definition.sector)
          : technologyProductivityFactor(ownerForTechnology, definitions, definition.sector);
    let extraction: { depositId: number; quantity: number } | undefined;
    if (definition.extracts !== undefined && building.depositId !== null) {
      const depositId = building.depositId;
      let left = depositLeft.get(depositId);
      if (left === undefined) {
        const deposit = findDeposit(world, depositId);
        left = deposit === undefined ? 0 : depositRemaining(deposit);
      }
      const extractedPerTU = (definition.outputs[0]?.quantityPerThroughputUnit ?? 0) * technologyFactor;
      if (extractedPerTU * executedTU > left) executedTU = extractedPerTU > 0 ? left / extractedPerTU : 0;
      // The last day of a deposit takes exactly what is left.
      const quantity = executedTU * extractedPerTU >= left ? left : executedTU * extractedPerTU;
      depositLeft.set(depositId, left - quantity);
      extraction = { depositId, quantity };
    }
    // P5b (C-12): hydro stations share their province's daily flow (nothing is depleted).
    if (definition.usesHydroPotential === true) {
      let left = hydroLeft.get(building.provinceId);
      if (left === undefined) {
        const province = world.provinceEconomies.find((entry) => entry.id === building.provinceId);
        left = province === undefined ? 0 : hydroCapacityPerDay(province);
      }
      const generatedPerTU = (definition.outputs[0]?.quantityPerThroughputUnit ?? 0) * technologyFactor;
      if (generatedPerTU * executedTU > left) executedTU = generatedPerTU > 0 ? left / generatedPerTU : 0;
      hydroLeft.set(building.provinceId, Math.max(0, left - generatedPerTU * executedTU));
    }

    for (const input of sortedInputs) {
      const group = buyerIndex * goodCount + input.goodId;
      const reserved = reservedByBuyerGood[group] ?? 0;
      let used = input.quantityPerThroughputUnit * executedTU;
      if (used > reserved + tolerance(reserved, used) && !isSupply(input)) {
        throw new RangeError(`building ${String(building.id)} input use exceeds reservation`);
      }
      if (used > reserved) used = reserved;

      let actualUsed = used;
      const head = groupHead[group] ?? -1;
      if (head >= 0) {
        let totalReserved = 0;
        for (let item = head; item >= 0; item = groupNext[item] ?? -1) totalReserved += reservations.quantity[item] ?? 0;
        // A use inside the float tolerance of the reservation takes nothing from any lot
        // (below), so it is nothing in total too (P5b: a recipe whose other input ran out).
        if (used <= tolerance(totalReserved)) used = 0;
        actualUsed = 0;
        for (let item = head; item >= 0; item = groupNext[item] ?? -1) {
          const quantity = reservations.quantity[item] ?? 0;
          const sellerId = reservations.seller[item] ?? 0;
          let reservationUsed: number;
          if (used <= tolerance(totalReserved)) reservationUsed = 0;
          else if (used >= totalReserved - tolerance(totalReserved, used)) reservationUsed = quantity;
          else reservationUsed = (used * quantity) / totalReserved;
          reservationUsed = takeFromSellerLot(
            input.goodId,
            sellerId,
            Math.min(quantity, Math.max(0, reservationUsed)),
          );
          actualUsed += reservationUsed;
          uses.buyer.push(building.id);
          uses.good.push(input.goodId);
          uses.seller.push(sellerId);
          uses.reserved.push(quantity);
          uses.used.push(reservationUsed);
        }
        if (Math.abs(actualUsed - used) > tolerance(used, actualUsed)) {
          throw new RangeError(`reservation use does not reconcile for ${String(building.id)}:${String(input.goodId)}`);
        }
      }
      const actualReleased = Math.max(0, reserved - actualUsed);
      pushProductionInput(resultColumns, input.goodId, reserved, actualUsed, actualReleased);
      usedByGood[input.goodId] = (usedByGood[input.goodId] ?? 0) + actualUsed;
    }

    // P5b (D-146): optional inputs raise output with their fill; maintenance goods are
    // consumed whole. Both are paid for as used, like recipe inputs.
    let optionalFactor = 1;
    // D-160: the definition's specs, sorted once per day (were a list sorted per building).
    const extraPurchases = lookups.extraPurchasesOf?.(definition) ?? extraPurchaseSpecs(definition);
    for (const purchase of extraPurchases) {
      const wanted =
        purchase.perThroughputUnit === null ? Number.POSITIVE_INFINITY : purchase.perThroughputUnit * executedTU;
      const reserved = reservedByBuyerGood[buyerIndex * goodCount + purchase.goodId] ?? 0;
      const used = Math.min(reserved, wanted);
      if (purchase.elasticity > 0) {
        const fill = wanted > 0 ? Math.min(1, used / wanted) : 1;
        optionalFactor *= 1 - purchase.elasticity + purchase.elasticity * fill;
      }
      const actualUsed = consumeReserved(building.id, buyerIndex, purchase.goodId, used);
      pushProductionInput(resultColumns, purchase.goodId, reserved, actualUsed, Math.max(0, reserved - actualUsed));
    }
    // S1 F1: freight owed, bought as transport services by a shipper whose definition does
    // not otherwise buy them, is used whole (a service bought for yesterday's dispatches).
    if (freightGood !== null && purchaseRole(definition, freightGood) === null) {
      const reserved = reservedByBuyerGood[buyerIndex * goodCount + freightGood] ?? 0;
      if (reserved > 0) {
        const actualUsed = consumeReserved(building.id, buyerIndex, freightGood, reserved);
        pushProductionInput(resultColumns, freightGood, reserved, actualUsed, Math.max(0, reserved - actualUsed));
      }
    }

    const sortedOutputs = sortedByGood(definition.outputs);
    // M9 technology: researched sector productivity increases physical output from
    // the same executed throughput (and therefore the same inputs). It does not
    // change capacity, prices, or the input recipe. (`technologyFactor` above.)
    const producerSlot = next.slotOf.get(building.id) ?? -1;
    const keptRow = lookups.ownConsumption?.byBuilding.get(building.id);
    for (const output of sortedOutputs) {
      // The extracted good is exactly what left the deposit; optional inputs scale the rest.
      const produced =
        extraction !== undefined && output === definition.outputs[0]
          ? extraction.quantity
          : output.quantityPerThroughputUnit * executedTU * technologyFactor * optionalFactor;
      if (!Number.isFinite(produced) || produced < 0) {
        throw new RangeError(`building ${String(building.id)} produced an invalid output quantity`);
      }
      // P5 (D-143 §2): the owner household's kept food never reaches the lot. The plan
      // was computed from this same capacity, so it never exceeds the output.
      const kept = keptRow === undefined ? 0 : (keptRow[output.goodId] ?? 0);
      if (kept > produced + tolerance(produced, kept)) {
        throw new RangeError(`building ${String(building.id)} keeps more than it produced`);
      }
      const quantity = kept > 0 ? Math.max(0, produced - kept) : produced;
      if (kept > 0) pushProductionOutput(resultColumns, output.goodId, quantity, kept);
      if (quantity > 0) {
        if (!(kept > 0)) pushProductionOutput(resultColumns, output.goodId, quantity, 0);
        productionByGood[output.goodId] = (productionByGood[output.goodId] ?? 0) + quantity;
        if (producerSlot < 0) throw new RangeError(`building ${String(building.id)} has no lot slot`);
        const cell = output.goodId * ownerCount + producerSlot;
        if (next.present[cell] === 1) {
          next.quantity[cell] = (next.quantity[cell] ?? 0) + quantity;
        } else {
          next.present[cell] = 1;
          next.quantity[cell] = 0 + quantity;
        }
      }
    }

    pushProductionRow(
      resultColumns,
      building.id,
      capacity.capacityTU,
      executedTU,
      capacity.staffingRatio,
      capacity.productivityFactor,
      extraction === undefined ? -1 : extraction.depositId,
      extraction === undefined ? 0 : extraction.quantity,
    );
  }

  const capacityByGood = applyOverflow
    ? storageCapacityOf(world, definitions, market.id, lookups)
    : new Array<number>(goodCount).fill(0);
  const overflowLosses = applyOverflow
    ? applyOverflowToTable(next, capacityByGood, goodCount, nonStorableGoodIds(definitions))
    : [];
  const lossByGood = new Array<number>(goodCount).fill(0);
  for (const loss of overflowLosses) {
    lossByGood[loss.goodId] = (lossByGood[loss.goodId] ?? 0) + loss.quantity;
  }

  const closingByGood = new Array<number>(goodCount).fill(0);
  for (let goodId = 0; goodId < goodCount; goodId += 1) {
    const base = goodId * ownerCount;
    let closing = 0;
    for (let slot = 0; slot < ownerCount; slot += 1) {
      if (next.present[base + slot] === 1) closing += next.quantity[base + slot] ?? 0;
    }
    closingByGood[goodId] = closing;
  }

  const inventory: InventoryFlow[] = goods.map((good) => {
    const goodId = good.id;
    const openingStock = openingByGood[goodId] ?? 0;
    const production = productionByGood[goodId] ?? 0;
    const used = usedByGood[goodId] ?? 0;
    const loss = lossByGood[goodId] ?? 0;
    const closing = closingByGood[goodId] ?? 0;
    const expected = openingStock + production - used - loss;
    // Scale by the gross physical terms so large-population cancellation does not
    // masquerade as a conservation failure.
    if (
      Math.abs(expected - closing) >
      tolerance(openingStock, production, used, loss, expected, closing)
    ) {
      throw new RangeError(
        `inventory conservation failed for good ${String(goodId)}: ${String(expected)} != ${String(closing)}`,
      );
    }
    return {
      goodId,
      openingStock,
      production,
      usedAsInput: used,
      recordedLoss: loss,
      closingStock: closing,
    };
  });

  const columns = finishProductionColumns(resultColumns);
  return {
    buildings: buildObjects ? productionBuildingObjects(columns) : [],
    columns,
    uses,
    inventory,
    overflowLosses,
    lots: next,
  };
}

/** D-160: the message path of reservation `index`. */
function reservationPath(index: number): string {
  return `inputReservations[${String(index)}]`;
}

/**
 * D-160: a building definition's optional inputs then maintenance goods, stably sorted by good
 * (the order the former per-building list was sorted in). `perThroughputUnit` is null for a
 * maintenance good, which is wanted whole.
 */
export interface ExtraPurchaseSpec {
  readonly goodId: number;
  readonly perThroughputUnit: number | null;
  readonly elasticity: number;
}

const NO_EXTRA_PURCHASE_SPECS: readonly ExtraPurchaseSpec[] = [];

/** D-160: `ExtraPurchaseSpec`s of a definition (empty when it has neither kind). */
export function extraPurchaseSpecs(definition: BuildingDef): readonly ExtraPurchaseSpec[] {
  if ((definition.optionalInputs?.length ?? 0) + (definition.maintenanceInputs?.length ?? 0) === 0) {
    return NO_EXTRA_PURCHASE_SPECS;
  }
  const specs: ExtraPurchaseSpec[] = [];
  for (const item of definition.optionalInputs ?? []) {
    specs.push({ goodId: item.goodId, perThroughputUnit: item.quantityPerThroughputUnit, elasticity: item.outputElasticity });
  }
  for (const item of definition.maintenanceInputs ?? []) {
    specs.push({ goodId: item.goodId, perThroughputUnit: null, elasticity: 0 });
  }
  if (specs.length > 1) specs.sort((left, right) => left.goodId - right.goodId);
  return specs;
}

/** Stock by good of a lot table, summed in slot order. */
function stockByGoodOfTable(table: LotTable, goodCount: number): number[] {
  const ownerCount = table.owners.length;
  const totals = new Array<number>(goodCount).fill(0);
  for (let goodId = 0; goodId < goodCount; goodId += 1) {
    let total = 0;
    for (let slot = 0; slot < ownerCount; slot += 1) {
      const cell = goodId * ownerCount + slot;
      if (table.present[cell] === 1) total += table.quantity[cell] ?? 0;
    }
    totals[goodId] = total;
  }
  return totals;
}

/** A recipe's items in ascending good order, memoised per item array (D-139). */
const sortedRecipeCache = new WeakMap<readonly GoodQuantityDef[], readonly GoodQuantityDef[]>();

function sortedByGood(items: readonly GoodQuantityDef[]): readonly GoodQuantityDef[] {
  let sorted = sortedRecipeCache.get(items);
  if (sorted === undefined) {
    sorted = [...items].sort((left, right) => left.goodId - right.goodId);
    sortedRecipeCache.set(items, sorted);
  }
  return sorted;
}

/**
 * Run one physical production phase against the opening inventory snapshot.
 *
 * Reservations are transient and must refer to opening lots. The function
 * validates everything before changing `Market.stockLots`; invalid input leaves
 * inventory, prices, accounts, and employment untouched.
 */
export function runProductionPhase(
  world: World,
  definitions: EconomyDefinitions,
  reservations: readonly InputReservation[],
  options: ProductionPhaseOptions = {},
): ProductionPhaseResult {
  if (options.validateWorld !== false) assertValidWorldForTick(world);
  // Staged mode: the integrated day validated the definitions once at its start.
  if (options.validateWorld !== false) assertValidEconomyDefinitions(definitions);
  if (definitions.dataVersion !== world.dataVersion || definitions.scenarioId !== world.scenarioId) {
    throw new RangeError("economy definitions do not match the world data/scenario identity");
  }
  const market =
    options.marketId === undefined
      ? world.markets[0]
      : world.markets.find((candidate) => candidate.id === options.marketId);
  if (market === undefined) throw new RangeError("M3c production requires a market");
  const lookups = options.lookups ?? buildProductionLookups(world, definitions);
  const columns = { buyer: [] as number[], good: [] as number[], seller: [] as number[], quantity: [] as number[] };
  for (let index = 0; index < reservations.length; index += 1) {
    const reservation = reservations[index];
    if (reservation === undefined) throw new RangeError("missing reservation");
    const path = `inputReservations[${String(index)}]`;
    assertReservationShape(reservation, path);
    if (reservation.marketId !== market.id) {
      throw new RangeError(`${path}.marketId does not match the M3 market`);
    }
    columns.buyer.push(reservation.buyerBuildingId);
    columns.good.push(reservation.goodId);
    columns.seller.push(reservation.sellerBuildingId);
    columns.quantity.push(reservation.quantity);
  }
  const opening = lotTableFromLots(
    market.stockLots,
    lookups.buildingIdsByMarket.get(market.id) ?? [],
    definitions.goods.length,
  );
  const core = runProductionCore(
    world,
    definitions,
    market,
    lookups,
    opening,
    columns,
    options.applyOverflow !== false,
  );
  const canonicalLots = lotTableToLots(core.lots);
  if (options.validateWorld !== false) {
    const candidateWorld: World = {
      ...world,
      markets: world.markets.map((candidate) =>
        candidate.id === market.id ? { ...candidate, stockLots: canonicalLots } : candidate,
      ),
    };
    assertValidWorldForTick(candidateWorld);
  }
  market.stockLots = canonicalLots;
  const result: ProductionPhaseResult = {
    marketId: market.id,
    buildings: core.buildings,
    reservationUses: reservationUseObjects(market.id, core.uses),
    inventory: core.inventory,
    overflowLosses: core.overflowLosses,
  };
  attachProductionColumns(result, core.columns);
  return result;
}

/** Reservation uses as objects in (buyer, good, seller) order. */
export function reservationUseObjects(marketId: number, uses: ReservationUseColumns): ReservationUse[] {
  const objects: ReservationUse[] = [];
  for (let index = 0; index < uses.buyer.length; index += 1) {
    const reserved = uses.reserved[index] ?? 0;
    const used = uses.used[index] ?? 0;
    objects.push({
      buyerBuildingId: uses.buyer[index] ?? 0,
      marketId,
      goodId: uses.good[index] ?? 0,
      sellerBuildingId: uses.seller[index] ?? 0,
      reservedQuantity: reserved,
      usedQuantity: used,
      releasedQuantity: Math.max(0, reserved - used),
    });
  }
  objects.sort((left, right) => {
    if (left.buyerBuildingId !== right.buyerBuildingId) {
      return left.buyerBuildingId - right.buyerBuildingId;
    }
    if (left.goodId !== right.goodId) return left.goodId - right.goodId;
    return left.sellerBuildingId - right.sellerBuildingId;
  });
  return objects;
}

/** Exposed for future market clearing; production itself never allocates stock. */
export function desiredInputsForBuilding(
  world: World,
  definitions: EconomyDefinitions,
  buildingId: number,
): readonly { readonly goodId: number; readonly quantity: number }[] {
  return computeBuildingCapacity(world, definitions, buildingId).desiredInputs;
}

/** Type helper for tests building reservations. */
export function makeInputReservation(
  buyerBuildingId: number,
  marketId: number,
  goodId: number,
  sellerBuildingId: number,
  quantity: number,
): InputReservation {
  return { buyerBuildingId, marketId, goodId, sellerBuildingId, quantity };
}

/** Re-export for tests that inspect lot types without importing internal modules. */
export type { StockLot, GoodQuantityDef, BuildingDef, BuildingInstance };
