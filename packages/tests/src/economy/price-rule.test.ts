import {
  M3_PRICE_MAX_DAILY_CHANGE,
  M3_PRICE_MAX_RATIO,
  M3_PRICE_MIN_RATIO,
  createEconomyWorld,
  priceRuleReference,
  updateMarketPrices,
} from "@century/sim";
import { marketScenario } from "../fixtures/m3d.js";

// S1 §41: the price rule's reference. D1, normal inventory is not a glut: the stock a market
// holds at its producers' cover target is added to the day's funded demand. D2, the band is
// drawn around the market's own 1900 price, not the world base.

const goods = [{ id: 0, basePrice1900RUSD: 1 }];

describe("S1 §41 D2: the band around the market's own 1900 price", () => {
  test("a market that opens at a quarter of the world base can still fall", () => {
    const market = { id: 0, priceRUSD: [0.25] };
    const [update] = updateMarketPrices(market, goods, [0], [10], { referencePriceByGood: [0.25] });
    expect(update?.newPriceRUSD).toBeCloseTo(0.25 * (1 - M3_PRICE_MAX_DAILY_CHANGE), 12);
  });

  test("against the world base the same market is pinned at the floor", () => {
    const market = { id: 0, priceRUSD: [0.25] };
    const [update] = updateMarketPrices(market, goods, [0], [10]);
    expect(update?.newPriceRUSD).toBeCloseTo(M3_PRICE_MIN_RATIO, 12);
  });

  test("the cap is four times the market's own price", () => {
    const market = { id: 0, priceRUSD: [0.25] };
    for (let day = 0; day < 200; day += 1) updateMarketPrices(market, goods, [10], [0], { referencePriceByGood: [0.25] });
    expect(market.priceRUSD[0]).toBeCloseTo(0.25 * M3_PRICE_MAX_RATIO, 12);
  });

  test("a reference that is not positive falls back to the world base", () => {
    const market = { id: 0, priceRUSD: [0.25] };
    const [update] = updateMarketPrices(market, goods, [0], [10], { referencePriceByGood: [0] });
    expect(update?.newPriceRUSD).toBeCloseTo(M3_PRICE_MIN_RATIO, 12);
  });
});

describe("S1 §41 D1: normal inventory is not a glut", () => {
  // One unit a day of demand and a 60-day cover target: the sellable supply is the opening
  // stock plus the day's output.
  test("a stock at the cover target holds the price", () => {
    const market = { id: 0, priceRUSD: [1] };
    const [update] = updateMarketPrices(market, goods, [1], [61], { targetStockByGood: [60] });
    expect(update?.imbalance).toBeCloseTo(0, 12);
    expect(update?.newPriceRUSD).toBeCloseTo(1, 12);
  });

  test("the same stock without a target reads as a glut", () => {
    const market = { id: 0, priceRUSD: [1] };
    const [update] = updateMarketPrices(market, goods, [1], [61]);
    expect(update?.newPriceRUSD).toBeCloseTo(1 - M3_PRICE_MAX_DAILY_CHANGE, 12);
  });

  test("below the target the price rises, above it falls, by the gap's share of the target", () => {
    const short = { id: 0, priceRUSD: [1] };
    const [rise] = updateMarketPrices(short, goods, [1], [55], { targetStockByGood: [60] });
    expect(rise?.imbalance).toBeCloseTo(6 / 61, 12);
    expect(rise?.newPriceRUSD).toBeGreaterThan(1);
    const long = { id: 0, priceRUSD: [1] };
    const [fall] = updateMarketPrices(long, goods, [1], [67], { targetStockByGood: [60] });
    expect(fall?.imbalance).toBeCloseTo(-6 / 67, 12);
    expect(fall?.newPriceRUSD).toBeLessThan(1);
  });

  test("an invalid target stock is rejected", () => {
    const market = { id: 0, priceRUSD: [1] };
    expect(() => updateMarketPrices(market, goods, [1], [1], { targetStockByGood: [-1] })).toThrow(RangeError);
    expect(() => updateMarketPrices(market, goods, [1], [1], { targetStockByGood: [Number.NaN] })).toThrow(RangeError);
  });
});

describe("S1 §41 priceRuleReference", () => {
  test("targets are the cover target times the smoothed offtake, none before the first day", () => {
    const scenario = marketScenario();
    const world = createEconomyWorld(scenario, { seed: 1 });
    const market = world.markets[0]!;
    expect(priceRuleReference(world, scenario.definitions, market).targetStockByGood).toBeUndefined();
    market.offtakeSmoothed = scenario.definitions.goods.map(() => 2);
    const target = priceRuleReference(world, scenario.definitions, market).targetStockByGood ?? [];
    for (const good of scenario.definitions.goods) {
      const expected = good.stockCoverTargetDays === undefined || good.storable === false ? 0 : 2 * good.stockCoverTargetDays;
      expect(target[good.id]).toBeCloseTo(expected, 12);
    }
  });

  test("the band reference is the market's base-period price", () => {
    const scenario = marketScenario();
    const world = createEconomyWorld(scenario, { seed: 1 });
    const market = world.markets[0]!;
    const base = world.priceIndex.basePrices.find((entry) => entry.marketId === market.id)?.prices ?? [];
    const reference = priceRuleReference(world, scenario.definitions, market).referencePriceByGood ?? [];
    for (const good of scenario.definitions.goods) {
      const expected = good.key === "gold" || good.key === "silver" ? good.basePrice1900RUSD : base[good.id];
      expect(reference[good.id]).toBeCloseTo(expected ?? 0, 12);
    }
  });
});
