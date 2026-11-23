/**
 * S1: the yearly table of the long-run tool (`longRun.ts`), as pure functions so a test
 * can check them on hand-made input. Bench only: nothing here is part of a simulation
 * result, and nothing here is read by the simulation.
 *
 * The columns are those of the P7 completion report §4.2 plus the S1 acceptance metrics
 * (plan `docs/statecraft/plans/S01_PLAN.md` §7).
 */

/** One country's closed demographic year, as `world.demography.years` stores it. */
export interface DemographyYearRow {
  readonly countryId: number;
  readonly year: number;
  readonly populationStart: number;
  readonly births: number;
  readonly deaths: number;
  readonly populationEnd: number;
}

export interface DemographyYearTotals {
  readonly year: number;
  readonly populationStart: number;
  readonly births: number;
  readonly deaths: number;
  /** Births per 1,000 of the population at the start of the year. */
  readonly birthsPer1000: number;
  /** Deaths per 1,000 of the population at the start of the year. */
  readonly deathsPer1000: number;
}

/**
 * The world's births and deaths of one calendar year, summed over every country's row of
 * that year. `world.demography.years` is a flat list with one row per country and year
 * (S1 plan F5: the P7 script summed a field that does not exist). Null when the year has
 * no row yet: the year is closed by the simulation at the year boundary.
 */
export function demographyYearTotals(
  rows: readonly DemographyYearRow[],
  year: number,
): DemographyYearTotals | null {
  let populationStart = 0;
  let births = 0;
  let deaths = 0;
  let found = false;
  for (const row of rows) {
    if (row.year !== year) continue;
    found = true;
    populationStart += row.populationStart;
    births += row.births;
    deaths += row.deaths;
  }
  if (!found) return null;
  return {
    year,
    populationStart,
    births,
    deaths,
    birthsPer1000: populationStart > 0 ? (1000 * births) / populationStart : 0,
    deathsPer1000: populationStart > 0 ? (1000 * deaths) / populationStart : 0,
  };
}

export interface MarketPrices {
  readonly priceRUSD: readonly number[];
  /**
   * Weight of the market in the world mean. The P7 script meant the province count, but
   * the live market has no province list, so every weight was 1; the tool keeps 1 so its
   * index is the P7 report's.
   */
  readonly weight: number;
}

/**
 * The world price of a good: the weighted mean of the markets' prices over the markets
 * that price the good (P7 report §4.2, "grain / produce price"). The index divides this
 * by its value on the first day. With weights of 1 and every market at the lower bound
 * (0.25 × the world base price), the index is 0.25 ÷ the mean opening multiplier, 0.632
 * for the 1900 markets (S1 plan F1).
 */
export function weightedWorldPrice(markets: readonly MarketPrices[], goodId: number): number {
  let weighted = 0;
  let weight = 0;
  for (const market of markets) {
    const price = market.priceRUSD[goodId] ?? 0;
    if (price > 0) {
      weighted += price * market.weight;
      weight += market.weight;
    }
  }
  return weight > 0 ? weighted / weight : 0;
}

/**
 * Consecutive days each market × good pair has spent at a price bound (S1 acceptance:
 * "no price at a bound for more than a year"). `current[i]` is the run that is still
 * going; `longest[i]` the longest finished or current run; `active[i]` is 1 once the pair
 * has had any stock, production, input use or household purchase, so pairs nobody trades
 * are not reported.
 */
export interface BoundRuns {
  readonly goodCount: number;
  readonly current: Int32Array;
  readonly longest: Int32Array;
  readonly longestEndDay: Int32Array;
  readonly active: Uint8Array;
}

export function createBoundRuns(marketCount: number, goodCount: number): BoundRuns {
  const n = marketCount * goodCount;
  return {
    goodCount,
    current: new Int32Array(n),
    longest: new Int32Array(n),
    longestEndDay: new Int32Array(n).fill(-1),
    active: new Uint8Array(n),
  };
}

/** Record one day of one pair: whether its price ended the day at a bound. */
export function recordBoundDay(
  runs: BoundRuns,
  marketIndex: number,
  goodId: number,
  atBound: boolean,
  dayIndex: number,
): void {
  const i = marketIndex * runs.goodCount + goodId;
  const run = atBound ? (runs.current[i] ?? 0) + 1 : 0;
  runs.current[i] = run;
  if (run > (runs.longest[i] ?? 0)) {
    runs.longest[i] = run;
    runs.longestEndDay[i] = dayIndex;
  }
}

export function markBoundPairActive(runs: BoundRuns, marketIndex: number, goodId: number): void {
  runs.active[marketIndex * runs.goodCount + goodId] = 1;
}

export interface LongestBoundRun {
  readonly marketIndex: number;
  readonly goodId: number;
  readonly days: number;
  readonly endDay: number;
}

/** The `count` longest runs among active pairs, longest first, ties by market then good. */
export function longestBoundRuns(runs: BoundRuns, count: number): LongestBoundRun[] {
  const list: LongestBoundRun[] = [];
  for (let i = 0; i < runs.longest.length; i += 1) {
    const days = runs.longest[i] ?? 0;
    if (days === 0 || runs.active[i] !== 1) continue;
    list.push({
      marketIndex: Math.floor(i / runs.goodCount),
      goodId: i % runs.goodCount,
      days,
      endDay: runs.longestEndDay[i] ?? -1,
    });
  }
  list.sort((a, b) => b.days - a.days || a.marketIndex - b.marketIndex || a.goodId - b.goodId);
  return list.slice(0, count);
}

/** One row of the yearly table: the state on 1 January and the flows of the year before. */
export interface YearRow {
  readonly date: string;
  readonly dayIndex: number;
  readonly populationM: number;
  /** The demographic record of the year before, when the simulation has closed it. */
  readonly demography: DemographyYearTotals | null;
  readonly agriculturalShare: number;
  readonly unemployment: number;
  readonly urbanShare: number;
  readonly lowerBelowSubsistence: number;
  readonly laborersLabourForceM: number;
  readonly laborersUnemployment: number;
  /** The peasants' labour force (the P7 report's "Peasants (M)"). */
  readonly peasantsM: number;
  readonly cottonOverCrop: number | null;
  readonly grainPriceIndex: number;
  readonly producePriceIndex: number;
  readonly produceStockDays: number | null;
  readonly movedProfessionM: number | null;
  readonly movedProvinceM: number | null;
  /** World textile output, mean kg a day over the year before. */
  readonly textilesPerDay: number | null;
  /**
   * World final market product per head over the year before, at 1900 world base prices
   * (RUSD per person per year): Σ over goods of (production − use as an input) × the
   * good's 1900 base price, divided by the mean population. Peasants' own consumption in
   * kind is outside the market and not counted.
   */
  readonly productPerHeadRUSD: number | null;
  /** The longest run so far of any traded market × good at a price bound, in days. */
  readonly longestBoundRunDays: number;
  readonly wallSeconds: number;
}

const pct = (x: number): string => `${(100 * x).toFixed(1)} %`;
const fixed = (x: number | null, digits: number): string => (x === null ? "–" : x.toFixed(digits));

/** The yearly table in the layout of the P7 report §4.2, with the S1 columns after it. */
export function renderYearTable(rows: readonly YearRow[]): string {
  const header = [
    "1 January",
    "Population (M)",
    "Births / deaths per 1,000 in the year before",
    "Agricultural share",
    "Unemployment",
    "Urban share",
    "Lower stratum below subsistence",
    "Laborers: labour force (M), unemployment",
    "Peasants: labour force (M)",
    "Cotton ÷ 1900 crop",
    "Grain / produce price",
    "Produce stock (days)",
    "Moved profession / province in the last month (M)",
    "Textiles (kg a day)",
    "Product per head (1900 RUSD a year)",
    "Longest run at a price bound (days)",
  ];
  const lines = [`| ${header.join(" | ")} |`, `|${header.map(() => "---").join("|")}|`];
  for (const row of rows) {
    const demography =
      row.demography === null
        ? "not recorded"
        : `${row.demography.birthsPer1000.toFixed(1)} / ${row.demography.deathsPer1000.toFixed(1)}`;
    const moved =
      row.movedProfessionM === null || row.movedProvinceM === null
        ? "–"
        : `${row.movedProfessionM.toFixed(2)} / ${row.movedProvinceM.toFixed(2)}`;
    lines.push(
      `| ${[
        row.date.slice(0, 4),
        row.populationM.toFixed(1),
        demography,
        pct(row.agriculturalShare),
        pct(row.unemployment),
        pct(row.urbanShare),
        pct(row.lowerBelowSubsistence),
        `${row.laborersLabourForceM.toFixed(1)}, ${pct(row.laborersUnemployment)}`,
        row.peasantsM.toFixed(1),
        fixed(row.cottonOverCrop, 2),
        `${row.grainPriceIndex.toFixed(2)} / ${row.producePriceIndex.toFixed(2)}`,
        row.produceStockDays === null ? "–" : Math.round(row.produceStockDays).toLocaleString("en-GB"),
        moved,
        row.textilesPerDay === null ? "–" : Math.round(row.textilesPerDay).toLocaleString("en-GB"),
        fixed(row.productPerHeadRUSD, 1),
        String(row.longestBoundRunDays),
      ].join(" | ")} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

/** S1 F8 (Q140 (a)): one producer's wage settlement on a day (a subset of `ProducerSettlement`). */
export interface ProducerWageRow {
  readonly buildingId: number;
  readonly wagesPaidRUSD: number;
  readonly wageObligationRUSD: number;
  readonly unpaidWagesRUSD: number;
}

/** One employment row: workers of a profession assigned to a building. */
export interface EmploymentRow {
  readonly buildingInstanceId: number;
  readonly professionId: number;
  readonly workers: number;
}

/**
 * S1 F8 (Q140 (a)): the day's wage payment. Workers are counted in the building that employs
 * them, by the share of that day's wage obligation the building paid: nothing (< 1 %), in part
 * (1 to 99 %) or in full (≥ 99 %), the bands of plan §35.12. Workers in buildings with no wage
 * obligation that day have no row and are not counted. The unpaid share is the producers'
 * unpaid wages over their obligation. All workers count as employed in the labour figures.
 */
export interface WagePaymentDay {
  readonly workersInPayingBuildings: number;
  readonly paidNothing: number;
  readonly paidInPart: number;
  readonly paidInFull: number;
  readonly lowerStratumPaidNothing: number;
  readonly obligationRUSD: number;
  readonly unpaidRUSD: number;
  /** Unpaid over obligation; null when no producer owed a wage. */
  readonly unpaidShare: number | null;
}

export const PAID_NOTHING_BELOW = 0.01;
export const PAID_IN_FULL_FROM = 0.99;

export function wagePaymentDay(
  producers: readonly ProducerWageRow[],
  employment: readonly EmploymentRow[],
  stratumOf: ReadonlyMap<number, string>,
): WagePaymentDay {
  const paidShare = new Map<number, number>();
  let obligationRUSD = 0;
  let unpaidRUSD = 0;
  for (const p of producers) {
    obligationRUSD += p.wageObligationRUSD;
    unpaidRUSD += p.unpaidWagesRUSD;
    if (p.wageObligationRUSD > 0) paidShare.set(p.buildingId, p.wagesPaidRUSD / p.wageObligationRUSD);
  }
  let workersInPayingBuildings = 0;
  let paidNothing = 0;
  let paidInPart = 0;
  let paidInFull = 0;
  let lowerStratumPaidNothing = 0;
  for (const row of employment) {
    const share = paidShare.get(row.buildingInstanceId);
    if (share === undefined) continue;
    workersInPayingBuildings += row.workers;
    if (share < PAID_NOTHING_BELOW) {
      paidNothing += row.workers;
      if (stratumOf.get(row.professionId) === "lower") lowerStratumPaidNothing += row.workers;
    } else if (share < PAID_IN_FULL_FROM) paidInPart += row.workers;
    else paidInFull += row.workers;
  }
  return {
    workersInPayingBuildings,
    paidNothing,
    paidInPart,
    paidInFull,
    lowerStratumPaidNothing,
    obligationRUSD,
    unpaidRUSD,
    unpaidShare: obligationRUSD > 0 ? unpaidRUSD / obligationRUSD : null,
  };
}
