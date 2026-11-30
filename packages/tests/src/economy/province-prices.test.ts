/**
 * S1 §45.15 (O6 step 2), item 2: the province price state (schema 40). Each province with a
 * market holds a price, a smoothed offtake and a range edge for each storable good; saved and
 * restored exactly; disabled and empty without province geography.
 */
import {
  assertValidProvincePriceState,
  createEconomyWorld,
  deserializeWorld,
  hashWorld,
  serializeWorld,
  tick,
  type TickContext,
  type World,
} from "@century/sim";

import { m5Scenario } from "../fixtures/m5.js";
import { provincePriceScenario } from "../fixtures/provincePrices.js";

function context(scenario: ReturnType<typeof m5Scenario>): TickContext {
  return { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions } };
}

function rowsMatchMarkets(world: World): void {
  const state = world.provincePrices;
  const columns = state.goodIds.length;
  for (let row = 0; row < state.provinceIds.length; row += 1) {
    const province = world.provinceEconomies.find((entry) => entry.id === state.provinceIds[row]);
    const market = world.markets.find((entry) => entry.id === province?.marketId);
    for (let column = 0; column < columns; column += 1) {
      expect(state.priceRUSD[row * columns + column]).toBe(market?.priceRUSD[state.goodIds[column] ?? -1]);
      expect(state.edge[row * columns + column]).toBe(0);
    }
  }
}

describe("S1 §45.15 O6 step 2, item 2: the province price state", () => {
  test("a world without province geography keeps it disabled, empty and out of the save", () => {
    const world = createEconomyWorld(m5Scenario(), { seed: 20_261_023 });
    expect(world.provincePrices.enabled).toBe(false);
    expect(world.provincePrices.provinceIds).toEqual([]);
    expect(world.provincePrices.priceRUSD.length).toBe(0);
    expect(serializeWorld(world)).not.toContain("provincePrices");
  });

  test("with geography: one row per province with a market, one column per storable good, at the market's price", () => {
    const world = createEconomyWorld(provincePriceScenario(), { seed: 20_261_023 });
    const state = world.provincePrices;
    expect(state.enabled).toBe(true);
    expect(state.provinceIds).toEqual([0, 1, 2, 3]);
    expect(state.goodIds).toEqual([0, 1, 2]);
    expect(state.priceRUSD.length).toBe(12);
    expect(state.offtakeObserved).toBe(false);
    expect(Array.from(state.offtakeSmoothed)).toEqual(new Array(12).fill(0));
    rowsMatchMarkets(world);
  });

  test("the save round trip restores the state exactly (typed arrays included)", () => {
    const scenario = provincePriceScenario();
    const after = createEconomyWorld(scenario, { seed: 20_261_023 });
    tick(after, context(scenario));
    const saved = serializeWorld(after);
    expect(saved).toContain("provincePrices");
    const restored = deserializeWorld(saved);
    expect(restored.provincePrices.priceRUSD).toBeInstanceOf(Float64Array);
    expect(restored.provincePrices.edge).toBeInstanceOf(Int8Array);
    expect(Array.from(restored.provincePrices.priceRUSD)).toEqual(Array.from(after.provincePrices.priceRUSD));
    expect(hashWorld(restored)).toBe(hashWorld(after));
    expect(serializeWorld(restored)).toBe(saved);
  });

  test("after a day the hub's row is the market's price (item 6)", () => {
    const scenario = provincePriceScenario();
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    for (let day = 0; day < 3; day += 1) tick(world, context(scenario));
    const state = world.provincePrices;
    const market = world.markets.find((entry) => entry.id === 0);
    const hubRow = state.provinceIds.indexOf(0);
    for (let column = 0; column < state.goodIds.length; column += 1) {
      expect(state.priceRUSD[hubRow * state.goodIds.length + column]).toBe(market?.priceRUSD[state.goodIds[column] ?? -1]);
    }
    expect(state.offtakeObserved).toBe(true);
  });

  test("validation refuses impossible states", () => {
    const world = createEconomyWorld(provincePriceScenario(), { seed: 20_261_023 });
    const provinces = world.provinceEconomies;
    const state = world.provincePrices;
    expect(() => assertValidProvincePriceState(state, provinces)).not.toThrow();
    const nan = { ...state, priceRUSD: state.priceRUSD.slice() };
    nan.priceRUSD[0] = Number.NaN;
    expect(() => assertValidProvincePriceState(nan, provinces)).toThrow(/priceRUSD/);
    const edge = { ...state, edge: state.edge.slice() };
    edge.edge[1] = 2;
    expect(() => assertValidProvincePriceState(edge, provinces)).toThrow(/edge/);
    expect(() => assertValidProvincePriceState({ ...state, offtakeSmoothed: new Float64Array(3) }, provinces)).toThrow(/cells/);
    expect(() => assertValidProvincePriceState({ ...state, provinceIds: [0, 0, 2, 3] }, provinces)).toThrow(/ascending/);
  });
});
