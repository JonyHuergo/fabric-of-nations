/**
 * S1 §45.22 (O6 step 4, Q212 to Q214): opening prices by province. On the pooled opening day a
 * good whose 1900 price was observed at the producer opens from its producers: the hub at the
 * market's 1900 price plus the mean carriage of the selling provinces that reach it (weighted by
 * their net sales); sellers at their lower edge, buyers at their upper edge. Its base-period and
 * smoothed prices become the hub's opening price. A good priced at a market opens as Q210 does.
 *
 * Fixture (`provincePriceScenario`): market 0 = A1 (hub), A2 (cart; stretched here so its
 * carriage is 8 RUSD a garment, beyond the hub's reach), C1 (400 km by sea: 2.84 units a tonne,
 * 0.00142 RUSD a garment with transport services at 1 RUSD). Clothing (good 2) opens at 1 RUSD.
 */
import {
  createEconomyWorld,
  lotListFromLots,
  producerOpeningHub,
  runMarketDay,
  tick,
  type EconomyScenarioDef,
  type HouseholdDemandRecord,
  type MarketDayResult,
  type TickContext,
  type World,
} from "@century/sim";

import { M5_CLOTHING, M5_GRAIN, M5_REGION_A2, M5_REGION_C1 } from "../fixtures/m5.js";
import { provincePriceScenario } from "../fixtures/provincePrices.js";

const A2_WAREHOUSE = 4;
const C1_OWNER = 8;
const A1_BLOCK = 0;
const C1_CARRIAGE_PER_GARMENT = 2.84 * 0.0005;
const A2_CARRIAGE_PER_GARMENT = 8;

/** The fixture with clothing priced at the producer and A2's link stretched beyond the hub's reach. */
function producerScenario(): EconomyScenarioDef {
  const base = provincePriceScenario();
  const geography = base.definitions.geography;
  if (geography === undefined) throw new Error("no geography");
  const km = A2_CARRIAGE_PER_GARMENT / 0.0005 / 0.28;
  return {
    ...base,
    definitions: {
      ...base.definitions,
      goods: base.definitions.goods.map((good) => (good.id === M5_CLOTHING ? { ...good, priceObservedAt: "producer" as const } : good)),
      geography: { ...geography, links: geography.links.map((link) => (link.a === M5_REGION_A2 || link.b === M5_REGION_A2 ? { ...link, km } : link)) },
    },
  };
}

function worldWith(scenario: EconomyScenarioDef, lots: { goodId: number; ownerBuildingId: number; quantity: number }[]): World {
  const world = createEconomyWorld(scenario, { seed: 20_261_023 });
  const market = world.markets.find((entry) => entry.id === 0);
  if (market === undefined) throw new Error("no market 0");
  market.stockLots = lotListFromLots(lots);
  return world;
}

const wantClothing = (popBlockId: number, quantity: number): HouseholdDemandRecord => ({
  popBlockId,
  tier: 1,
  goodId: M5_CLOTHING,
  desiredQuantity: quantity,
  fundedQuantity: quantity,
});

function openingDay(world: World, scenario: EconomyScenarioDef): MarketDayResult {
  return runMarketDay(world, scenario.definitions, {
    dayIndex: world.dayIndex,
    marketId: 0,
    needs: scenario.population.definitions.needs,
    householdDemands: [wantClothing(A1_BLOCK, 10)],
    productionDemands: [],
    pooledOpening: true,
  });
}

function cell(world: World, provinceId: number, goodId: number): { price: number; edge: number } {
  const state = world.provincePrices;
  const at = state.provinceIds.indexOf(provinceId) * state.goodIds.length + state.goodIds.indexOf(goodId);
  return { price: state.priceRUSD[at] ?? Number.NaN, edge: state.edge[at] ?? Number.NaN };
}

const hubPrice = (world: World, goodId: number): number => world.markets.find((entry) => entry.id === 0)?.priceRUSD[goodId] ?? Number.NaN;

describe("S1 §45.22 (Q212): the hub's opening price from its producers", () => {
  test("the sellers that reach the hub open, on average, at the 1900 price", () => {
    // Two sellers of 10 and 30 units, carriage 1 and 3: H = 10 + (10 + 90) / 40 = 12.5.
    expect(producerOpeningHub(10, [10, 30], [1, 3])).toBeCloseTo(12.5, 12);
    // The hub's own sales count with no carriage; buyers (0) and unreachable sellers do not.
    expect(producerOpeningHub(10, [10, 0, 5, 7], [0, 2, 4, Number.POSITIVE_INFINITY])).toBeCloseTo(10 + 20 / 15, 12);
    // No sellers: the 1900 price.
    expect(producerOpeningHub(10, [0, 0], [1, 2])).toBe(10);
  });

  test("a seller whose carriage is at or above H is left out, step by step", () => {
    // All three: H = 1 + (1 × 0.5 + 1 × 3 + 1 × 9) / 3 ≈ 5.17; the seller at 9 drops, H = 1 + 1.75
    // = 2.75; the seller at 3 drops, H = 1.5; the one at 0.5 stays.
    expect(producerOpeningHub(1, [1, 1, 1], [0.5, 3, 9])).toBeCloseTo(1.5, 12);
    expect(() => producerOpeningHub(0, [1], [1])).toThrow(/1900 price/);
    expect(() => producerOpeningHub(1, [1], [1, 2])).toThrow(/same length/);
    expect(() => producerOpeningHub(1, [Number.NaN], [1])).toThrow(/numbers/);
  });
});

describe("S1 §45.22 (Q212): a good priced at the producer opens from its producers", () => {
  test("the hub opens at the 1900 price + the mean carriage of the sellers that reach it", () => {
    // A2 and C1 hold 1,000 garments each; the hub's buyer takes 10, 5 from each lot (one pool).
    // Counting both sellers the hub would open at 1 + (5 × 8 + 5 × 0.00142) / 10 ≈ 5.0; A2's
    // carriage (8) is above that, so A2 is left out, and the hub opens at 1 + 0.00142.
    const scenario = producerScenario();
    const world = worldWith(scenario, [
      { goodId: M5_CLOTHING, ownerBuildingId: A2_WAREHOUSE, quantity: 1_000 },
      { goodId: M5_CLOTHING, ownerBuildingId: C1_OWNER, quantity: 1_000 },
    ]);
    const opening = hubPrice(world, M5_CLOTHING);
    const result = openingDay(world, scenario);
    expect(hubPrice(world, M5_CLOTHING)).toBeCloseTo(opening + C1_CARRIAGE_PER_GARMENT, 12);
    expect(result.columns?.producerOpenedGoods).toEqual([M5_CLOTHING]);
    // C1, a seller that reaches the hub, opens at its lower edge: the 1900 price.
    expect(cell(world, M5_REGION_C1, M5_CLOTHING)).toEqual({ price: expect.closeTo(opening, 12) as number, edge: -1 });
    // A2 sold too, but its carriage is above the hub's price: no lower edge. It opens at the
    // 1900 price, inside its range.
    expect(cell(world, M5_REGION_A2, M5_CLOTHING)).toEqual({ price: expect.closeTo(opening, 12) as number, edge: 0 });
    // The price update records the opening, not a bounded step.
    const update = result.priceUpdates.find((entry) => entry.goodId === M5_CLOTHING);
    expect(update?.newPriceRUSD).toBeCloseTo(opening + C1_CARRIAGE_PER_GARMENT, 12);
  });

  test("a lone seller far away still nets the 1900 price; a buyer opens at its upper edge", () => {
    const scenario = producerScenario();
    const world = worldWith(scenario, [{ goodId: M5_CLOTHING, ownerBuildingId: A2_WAREHOUSE, quantity: 1_000 }]);
    const opening = hubPrice(world, M5_CLOTHING);
    runMarketDay(world, scenario.definitions, {
      dayIndex: world.dayIndex,
      marketId: 0,
      needs: scenario.population.definitions.needs,
      householdDemands: [wantClothing(5, 10)], // block 5 lives in C1
      productionDemands: [],
      pooledOpening: true,
    });
    // A2 is the only seller, so the hub opens at the 1900 price + A2's carriage, and A2 nets the
    // 1900 price at its lower edge. C1 bought, so it opens at its upper edge above the hub.
    const hub = opening + A2_CARRIAGE_PER_GARMENT;
    expect(hubPrice(world, M5_CLOTHING)).toBeCloseTo(hub, 12);
    expect(cell(world, M5_REGION_A2, M5_CLOTHING)).toEqual({ price: expect.closeTo(opening, 12) as number, edge: -1 });
    expect(cell(world, M5_REGION_C1, M5_CLOTHING)).toEqual({ price: expect.closeTo(hub + C1_CARRIAGE_PER_GARMENT, 12) as number, edge: 1 });
  });

  test("a good priced at a market still opens from its hub (Q210)", () => {
    const scenario = provincePriceScenario();
    const world = worldWith(scenario, [
      { goodId: M5_CLOTHING, ownerBuildingId: A2_WAREHOUSE, quantity: 1_000 },
      { goodId: M5_CLOTHING, ownerBuildingId: C1_OWNER, quantity: 1_000 },
    ]);
    const result = openingDay(world, scenario);
    expect(result.columns?.producerOpenedGoods).toEqual([]);
    // Q208's rule moved the hub by at most δ.
    expect(Math.abs(hubPrice(world, M5_CLOTHING) - 1)).toBeLessThanOrEqual(0.05 + 1e-12);
  });

  test("without the pooled opening nothing is opened from producers", () => {
    const scenario = producerScenario();
    const world = worldWith(scenario, [{ goodId: M5_CLOTHING, ownerBuildingId: C1_OWNER, quantity: 1_000 }]);
    const result = runMarketDay(world, scenario.definitions, {
      dayIndex: world.dayIndex,
      marketId: 0,
      needs: scenario.population.definitions.needs,
      householdDemands: [wantClothing(A1_BLOCK, 10)],
      productionDemands: [],
    });
    expect(result.columns?.producerOpenedGoods).toEqual([]);
  });
});

describe("S1 §45.22 (Q214): the base-period price follows the opened hub", () => {
  test("after the first day a producer-priced good's base and smoothed prices are the hub's opening", () => {
    const scenario = producerScenario();
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const context: TickContext = { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions } };
    const grainBase = world.priceIndex.basePrices.find((entry) => entry.marketId === 0)?.prices[M5_GRAIN];
    tick(world, context);
    const market = world.markets.find((entry) => entry.id === 0);
    const base = world.priceIndex.basePrices.find((entry) => entry.marketId === 0)?.prices;
    if (market === undefined || base === undefined) throw new Error("no market 0");
    expect(base[M5_CLOTHING]).toBe(market.priceRUSD[M5_CLOTHING]);
    expect(market.priceSmoothedRUSD[M5_CLOTHING]).toBe(market.priceRUSD[M5_CLOTHING]);
    // A good priced at a market keeps its 1900 base.
    expect(base[M5_GRAIN]).toBe(grainBase);
    // The second day rebases nothing.
    const before = base[M5_CLOTHING];
    tick(world, context);
    expect(world.priceIndex.basePrices.find((entry) => entry.marketId === 0)?.prices[M5_CLOTHING]).toBe(before);
  });

  test("deterministic: the same opening twice gives the same prices", () => {
    const run = (): number[] => {
      const scenario = producerScenario();
      const world = worldWith(scenario, [
        { goodId: M5_CLOTHING, ownerBuildingId: A2_WAREHOUSE, quantity: 1_000 },
        { goodId: M5_CLOTHING, ownerBuildingId: C1_OWNER, quantity: 1_000 },
      ]);
      openingDay(world, scenario);
      return [...world.provincePrices.priceRUSD, ...world.provincePrices.edge];
    };
    expect(run()).toEqual(run());
  });
});
