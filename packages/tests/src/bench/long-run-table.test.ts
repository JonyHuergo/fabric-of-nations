/**
 * S1: the long-run tool's yearly table (`packages/bench/src/longRunTable.ts`) on
 * hand-made input. No world is loaded.
 */

import {
  createBoundRuns,
  demographyYearTotals,
  longestBoundRuns,
  markBoundPairActive,
  recordBoundDay,
  renderYearTable,
  weightedWorldPrice,
  wagePaymentDay,
  type YearRow,
} from "../../../bench/src/longRunTable.js";

describe("S1 long-run table", () => {
  const rows = [
    { countryId: 1, year: 1900, populationStart: 1000, births: 40, deaths: 30, populationEnd: 1010 },
    { countryId: 2, year: 1900, populationStart: 3000, births: 90, deaths: 100, populationEnd: 2990 },
    { countryId: 1, year: 1901, populationStart: 1010, births: 41, deaths: 29, populationEnd: 1022 },
  ];

  it("sums every country's row of a year (S1 plan F5: the P7 script summed an absent field)", () => {
    const totals = demographyYearTotals(rows, 1900);
    expect(totals).not.toBeNull();
    expect(totals?.populationStart).toBe(4000);
    expect(totals?.births).toBe(130);
    expect(totals?.deaths).toBe(130);
    expect(totals?.birthsPer1000).toBeCloseTo(32.5, 12);
    expect(totals?.deathsPer1000).toBeCloseTo(32.5, 12);
  });

  it("reports a year the simulation has not closed as not recorded", () => {
    expect(demographyYearTotals(rows, 1902)).toBeNull();
  });

  it("weights market prices and skips markets that do not price the good", () => {
    const markets = [
      { priceRUSD: [2, 0], weight: 1 },
      { priceRUSD: [4, 3], weight: 3 },
    ];
    expect(weightedWorldPrice(markets, 0)).toBeCloseTo(3.5, 12);
    expect(weightedWorldPrice(markets, 1)).toBeCloseTo(3, 12);
    expect(weightedWorldPrice([], 0)).toBe(0);
  });

  it("gives 0.25 ÷ the mean opening multiplier when every market sits at the floor (S1 plan F1)", () => {
    const base = 10;
    const multipliers = [0.25, 0.3, 0.4, 0.6343];
    const opening = multipliers.map((m) => ({ priceRUSD: [base * m], weight: 1 }));
    const atFloor = multipliers.map(() => ({ priceRUSD: [base * 0.25], weight: 1 }));
    const mean = multipliers.reduce((a, b) => a + b, 0) / multipliers.length;
    expect(weightedWorldPrice(atFloor, 0) / weightedWorldPrice(opening, 0)).toBeCloseTo(0.25 / mean, 12);
  });

  it("measures the longest consecutive run at a bound, among traded pairs only", () => {
    const runs = createBoundRuns(2, 3);
    // Market 0, good 1: at the bound days 0-2, off day 3, on days 4-8 (5 days).
    for (let day = 0; day < 9; day += 1) recordBoundDay(runs, 0, 1, day !== 3, day);
    // Market 1, good 2: at the bound all 9 days but never traded.
    for (let day = 0; day < 9; day += 1) recordBoundDay(runs, 1, 2, true, day);
    markBoundPairActive(runs, 0, 1);
    const longest = longestBoundRuns(runs, 5);
    expect(longest).toEqual([{ marketIndex: 0, goodId: 1, days: 5, endDay: 8 }]);
    markBoundPairActive(runs, 1, 2);
    expect(longestBoundRuns(runs, 1)[0]).toEqual({ marketIndex: 1, goodId: 2, days: 9, endDay: 8 });
  });

  it("renders the P7 columns and marks an unrecorded demographic year", () => {
    const row: YearRow = {
      date: "1901-01-01",
      dayIndex: 365,
      populationM: 1581.1,
      demography: null,
      agriculturalShare: 0.625,
      unemployment: 0.088,
      urbanShare: 0.191,
      lowerBelowSubsistence: 0.774,
      laborersLabourForceM: 130.2,
      laborersUnemployment: 0.145,
      peasantsM: 181.6,
      cottonOverCrop: 0.81,
      grainPriceIndex: 0.66,
      producePriceIndex: 0.64,
      produceStockDays: 36,
      movedProfessionM: 6.21,
      movedProvinceM: 2.83,
      textilesPerDay: 2_500_000,
      productPerHeadRUSD: 300,
      longestBoundRunDays: 12,
      wallSeconds: 450,
    };
    const table = renderYearTable([row]);
    const lines = table.trim().split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[2]).toContain("| 1901 | 1581.1 | not recorded | 62.5 % | 8.8 % |");
    expect(lines[2]).toContain("130.2, 14.5 %");
    expect(lines[2]).toContain("0.66 / 0.64");
    expect(lines[2]).toContain("6.21 / 2.83");
  });
  it("counts workers by the share of the day's wage their building paid (S1 F8, Q140 (a))", () => {
    const producers = [
      { buildingId: 1, wagesPaidRUSD: 0, wageObligationRUSD: 100, unpaidWagesRUSD: 100 },
      { buildingId: 2, wagesPaidRUSD: 40, wageObligationRUSD: 100, unpaidWagesRUSD: 60 },
      { buildingId: 3, wagesPaidRUSD: 100, wageObligationRUSD: 100, unpaidWagesRUSD: 0 },
      { buildingId: 4, wagesPaidRUSD: 0, wageObligationRUSD: 0, unpaidWagesRUSD: 0 },
    ];
    const employment = [
      { buildingInstanceId: 1, professionId: 10, workers: 7 },
      { buildingInstanceId: 1, professionId: 20, workers: 3 },
      { buildingInstanceId: 2, professionId: 10, workers: 5 },
      { buildingInstanceId: 3, professionId: 10, workers: 11 },
      { buildingInstanceId: 4, professionId: 10, workers: 13 },
      { buildingInstanceId: 9, professionId: 10, workers: 17 },
    ];
    const stratumOf = new Map([
      [10, "lower"],
      [20, "middle"],
    ]);
    const day = wagePaymentDay(producers, employment, stratumOf);
    expect(day.workersInPayingBuildings).toBe(26);
    expect(day.paidNothing).toBe(10);
    expect(day.lowerStratumPaidNothing).toBe(7);
    expect(day.paidInPart).toBe(5);
    expect(day.paidInFull).toBe(11);
    expect(day.obligationRUSD).toBe(300);
    expect(day.unpaidRUSD).toBe(160);
    expect(day.unpaidShare).toBeCloseTo(160 / 300, 12);
    expect(wagePaymentDay([], employment, stratumOf).unpaidShare).toBeNull();
  });
});
