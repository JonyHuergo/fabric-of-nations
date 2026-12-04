/**
 * S1 §45.25 (N2, Q224 (a)): the infrastructure state per province, and links that follow it.
 * Each province holds its railway route length (km) and a road level; a land link is rail when
 * both its provinces have railway at least half the link's length (Q225 (b)), else road (cart); a
 * sea link stays sea. The carriage table is
 * recomputed only when the state changes. Saved from schema 41; disabled and empty in worlds
 * whose geography carries no railway data (the fixtures), which keep their links' data modes.
 *
 * Fixture (`provincePriceScenario`): market 0 = A1 (hub), A2 (300 km by land), C1 (400 km by
 * sea); market 1 = B1. Rates: rail 0.035, cart 0.28, sea 0.0071 RUSD a t-km; transport services
 * cost 1 RUSD a unit, so carriage in units a tonne equals RUSD a tonne.
 */
import {
  assertValidInfrastructureState,
  carriageTableFor,
  createEconomyWorld,
  deserializeWorld,
  hashWorld,
  railCapacityTkmPerDay,
  RAIL_CAPACITY_HEADROOM,
  RAIL_TRAFFIC_DENSITY_1900_TKM_PER_ROUTE_KM_PER_DAY,
  serializeWorld,
  tick,
  type EconomyScenarioDef,
  type TickContext,
  type World,
} from "@century/sim";

import { M5_REGION_A1, M5_REGION_A2, M5_REGION_B1, M5_REGION_C1 } from "../fixtures/m5.js";
import { provincePriceScenario } from "../fixtures/provincePrices.js";

/** The fixture with railway data: A1 has 200 km of railway (more than half the 300 km link to A2), C1 40 km, B1 none. */
function railScenario(railA2 = 0): EconomyScenarioDef {
  const base = provincePriceScenario();
  const geography = base.definitions.geography;
  if (geography === undefined) throw new Error("no geography");
  return {
    ...base,
    definitions: {
      ...base.definitions,
      geography: {
        ...geography,
        railRouteKm: [
          { provinceId: M5_REGION_A1, km: 200 },
          { provinceId: M5_REGION_A2, km: railA2 },
          { provinceId: M5_REGION_B1, km: 0 },
          { provinceId: M5_REGION_C1, km: 40 },
        ].sort((left, right) => left.provinceId - right.provinceId),
      },
    },
  };
}

function carriageOf(world: World, scenario: EconomyScenarioDef, provinceId: number): number {
  const geography = scenario.definitions.geography;
  if (geography === undefined) throw new Error("no geography");
  const table = carriageTableFor(world, geography);
  return table.costPerTonne[table.provinceIds.indexOf(provinceId)] ?? Number.NaN;
}

function railKm(world: World, provinceId: number): number {
  const state = world.infrastructure;
  return state.railRouteKm[state.provinceIds.indexOf(provinceId)] ?? Number.NaN;
}

describe("S1 §45.25 (N2): the infrastructure state", () => {
  test("a world without railway data keeps it disabled and its links' data modes", () => {
    const scenario = provincePriceScenario();
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    expect(world.infrastructure.enabled).toBe(false);
    expect(world.infrastructure.provinceIds).toEqual([]);
    // A1–A2 is a cart link in the fixture's data: 300 km × 0.28.
    expect(carriageOf(world, scenario, M5_REGION_A2)).toBeCloseTo(84, 9);
    expect((JSON.parse(serializeWorld(world)) as { payload: Record<string, unknown> }).payload.infrastructure).toBeUndefined();
  });

  test("with railway data every province has a row: route length and road level 1", () => {
    const scenario = railScenario();
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const state = world.infrastructure;
    expect(state.enabled).toBe(true);
    expect(state.provinceIds).toEqual([...world.provinceEconomies.map((province) => province.id)].sort((left, right) => left - right));
    expect(railKm(world, M5_REGION_A1)).toBe(200);
    expect(railKm(world, M5_REGION_A2)).toBe(0);
    expect(Array.from(state.roadLevel).every((level) => level === 1)).toBe(true);
  });

  test("railway capacity is the route length × the 1900 US traffic density × the headroom", () => {
    expect(RAIL_TRAFFIC_DENSITY_1900_TKM_PER_ROUTE_KM_PER_DAY).toBeCloseTo(1_784, 0);
    expect(RAIL_CAPACITY_HEADROOM).toBe(2);
    expect(railCapacityTkmPerDay(100)).toBeCloseTo(100 * RAIL_TRAFFIC_DENSITY_1900_TKM_PER_ROUTE_KM_PER_DAY * 2, 6);
    expect(railCapacityTkmPerDay(0)).toBe(0);
    expect(() => railCapacityTkmPerDay(-1)).toThrow(/route length/);
  });
});

describe("S1 §45.25 (N2): links follow the state", () => {
  test("Q225 (b): a land link is rail only when both its provinces have railway at least half its length", () => {
    const carriageWith = (railA2: number): number => carriageOf(createEconomyWorld(railScenario(railA2), { seed: 20_261_023 }), railScenario(railA2), M5_REGION_A2);
    // The A1–A2 link is 300 km, so each province needs 150 km of railway. A1 has 200.
    expect(carriageWith(0)).toBeCloseTo(84, 9); // road (cart): 300 × 0.28
    expect(carriageWith(100)).toBeCloseTo(84, 9); // some railway, but under half the link
    expect(carriageWith(150)).toBeCloseTo(10.5, 9); // rail: 300 × 0.035
    expect(carriageWith(400)).toBeCloseTo(10.5, 9);
    // The sea link stays sea whatever the railway: 400 × 0.0071.
    const world = createEconomyWorld(railScenario(400), { seed: 20_261_023 });
    expect(carriageOf(world, railScenario(400), M5_REGION_C1)).toBeCloseTo(2.84, 9);
  });

  test("the carriage table changes when the state changes, and only then", () => {
    const scenario = railScenario(0);
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const geography = scenario.definitions.geography;
    if (geography === undefined) throw new Error("no geography");
    const before = carriageTableFor(world, geography);
    expect(carriageTableFor(world, geography)).toBe(before);
    const a2 = world.infrastructure.provinceIds.indexOf(M5_REGION_A2);
    // A short line is built in A2 (N5 will do this by construction): under half the link, cart.
    world.infrastructure.railRouteKm[a2] = 100;
    const short = carriageTableFor(world, geography);
    expect(short).not.toBe(before);
    expect(short.costPerTonne[short.provinceIds.indexOf(M5_REGION_A2)]).toBeCloseTo(84, 9);
    expect(carriageTableFor(world, geography)).toBe(short);
    // It is extended past half the link: rail.
    world.infrastructure.railRouteKm[a2] = 160;
    const long = carriageTableFor(world, geography);
    expect(long.costPerTonne[long.provinceIds.indexOf(M5_REGION_A2)]).toBeCloseTo(10.5, 9);
  });
});

describe("S1 §45.25 (N2): saving and validation", () => {
  test("the state saves and restores exactly (typed arrays included)", () => {
    const scenario = railScenario(160);
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const context: TickContext = { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions } };
    tick(world, context);
    const saved = serializeWorld(world);
    expect((JSON.parse(saved) as { payload: Record<string, unknown> }).payload.infrastructure).toBeDefined();
    const restored = deserializeWorld(saved);
    expect(restored.infrastructure.railRouteKm).toBeInstanceOf(Float64Array);
    expect(restored.infrastructure.roadLevel).toBeInstanceOf(Uint8Array);
    expect(Array.from(restored.infrastructure.railRouteKm)).toEqual(Array.from(world.infrastructure.railRouteKm));
    expect(hashWorld(restored)).toBe(hashWorld(world));
    expect(serializeWorld(restored)).toBe(saved);
  });

  test("validation refuses impossible states", () => {
    const world = createEconomyWorld(railScenario(160), { seed: 20_261_023 });
    const state = world.infrastructure;
    const provinces = world.provinceEconomies;
    expect(() => assertValidInfrastructureState(state, provinces)).not.toThrow();
    const broken = (change: (copy: typeof state) => void): void => {
      const copy = { ...state, provinceIds: [...state.provinceIds], railRouteKm: state.railRouteKm.slice(), roadLevel: state.roadLevel.slice() };
      change(copy);
      expect(() => assertValidInfrastructureState(copy, provinces)).toThrow();
    };
    broken((copy) => {
      copy.railRouteKm[0] = -1;
    });
    broken((copy) => {
      copy.railRouteKm[0] = Number.NaN;
    });
    broken((copy) => {
      copy.roadLevel[0] = 0;
    });
    broken((copy) => {
      copy.provinceIds.reverse();
    });
    broken((copy) => {
      copy.railRouteKm = new Float64Array(1);
    });
  });
});
