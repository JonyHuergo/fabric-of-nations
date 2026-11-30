/**
 * S1 §45.15 (O6 step 2), item 3: the market round in two stages. Buyers are served first from
 * the lots in their own province; then the hub and the provinces at their upper edge draw on the
 * lots at the hub and in provinces at their lower edge. The buyer pays its province's price; a
 * piece that crossed provinces leaves its seller owing both legs' carriage in transport services.
 *
 * Fixture (`provincePriceScenario`): market 0 = A1 (hub, buildings 0-2), A2 (inland, 300 km by
 * cart: 84 units a tonne; buildings 3-4), C1 (400 km by sea: 2.84 units a tonne; buildings 7-9).
 * Blocks 0 and 1 live in A1, 2 and 3 in A2, 5 and 6 in C1. Grain is good 0 (0.001 t a kg).
 */
import {
  assertAccountingIdentity,
  createEconomyWorld,
  lotListFromLots,
  runMarketDay,
  runTradeDispatchPhase,
  settleMarketDays,
  tick,
  type HouseholdDemandRecord,
  type MarketDayResult,
  type TickContext,
  type World,
} from "@century/sim";

import { M5_GRAIN, M5_REGION_A2 } from "../fixtures/m5.js";
import { provincePriceScenario } from "../fixtures/provincePrices.js";

const HUB_WAREHOUSE = 2; // A1
const A2_WAREHOUSE = 4; // A2
const A1_BLOCK = 0;
const A2_BLOCK = 2;
const A2_CARRIAGE_UNITS_PER_KG = 84 * 0.001;

function worldWith(lots: { goodId: number; ownerBuildingId: number; quantity: number }[]): {
  scenario: ReturnType<typeof provincePriceScenario>;
  world: World;
} {
  const scenario = provincePriceScenario();
  const world = createEconomyWorld(scenario, { seed: 20_261_023 });
  const market = world.markets.find((entry) => entry.id === 0);
  if (market === undefined) throw new Error("no market 0");
  market.stockLots = lotListFromLots(lots);
  return { scenario, world };
}

/** Put a province's grain at an edge of its range, at the matching price. */
function setGrainEdge(world: World, provinceId: number, edge: -1 | 0 | 1, price: number): void {
  const state = world.provincePrices;
  const row = state.provinceIds.indexOf(provinceId);
  const column = state.goodIds.indexOf(M5_GRAIN);
  state.edge[row * state.goodIds.length + column] = edge;
  state.priceRUSD[row * state.goodIds.length + column] = price;
}

function grainPrice(world: World): number {
  return world.markets.find((entry) => entry.id === 0)?.priceRUSD[M5_GRAIN] ?? Number.NaN;
}

function day(world: World, scenario: ReturnType<typeof provincePriceScenario>, demands: HouseholdDemandRecord[]): MarketDayResult {
  return runMarketDay(world, scenario.definitions, {
    dayIndex: world.dayIndex,
    marketId: 0,
    needs: scenario.population.definitions.needs,
    householdDemands: demands,
    productionDemands: [],
  });
}

const want = (popBlockId: number, quantity: number): HouseholdDemandRecord => ({
  popBlockId,
  tier: 1,
  goodId: M5_GRAIN,
  desiredQuantity: quantity,
  fundedQuantity: quantity,
});

function passAFrom(result: MarketDayResult, popBlockId: number, seller: number): number {
  return result.reservations
    .filter((piece) => piece.phase === "A" && piece.buyerKind === "household" && piece.buyerId === popBlockId && piece.goodId === M5_GRAIN && piece.sellerBuildingId === seller)
    .reduce((sum, piece) => sum + piece.quantity, 0);
}

function carriageOwedBy(result: MarketDayResult, buildingId: number): number {
  const carriage = result.columns?.carriageOwed;
  if (carriage === undefined) return 0;
  const index = carriage.buildingId.indexOf(buildingId);
  return index < 0 ? 0 : (carriage.serviceUnits[index] ?? 0);
}

describe("S1 §45.15 O6 step 2, item 3: the round in two stages", () => {
  test("a buyer is served from its own province first, and owes no carriage", () => {
    const { scenario, world } = worldWith([
      { goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 100 },
      { goodId: M5_GRAIN, ownerBuildingId: A2_WAREHOUSE, quantity: 10 },
    ]);
    const result = day(world, scenario, [want(A2_BLOCK, 10)]);
    expect(passAFrom(result, A2_BLOCK, A2_WAREHOUSE)).toBeCloseTo(10, 9);
    expect(passAFrom(result, A2_BLOCK, HUB_WAREHOUSE)).toBe(0);
    expect(result.columns?.carriageOwed.buildingId).toEqual([]);
  });

  test("a province inside its range does not draw on the hub", () => {
    const { scenario, world } = worldWith([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 100 }]);
    const result = day(world, scenario, [want(A2_BLOCK, 10)]);
    expect(passAFrom(result, A2_BLOCK, HUB_WAREHOUSE)).toBe(0);
  });

  test("a province at its upper edge draws through the hub, pays its own price; the seller owes the leg", () => {
    const { scenario, world } = worldWith([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 100 }]);
    const hubPrice = grainPrice(world);
    const a2Price = hubPrice + A2_CARRIAGE_UNITS_PER_KG * 1; // transport services at 1 RUSD a unit
    setGrainEdge(world, M5_REGION_A2, 1, a2Price);
    const result = day(world, scenario, [want(A2_BLOCK, 10)]);
    expect(passAFrom(result, A2_BLOCK, HUB_WAREHOUSE)).toBeCloseTo(10, 9);
    const purchase = result.householdPurchases.find((entry) => entry.popBlockId === A2_BLOCK && entry.goodId === M5_GRAIN && entry.phase === "A");
    expect(purchase?.unitPriceRUSD).toBeCloseTo(a2Price, 12);
    // The hub seller's own leg is nothing; the buyer's leg is 84 units a tonne.
    expect(carriageOwedBy(result, HUB_WAREHOUSE)).toBeCloseTo(10 * A2_CARRIAGE_UNITS_PER_KG, 9);
  });

  test("a province at its lower edge sells to the hub's buyers and owes its own leg", () => {
    const { scenario, world } = worldWith([{ goodId: M5_GRAIN, ownerBuildingId: A2_WAREHOUSE, quantity: 50 }]);
    const hubPrice = grainPrice(world);
    setGrainEdge(world, M5_REGION_A2, -1, Math.max(hubPrice - A2_CARRIAGE_UNITS_PER_KG, hubPrice / 10));
    const result = day(world, scenario, [want(A1_BLOCK, 10)]);
    expect(passAFrom(result, A1_BLOCK, A2_WAREHOUSE)).toBeCloseTo(10, 9);
    const purchase = result.householdPurchases.find((entry) => entry.popBlockId === A1_BLOCK && entry.goodId === M5_GRAIN && entry.phase === "A");
    expect(purchase?.unitPriceRUSD).toBeCloseTo(hubPrice, 12);
    expect(carriageOwedBy(result, A2_WAREHOUSE)).toBeCloseTo(10 * A2_CARRIAGE_UNITS_PER_KG, 9);
  });

  test("a province no link reaches stays local even at its upper edge", () => {
    const { scenario, world } = worldWith([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 100 }]);
    const geography = scenario.definitions.geography;
    if (geography === undefined) throw new Error("no geography");
    const cut = {
      ...scenario,
      definitions: { ...scenario.definitions, geography: { ...geography, links: geography.links.filter((link) => link.b !== M5_REGION_A2 && link.a !== M5_REGION_A2) } },
    };
    setGrainEdge(world, M5_REGION_A2, 1, grainPrice(world) * 2);
    const result = runMarketDay(world, cut.definitions, {
      dayIndex: world.dayIndex,
      marketId: 0,
      needs: cut.population.definitions.needs,
      householdDemands: [want(A2_BLOCK, 10)],
      productionDemands: [],
    });
    expect(passAFrom(result, A2_BLOCK, HUB_WAREHOUSE)).toBe(0);
  });

  test("a shortage in one province does not hold back another's lower tiers", () => {
    const { scenario, world } = worldWith([
      { goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 5 },
      { goodId: M5_GRAIN, ownerBuildingId: A2_WAREHOUSE, quantity: 50 },
    ]);
    // A1 wants 10 at tier 1 and gets 5 (blocked); A2 still fills its tier-3 demand.
    const result = day(world, scenario, [want(A1_BLOCK, 10), { ...want(A2_BLOCK, 10), tier: 3 }]);
    expect(passAFrom(result, A1_BLOCK, HUB_WAREHOUSE)).toBeCloseTo(5, 9);
    expect(passAFrom(result, A2_BLOCK, A2_WAREHOUSE)).toBeCloseTo(10, 9);
  });

  test("a day: carriage owed joins the freight owed, and the accounts stay balanced", () => {
    const scenario = provincePriceScenario();
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const context: TickContext = { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions } };
    const market = world.markets.find((entry) => entry.id === 0);
    if (market === undefined) throw new Error("no market 0");
    market.stockLots = lotListFromLots([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 1_000_000 }]);
    // S1 §45.20 (Q210): the first day is the pooled opening. No carriage is owed, and A2, which
    // bought grain and sold none, opens at its upper edge.
    tick(world, context);
    expect(world.trade.freightOwed.find((entry) => entry.buildingId === HUB_WAREHOUSE)).toBeUndefined();
    const state = world.provincePrices;
    expect(state.edge[state.provinceIds.indexOf(M5_REGION_A2) * state.goodIds.length + state.goodIds.indexOf(M5_GRAIN)]).toBe(1);
    // A2's farm now holds its first day's grain; set the hub's lot alone again, so A2 draws
    // through the hub (the day replaced the market object).
    const opened = world.markets.find((entry) => entry.id === 0);
    if (opened === undefined) throw new Error("no market 0");
    opened.stockLots = lotListFromLots([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 1_000_000 }]);
    tick(world, context);
    const owed = world.trade.freightOwed.find((entry) => entry.buildingId === HUB_WAREHOUSE);
    expect(owed?.serviceUnits ?? 0).toBeGreaterThan(0);
    expect(() => assertAccountingIdentity(world.finance)).not.toThrow();
  });

  test("regression: a filled buyer's rounding remainder never takes a second piece from the same lot", () => {
    // Found on day 1 of the 1900 world: the local stage's interval arithmetic left a hub buyer a
    // remainder of ~1e-12 beside the hub lot it had drawn on, and the hub stage paired them again
    // (settlement refused the duplicate purchase). Hub buyers with awkward fractions, the hub
    // stage running for an upper-edge province: every (buyer, seller, good, tier, pass) is unique.
    for (const fractions of [[0.1, 0.2, 0.3], [1 / 3, 1 / 7, 2 / 9], [0.7, 0.1, 0.2]]) {
      const { scenario, world } = worldWith([
        { goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 1 },
        { goodId: M5_GRAIN, ownerBuildingId: 1, quantity: 0.6 },
      ]);
      setGrainEdge(world, M5_REGION_A2, 1, grainPrice(world) + A2_CARRIAGE_UNITS_PER_KG);
      const demands = [want(A1_BLOCK, fractions[0] ?? 0), want(1, fractions[1] ?? 0), want(A2_BLOCK, fractions[2] ?? 0)];
      const result = day(world, scenario, demands);
      const keys = result.reservations.map((piece) => `${piece.buyerKind}:${String(piece.buyerId)}:${String(piece.sellerBuildingId)}:${String(piece.goodId)}:${String(piece.tier)}:${piece.phase}`);
      expect(new Set(keys).size).toBe(keys.length);
      const other = runMarketDay(world, scenario.definitions, { dayIndex: world.dayIndex, marketId: 1, needs: scenario.population.definitions.needs, householdDemands: [], productionDemands: [] });
      expect(() => settleMarketDays(world, scenario.definitions, [result, other])).not.toThrow();
    }
  });

  test("deterministic: the same day twice gives the same result", () => {
    const run = (): MarketDayResult => {
      const { scenario, world } = worldWith([{ goodId: M5_GRAIN, ownerBuildingId: HUB_WAREHOUSE, quantity: 100 }]);
      setGrainEdge(world, M5_REGION_A2, 1, grainPrice(world) + A2_CARRIAGE_UNITS_PER_KG);
      return day(world, scenario, [want(A2_BLOCK, 10), want(A1_BLOCK, 20)]);
    };
    const first = run();
    const second = run();
    expect(second.reservations).toEqual(first.reservations);
    expect(second.columns?.carriageOwed).toEqual(first.columns?.carriageOwed);
  });
});

describe("S1 §45.15 O6 step 2, item 4: buyers fund at their province's price", () => {
  test("a block whose province's grain is dear funds less of it; its plan (desired) is unchanged", () => {
    const funding = (a2Price: number | null): { desired: number; funded: number; a1Ratio: number } => {
      const scenario = provincePriceScenario();
      const world = createEconomyWorld(scenario, { seed: 20_261_023 });
      if (a2Price !== null) setGrainEdge(world, M5_REGION_A2, 0, a2Price);
      const context: TickContext = { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions } };
      const result = tick(world, context);
      const demands = result.economy?.markets.find((market) => market.marketId === 0)?.householdDemands ?? [];
      const grain = (block: number) => demands.filter((demand) => demand.popBlockId === block && demand.goodId === M5_GRAIN);
      const sum = (rows: ReturnType<typeof grain>, key: "desiredQuantity" | "fundedQuantity") => rows.reduce((total, row) => total + row[key], 0);
      const a1 = grain(A1_BLOCK);
      return { desired: sum(grain(A2_BLOCK), "desiredQuantity"), funded: sum(grain(A2_BLOCK), "fundedQuantity"), a1Ratio: sum(a1, "fundedQuantity") / sum(a1, "desiredQuantity") };
    };
    const base = funding(null);
    const dear = funding(1_000);
    expect(base.desired).toBeGreaterThan(0);
    expect(dear.desired).toBeCloseTo(base.desired, 6);
    expect(base.funded).toBeCloseTo(base.desired, 6);
    expect(dear.funded).toBeLessThan(base.funded * 0.5);
    expect(dear.a1Ratio).toBeCloseTo(1, 6);
  });
});

describe("S1 §45.15 O6 step 2, item 5: trade ships from the hub and lower-edge provinces", () => {
  const dispatch = (owner: number, edge: -1 | 0 | 1): World => {
    const base = provincePriceScenario();
    const scenario = {
      ...base,
      tradeRoutes: [{ marketAId: 0, marketBId: 1, distanceUnits: 1, baseCapacityRUSDPerDay: 1e9 }],
      markets: base.markets.map((market) =>
        market.id === 1 ? { ...market, priceRUSD: market.priceRUSD.map((price, goodId) => (goodId === M5_GRAIN ? 1 : price)) } : market,
      ),
    };
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const market = world.markets.find((entry) => entry.id === 0);
    if (market === undefined) throw new Error("no market 0");
    market.stockLots = lotListFromLots([{ goodId: M5_GRAIN, ownerBuildingId: owner, quantity: 100 }]);
    setGrainEdge(world, M5_REGION_A2, edge, edge === -1 ? grainPrice(world) / 2 : grainPrice(world));
    runTradeDispatchPhase(world, scenario.definitions, world.dayIndex);
    return world;
  };
  const shipped = (world: World, seller: number): number =>
    world.trade.shipments.filter((shipment) => shipment.sellerBuildingId === seller).reduce((sum, shipment) => sum + shipment.quantity, 0);

  test("a province inside its range does not export", () => {
    expect(shipped(dispatch(A2_WAREHOUSE, 0), A2_WAREHOUSE)).toBe(0);
  });

  test("a province at its lower edge exports and owes its leg to the hub", () => {
    const world = dispatch(A2_WAREHOUSE, -1);
    const quantity = shipped(world, A2_WAREHOUSE);
    expect(quantity).toBeGreaterThan(0);
    const owed = world.trade.freightOwed.find((entry) => entry.buildingId === A2_WAREHOUSE)?.serviceUnits ?? 0;
    // The route's own freight is nothing in this fixture (transportCostPerUnit 0).
    expect(owed).toBeCloseTo(quantity * A2_CARRIAGE_UNITS_PER_KG, 9);
  });

  test("the hub exports and owes no leg", () => {
    const world = dispatch(HUB_WAREHOUSE, 0);
    expect(shipped(world, HUB_WAREHOUSE)).toBeGreaterThan(0);
    expect(world.trade.freightOwed.find((entry) => entry.buildingId === HUB_WAREHOUSE)).toBeUndefined();
  });
});
