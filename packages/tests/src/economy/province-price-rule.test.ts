/**
 * S1 §45.15 (O6 step 2), item 6: each province's price follows O4's stock-flow rule inside its
 * range [hub − carriage, hub + carriage]; the hub's price is the market's.
 *
 * Fixture (`provincePriceScenario`): market 0 = A1 (hub), A2 (300 km by cart: 84 units of
 * transport a tonne), C1 (400 km by sea). Clothing (good 2) is 1 RUSD a garment and 0.0005 t, so
 * A2's carriage is 0.042 RUSD a garment with transport services at 1 RUSD.
 */
import {
  clampToRange,
  createEconomyWorld,
  lotListFromLots,
  runMarketDay,
  steppedPrice,
  stockFlowImbalance,
  type HouseholdDemandRecord,
  type MarketDayResult,
  type World,
} from "@century/sim";

import { M5_CLOTHING, M5_REGION_A2 } from "../fixtures/m5.js";
import { provincePriceScenario } from "../fixtures/provincePrices.js";

const HUB_WAREHOUSE = 2;
const A2_WAREHOUSE = 4;
const A1_BLOCK = 0;
const A2_BLOCK = 2;
const A2_CARRIAGE_PER_GARMENT = 84 * 0.0005;

describe("S1 §45.15 item 6: the rule's parts", () => {
  test("the stock-flow imbalance closes the stock's gap over H, not in one day", () => {
    // Balanced flows, stock at target: no change.
    expect(stockFlowImbalance(100, 100, 6_000, 6_000, 60)).toBe(0);
    // Stock 1,800 below target: wanted = 100 + 30; offered = 100.
    expect(stockFlowImbalance(100, 100, 4_200, 6_000, 60)).toBeCloseTo(30 / 130, 12);
    // Stock 1,800 above target: offered = 100 + 30.
    expect(stockFlowImbalance(100, 100, 7_800, 6_000, 60)).toBeCloseTo(-30 / 130, 12);
    // D1 read the whole gap as one day's demand (H = 1): the same deficit is near the cap.
    expect(stockFlowImbalance(100, 100, 4_200, 6_000, 1)).toBeCloseTo(1_800 / 1_900, 12);
    expect(() => stockFlowImbalance(Number.NaN, 0, 0, 0, 60)).toThrow(/finite/);
    expect(() => stockFlowImbalance(1, 1, 1, 1, 0)).toThrow(/horizon/);
  });

  test("the daily step is bounded by κ and δ", () => {
    expect(steppedPrice(2, 1)).toBeCloseTo(2.1, 12); // κ · 1 = 0.1, capped at δ = 0.05
    expect(steppedPrice(2, -1)).toBeCloseTo(1.9, 12);
    expect(steppedPrice(2, 0.2)).toBeCloseTo(2.04, 12); // κ · 0.2 = 0.02
  });

  test("the range: edges are exact, an infinite carriage leaves the price free", () => {
    expect(clampToRange(1, 1, 0.1)).toEqual({ price: 1, edge: 0 });
    expect(clampToRange(0.5, 1, 0.1)).toEqual({ price: 0.9, edge: -1 });
    expect(clampToRange(1.5, 1, 0.1)).toEqual({ price: 1.1, edge: 1 });
    expect(clampToRange(5, 1, Number.POSITIVE_INFINITY)).toEqual({ price: 5, edge: 0 });
    // A carriage above the hub's price leaves no lower edge (the province cannot sell to the hub).
    expect(clampToRange(0.01, 1, 2)).toEqual({ price: 0.01, edge: 0 });
  });
});

function worldWith(lots: { goodId: number; ownerBuildingId: number; quantity: number }[]): { scenario: ReturnType<typeof provincePriceScenario>; world: World } {
  const scenario = provincePriceScenario();
  const world = createEconomyWorld(scenario, { seed: 20_261_023 });
  const market = world.markets.find((entry) => entry.id === 0);
  if (market === undefined) throw new Error("no market 0");
  market.stockLots = lotListFromLots(lots);
  return { scenario, world };
}

function clothingCell(world: World, provinceId: number): { price: number; edge: number } {
  const state = world.provincePrices;
  const row = state.provinceIds.indexOf(provinceId);
  const column = state.goodIds.indexOf(M5_CLOTHING);
  return { price: state.priceRUSD[row * state.goodIds.length + column] ?? Number.NaN, edge: state.edge[row * state.goodIds.length + column] ?? Number.NaN };
}

const hubClothing = (world: World): number => world.markets.find((entry) => entry.id === 0)?.priceRUSD[M5_CLOTHING] ?? Number.NaN;

const wantClothing = (popBlockId: number, quantity: number): HouseholdDemandRecord => ({
  popBlockId,
  tier: 1,
  goodId: M5_CLOTHING,
  desiredQuantity: quantity,
  fundedQuantity: quantity,
});

function marketDay(world: World, scenario: ReturnType<typeof provincePriceScenario>, demands: HouseholdDemandRecord[]): MarketDayResult {
  return runMarketDay(world, scenario.definitions, {
    dayIndex: world.dayIndex,
    marketId: 0,
    needs: scenario.population.definitions.needs,
    householdDemands: demands,
    productionDemands: [],
  });
}

function clothingFrom(result: MarketDayResult, popBlockId: number, seller: number): number {
  return result.reservations
    .filter((piece) => piece.buyerKind === "household" && piece.buyerId === popBlockId && piece.goodId === M5_CLOTHING && piece.sellerBuildingId === seller)
    .reduce((sum, piece) => sum + piece.quantity, 0);
}

describe("S1 §45.15 item 6: the province rule over days", () => {
  test("an interior surplus falls to its lower edge, then sells through the hub", () => {
    const { scenario, world } = worldWith([{ goodId: M5_CLOTHING, ownerBuildingId: A2_WAREHOUSE, quantity: 100_000 }]);
    let day = 0;
    while (clothingCell(world, M5_REGION_A2).edge !== -1 && day < 200) {
      marketDay(world, scenario, [wantClothing(A1_BLOCK, 10)]);
      day += 1;
    }
    const a2 = clothingCell(world, M5_REGION_A2);
    expect(a2.edge).toBe(-1);
    expect(a2.price).toBeCloseTo(hubClothing(world) - A2_CARRIAGE_PER_GARMENT, 12);
    const next = marketDay(world, scenario, [wantClothing(A1_BLOCK, 10)]);
    // The hub's buyer is served from the hub's pool, chiefly A2's lots (C1's workshop output may
    // also sit at its lower edge, 400 km away by sea).
    const total = next.reservations
      .filter((piece) => piece.buyerKind === "household" && piece.buyerId === A1_BLOCK && piece.goodId === M5_CLOTHING)
      .reduce((sum, piece) => sum + piece.quantity, 0);
    expect(total).toBeCloseTo(10, 9);
    expect(clothingFrom(next, A1_BLOCK, A2_WAREHOUSE)).toBeGreaterThan(9);
    expect(next.columns?.carriageOwed.buildingId).toContain(A2_WAREHOUSE);
  });

  test("an interior deficit rises to its upper edge, then draws through the hub", () => {
    const { scenario, world } = worldWith([{ goodId: M5_CLOTHING, ownerBuildingId: HUB_WAREHOUSE, quantity: 100_000 }]);
    let day = 0;
    while (clothingCell(world, M5_REGION_A2).edge !== 1 && day < 200) {
      marketDay(world, scenario, [wantClothing(A2_BLOCK, 10)]);
      day += 1;
    }
    const a2 = clothingCell(world, M5_REGION_A2);
    expect(a2.edge).toBe(1);
    expect(a2.price).toBeCloseTo(hubClothing(world) + A2_CARRIAGE_PER_GARMENT, 12);
    const next = marketDay(world, scenario, [wantClothing(A2_BLOCK, 10)]);
    expect(clothingFrom(next, A2_BLOCK, HUB_WAREHOUSE)).toBeCloseTo(10, 9);
    expect(next.columns?.carriageOwed.buildingId).toContain(HUB_WAREHOUSE);
  });

  test("a province no link reaches sets its own price from its own balance", () => {
    const { scenario, world } = worldWith([{ goodId: M5_CLOTHING, ownerBuildingId: HUB_WAREHOUSE, quantity: 100_000 }]);
    const geography = scenario.definitions.geography;
    if (geography === undefined) throw new Error("no geography");
    const definitions = { ...scenario.definitions, geography: { ...geography, links: geography.links.filter((link) => link.a !== M5_REGION_A2 && link.b !== M5_REGION_A2) } };
    for (let day = 0; day < 30; day += 1) {
      runMarketDay(world, definitions, { dayIndex: world.dayIndex, marketId: 0, needs: scenario.population.definitions.needs, householdDemands: [wantClothing(A2_BLOCK, 10)], productionDemands: [] });
    }
    const a2 = clothingCell(world, M5_REGION_A2);
    expect(a2.edge).toBe(0);
    expect(a2.price).toBeGreaterThan(hubClothing(world) + A2_CARRIAGE_PER_GARMENT);
  });
});

describe("S1 §45.15 item 6: a 30 % harvest shock, for each horizon H", () => {
  /**
   * One province, T = 60 days. Demand has unit elasticity (D = D0 · p0 / p); output is D0 except
   * for 60 days at 70 %; sales take what demand asks from stock and output; ŝ smooths sales over
   * 30 days. Returns the peak and the trough of the price ÷ p0 over a year.
   */
  function path(horizonDays: number): { peak: number; trough: number; last: number } {
    const T = 60;
    const D0 = 100;
    const p0 = 1;
    let price = p0;
    let stock = T * D0;
    let smoothed = D0;
    let peak = 1;
    let trough = 1;
    for (let day = 0; day < 365; day += 1) {
      const output = day >= 30 && day < 90 ? 0.7 * D0 : D0;
      const demand = (D0 * p0) / price;
      const imbalance = stockFlowImbalance(demand, output, stock, T * smoothed, horizonDays);
      const sales = Math.min(demand, stock + output);
      stock = stock + output - sales;
      smoothed += (sales - smoothed) * (1 - Math.exp(-1 / 30));
      price = steppedPrice(price, imbalance);
      peak = Math.max(peak, price / p0);
      trough = Math.min(trough, price / p0);
    }
    return { peak, trough, last: price / p0 };
  }

  test("D1's one-day reading cycles; the stock-flow form settles for H = T/2, T and 2T", () => {
    // Measured (§45.20): peak and trough of price ÷ p0, and its level after a year.
    // H = 1 (D1): 1.692, 0.678, 1.460. H = 30: 1.312, 0.979, 1.006. H = 60: 1.334, 0.970, 1.007.
    // H = 120: 1.358, 0.975, 1.006.
    const d1 = path(1);
    expect(d1.peak).toBeGreaterThan(1.5);
    expect(d1.trough).toBeLessThan(0.8);
    expect(Math.abs(d1.last - 1)).toBeGreaterThan(0.2);
    for (const horizon of [30, 60, 120]) {
      const run = path(horizon);
      expect([horizon, run.peak < 1.4, run.trough > 0.95, Math.abs(run.last - 1) < 0.02]).toEqual([horizon, true, true, true]);
    }
  });
});
