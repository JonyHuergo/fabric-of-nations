/**
 * S1 (brief, method step 2): the flow-of-funds probe (`packages/bench/src/flowOfFunds.ts`)
 * on the P7 fixture world (four provinces, two markets) over its first month.
 *
 * The money is somewhere: every holder class's opening cash plus income, less spending,
 * plus its other movements is its closing cash, and the classes together hold exactly
 * the world's designated cash at both ends. The probe only reads the world.
 */

import {
  createEconomyWorld,
  dayIndexToCivilDate,
  designatedCashTotal,
  hashWorld,
  MONEY_TOLERANCE_RUSD,
  populationTotal,
  tick,
} from "@century/sim";

import { cashByClass, createPhaseCashTracker, flowOfFundsMonth, stockCoverDays } from "../../../bench/src/flowOfFunds.js";
import { economyTickContext } from "../fixtures/m3e.js";
import { p7Scenario } from "../fixtures/p7.js";

const sum = (record: Record<string, number>): number => Object.values(record).reduce((a, b) => a + b, 0);

describe("S1 flow of funds", () => {
  test("a month's classes close at what they opened at, and the probe does not change the world", () => {
    const scenario = p7Scenario();
    const defs = scenario.definitions;
    const context = economyTickContext(scenario);
    const world = createEconomyWorld(scenario);

    const opening = cashByClass(world, defs);
    const openingTotal = designatedCashTotal(world.finance);
    expect(Math.abs(sum(opening) - openingTotal)).toBeLessThanOrEqual(MONEY_TOLERANCE_RUSD * 10);

    // Run to the first day of the next month: the tick before it ran the month's close.
    let days = 0;
    do {
      tick(world, context);
      days += 1;
    } while (dayIndexToCivilDate(world.dayIndex).day !== 1);
    expect(world.finance.periodSummaries.length).toBeGreaterThan(0);

    const before = hashWorld(world);
    const month = flowOfFundsMonth(world, defs, opening);
    const cover = stockCoverDays(world, defs, new Float64Array(defs.goods.length).fill(1), days);
    expect(hashWorld(world)).toBe(before);

    // The classes hold the world's designated cash at the close.
    const closingTotal = designatedCashTotal(world.finance);
    expect(Math.abs(month.cashCheck.closingRUSD - closingTotal)).toBeLessThanOrEqual(1e-6 * Math.max(1, closingTotal));
    expect(Math.abs(month.cashCheck.openingRUSD - openingTotal)).toBeLessThanOrEqual(1e-6 * Math.max(1, openingTotal));
    // Cash is conserved in this fixture (no money is issued), so the classes together close
    // at what they opened at.
    expect(Math.abs(month.cashCheck.changeRUSD)).toBeLessThanOrEqual(1e-6 * Math.max(1, openingTotal));

    // Every class balances by its own movements, and the movements of all classes sum to the change.
    let movement = 0;
    for (const flows of Object.values(month.classes)) {
      const change = flows.closingCashRUSD - flows.openingCashRUSD;
      expect(sum(flows.incomeRUSD) - sum(flows.spendingRUSD) + flows.otherRUSD).toBeCloseTo(change, 6);
      movement += change;
    }
    expect(movement).toBeCloseTo(month.cashCheck.changeRUSD, 6);

    // Households earned wages and spent on consumption in the month.
    const lower = month.classes["households.lower"];
    expect(lower).toBeDefined();
    expect(lower?.incomeRUSD["wage-income"] ?? 0).toBeGreaterThan(0);
    expect(lower?.spendingRUSD["consumption-expense"] ?? 0).toBeGreaterThan(0);
    expect(month.lowerStratum.incomeBySourceRUSD["wage-income"]).toBeCloseTo(lower?.incomeRUSD["wage-income"] ?? 0, 6);
    expect(month.lowerStratum.personsInBlocksWithoutWage).toBeLessThanOrEqual(month.lowerStratum.persons);

    // The profession rows hold every person.
    const people = world.popBlocks.reduce((total, block) => total + populationTotal(block), 0);
    expect(month.labour.reduce((total, row) => total + row.persons, 0)).toBe(people);
    expect(Object.keys(cover)).toHaveLength(defs.goods.length);

    // S1 F4: no building has a year of profit yet, so nothing is being expanded; the levels are
    // the world's.
    expect(month.investment).toMatchObject({ live: 0, completed: 0, abandoned: 0, spentRUSD: 0, runsOfAYear: 0 });
    expect(month.investment.buildingLevels).toBe(world.buildings.reduce((total, building) => total + building.level, 0));
  });

  test("the cash each phase moved adds up to each class's change over the month", () => {
    const scenario = p7Scenario();
    const defs = scenario.definitions;
    const world = createEconomyWorld(scenario);
    const tracker = createPhaseCashTracker(world, defs);
    // Phase mode, as the long-run tool runs: the staged mode swaps the day in after its last phase.
    const context = { ...economyTickContext(scenario), integrity: "phase" as const, phaseObserver: tracker.observe };
    const opening = cashByClass(world, defs);
    do {
      tick(world, context);
    } while (dayIndexToCivilDate(world.dayIndex).day !== 1);
    const closing = cashByClass(world, defs);
    const byPhase = tracker.take();
    const keys = new Set([...Object.keys(opening), ...Object.keys(closing)]);
    let moved = 0;
    for (const key of keys) {
      const change = (closing[key] ?? 0) - (opening[key] ?? 0);
      const phases = byPhase[key] ?? {};
      expect(sum(phases)).toBeCloseTo(change, 1);
      moved += Math.abs(change);
    }
    expect(moved).toBeGreaterThan(0);
    // Household cash moves in the market's settlement (wages in, purchases out).
    expect(Object.keys(byPhase["households.lower"] ?? {})).toContain("settlement");
    // A second take starts a new, empty month.
    expect(tracker.take()).toEqual({});
  });
});
