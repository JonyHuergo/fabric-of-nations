/**
 * S1 F6b (plan §32.4, Q128 to Q131): casual trade and carrying in towns.
 *
 * - Pass C sells the casual supply only into the households' funded demand that the formal
 *   lots left unmet, pro rata; the formal sellers' takings are the same with or without it.
 * - Past the unmet demand, more casual workers sell no more, so income per worker falls.
 * - On the 1900 world: who supplies (the idle town workers of the lower stratum's wage
 *   professions), the output per worker (a tenth of the formal makers'), the split (p × q);
 *   and a day's settlement: the buyers' casual spend reaches the casual workers' households
 *   in full, as casual income, with designated cash unchanged.
 */

import { loadM11World } from "@century/data";
import {
  accountSubtypeAt,
  casualOutputPerWorker,
  casualSupplyByMarket,
  casualTakings,
  CASUAL_PRODUCTIVITY_SHARE,
  createEconomyWorld,
  designatedCashTotal,
  isSelfEmployedProfession,
  labourEligibleWorkforce,
  runMarketDay,
  tickPhaseMode,
  type MarketDayInput,
  type MarketDayResult,
} from "@century/sim";
import { GRAIN_ID, household, marketInput, marketScenario } from "../fixtures/m3d.js";

function casualOf(result: MarketDayResult): { readonly sold: number; readonly spend: number } {
  const flows = result.columns?.flows;
  if (flows === undefined) throw new Error("no market columns");
  let spend = 0;
  for (const amount of flows.casualSpend) spend += amount;
  return { sold: flows.casualSold[0] ?? 0, spend };
}

function formalTakings(result: MarketDayResult): number {
  const flows = result.columns?.flows;
  if (flows === undefined) throw new Error("no market columns");
  return flows.householdSellerAmount.reduce((total, amount) => total + amount, 0);
}

/** One market day of the M3d fixture: a grain lot of `lot`, households wanting `demands`, and a casual supply of grain. */
function day(lot: number, demands: readonly number[], casual: number | null, workers: readonly number[] = [1]): MarketDayResult {
  const scenario = marketScenario({ produce: false, lots: [{ goodId: GRAIN_ID, ownerBuildingId: 0, quantity: lot }] });
  const world = createEconomyWorld(scenario, { seed: 1 });
  const input: MarketDayInput = {
    ...marketInput(scenario, world, demands.map((quantity, block) => household(block, 1, GRAIN_ID, quantity))),
    ...(casual === null ? {} : { casual: { goodIds: [GRAIN_ID], quantity: [casual], blockIds: workers.map((_, i) => 10 + i), workers } }),
  };
  return runMarketDay(world, scenario.definitions, input);
}

describe("S1 F6b: Pass C sells casual output only into unmet demand", () => {
  test("it fills the demand the formal lots left, and the formal sellers take the same", () => {
    const without = day(10, [16], null);
    const withCasual = day(10, [16], 4);
    expect(without.householdDemands[0]?.fulfilledQuantity).toBeCloseTo(10, 9);
    expect(withCasual.householdDemands[0]?.fulfilledQuantity).toBeCloseTo(14, 9);
    expect(casualOf(withCasual).sold).toBeCloseTo(4, 9);
    expect(casualOf(withCasual).spend).toBeCloseTo(4 * (withCasual.openingPrices[GRAIN_ID] ?? 0), 9);
    expect(formalTakings(withCasual)).toBeCloseTo(formalTakings(without), 9);
    // The casual output never enters the stock.
    expect(withCasual.inventory[GRAIN_ID]?.closingStock).toBeCloseTo(0, 9);
  });

  test("it sells nothing where the formal lots cover the demand", () => {
    const result = day(10, [6], 50);
    expect(casualOf(result).sold).toBe(0);
    expect(result.householdDemands[0]?.fulfilledQuantity).toBeCloseTo(6, 9);
  });

  test("it sells exactly the unmet part, pro rata among households, and no more however many crowd in", () => {
    const some = day(10, [8, 8], 20, [1]);
    const twice = day(10, [8, 8], 40, [1, 1]);
    expect(casualOf(some).sold).toBeCloseTo(6, 9);
    expect(some.householdDemands.map((demand) => demand.fulfilledQuantity)).toEqual([8, 8]);
    // Twice the casual workers sell the same: income per worker halves.
    expect(casualOf(twice).sold).toBeCloseTo(6, 9);
    expect(casualOf(twice).spend).toBeCloseTo(casualOf(some).spend, 9);
    expect(casualOf(twice).spend / 2).toBeCloseTo(casualOf(some).spend / 1 / 2, 9);
  });

  test("the takings are shared in proportion to the casual workers, to the cent", () => {
    const result = day(10, [16], 6, [1, 2, 3]);
    const flows = result.columns?.flows;
    if (flows === undefined) throw new Error("no market columns");
    const takings = casualTakings(flows);
    const total = casualOf(result).spend;
    expect(takings.blockIds).toEqual([10, 11, 12]);
    expect(takings.amounts.reduce((sum, amount) => sum + amount, 0)).toBe(total);
    expect(takings.amounts[0]).toBeCloseTo(total / 6, 9);
    expect(takings.amounts[2]).toBeCloseTo(total / 2, 9);
  });
});

describe("S1 F6b: casual work in the 1900 world", () => {
  test("who supplies, how much a worker makes, the split, and one settled day", () => {
    const scenario = loadM11World();
    const defs = scenario.definitions;
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const commerce = defs.goods.find((good) => good.key === "commerce")!.id;
    const transport = defs.goods.find((good) => good.key === "transport-services")!.id;

    // A tenth of the formal makers' output per worker.
    expect(CASUAL_PRODUCTIVITY_SHARE).toBe(0.1);
    expect(casualOutputPerWorker(defs, commerce)).toBeCloseTo(5.94, 2);
    expect(casualOutputPerWorker(defs, transport)).toBeCloseTo(4.5, 2);

    // Who: the idle town workers of the lower stratum's wage professions.
    const supply = casualSupplyByMarket(world, defs, [commerce, transport]);
    expect(supply.size).toBeGreaterThan(40);
    const professionById = new Map(defs.professions.map((profession) => [profession.id, profession]));
    const assigned = new Map<number, number>();
    for (const list of [world.employment, world.labourMarket.institutionEmployment, world.labourMarket.householdEmployment]) {
      for (const entry of list) assigned.set(entry.popBlockId, (assigned.get(entry.popBlockId) ?? 0) + entry.workers);
    }
    const blockById = new Map(world.popBlocks.map((block) => [block.id, block]));
    for (const [marketId, entry] of supply) {
      const market = world.markets.find((candidate) => candidate.id === marketId)!;
      let workers = 0;
      entry.blockIds.forEach((blockId, item) => {
        const block = blockById.get(blockId)!;
        const profession = professionById.get(block.professionId)!;
        expect(profession.stratum).toBe("lower");
        expect(isSelfEmployedProfession(profession)).toBe(false);
        const idle = labourEligibleWorkforce(block, profession) - (assigned.get(blockId) ?? 0);
        expect(entry.workers[item]).toBeCloseTo(idle * block.urbanShare, 6);
        workers += entry.workers[item] ?? 0;
      });
      // The split: each good's workers ∝ p × q; its output is its workers × q.
      const q = [casualOutputPerWorker(defs, commerce), casualOutputPerWorker(defs, transport)];
      const p = [market.priceRUSD[commerce] ?? 0, market.priceRUSD[transport] ?? 0];
      const value = p[0]! * q[0]! + p[1]! * q[1]!;
      expect(entry.quantity[0]).toBeCloseTo((workers * p[0]! * q[0]! * q[0]!) / value, 3);
      expect(entry.quantity[1]).toBeCloseTo((workers * p[1]! * q[1]! * q[1]!) / value, 3);
    }

    // Every block holds a casual-income account.
    const table = world.finance.accounts;
    let casualAccounts = 0;
    for (let position = 0; position < table.count; position += 1) if (accountSubtypeAt(table, position) === "casual-income") casualAccounts += 1;
    expect(casualAccounts).toBe(world.popBlocks.length);

    // One day: the buyers' casual spend is the sellers' casual income, designated cash unchanged.
    const casualIncome = (): number => {
      let total = 0;
      for (let position = 0; position < table.count; position += 1) {
        if (accountSubtypeAt(world.finance.accounts, position) === "casual-income") total += world.finance.accounts.balance[position] ?? 0;
      }
      return total;
    };
    const cashBefore = designatedCashTotal(world.finance);
    const incomeBefore = casualIncome();
    const result = tickPhaseMode(world, { population: { definitions: scenario.population.definitions }, economy: { definitions: defs }, detail: "summary" });
    let spend = 0;
    let sold = 0;
    for (const market of result.economy?.markets ?? []) {
      const flows = market.columns?.flows;
      if (flows === undefined) continue;
      for (const amount of flows.casualSpend) spend += amount;
      for (const quantity of flows.casualSold) sold += quantity;
    }
    expect(sold).toBeGreaterThan(0);
    expect(casualIncome() - incomeBefore).toBeCloseTo(spend, 2);
    expect(Math.abs(designatedCashTotal(world.finance) - cashBefore)).toBeLessThan(1e-3);
  });
});
