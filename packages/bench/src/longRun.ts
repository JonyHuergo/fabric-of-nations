/**
 * S1: the long-run tool (promoted from the untracked P7 script `scratch/longrun.mjs`).
 *
 * Runs the 1900 world with no player actions and writes, on 1 January of every year, the
 * yearly table of the P7 completion report §4.2 and the S1 acceptance metrics (S1 plan
 * §7) as JSON and Markdown. Bench only: it reads the world between ticks and never
 * changes it, except `--ai off`, which switches the country AI off before the first day
 * (experiment E7).
 *
 * Usage (from packages/bench, after `pnpm run build:libs` and `pnpm -F @century/bench build`):
 *
 *   node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/e0
 *     [--seed 20261023] [--ai on|off] [--checkpoints] [--funds]
 *
 * Outputs in `--out`: `longrun.log`, `years.json` (rows and per-country detail, rewritten
 * every year), `years.md`; with `--checkpoints` a save of the world on each 1 January; with
 * `--funds` the monthly flow of funds (`flowOfFunds.ts`) in `funds.jsonl` and `funds.md`.
 * Every run also writes `wages.jsonl` (S1 F8, Q140 (a)): on the first day of each month the tick
 * runs in full detail, and the producers' wage settlement of that day gives the workers paid
 * nothing, in part and in full, and the wage share unpaid (`wagePaymentDay`). Full detail adds
 * observation only; it gives the same world as summary detail (`performance-invariants`).
 */

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadM11World } from "@century/data";
import {
  adultEquivalents,
  buildProvinceOwnerMap,
  createDemandPlanOutput,
  createEconomyWorld,
  dayIndexToCivilDate,
  demandSystemOf,
  hashWorld,
  M3_PRICE_MAX_RATIO,
  M3_PRICE_MIN_RATIO,
  planHouseholdDemand,
  populationTotal,
  serializeWorld,
  tickPhaseMode,
  type TickContext,
  type World,
} from "@century/sim";
import { countryLabourMarketSnapshot, labourSnapshotContext } from "@century/sim-worker/labour";

import { cashByClass, createPhaseCashTracker, flowOfFundsMonth, stockCoverDays, type FlowOfFundsMonth } from "./flowOfFunds.js";
import {
  createBoundRuns,
  demographyYearTotals,
  longestBoundRuns,
  markBoundPairActive,
  recordBoundDay,
  renderYearTable,
  wagePaymentDay,
  weightedWorldPrice,
  type YearRow,
} from "./longRunTable.js";

interface Options {
  readonly years: number;
  readonly outDir: string;
  readonly seed: number;
  readonly ai: boolean;
  readonly checkpoints: boolean;
  readonly funds: boolean;
}

function parseOptions(argv: readonly string[]): Options {
  const value = (name: string): string | undefined => {
    const at = argv.indexOf(name);
    return at >= 0 ? argv[at + 1] : undefined;
  };
  const years = Number(value("--years") ?? "2");
  const seed = Number(value("--seed") ?? "20261023");
  const ai = (value("--ai") ?? "on") !== "off";
  const outDir = value("--out");
  if (!Number.isInteger(years) || years < 1 || years > 100) throw new RangeError("--years must be 1..100");
  if (!Number.isInteger(seed)) throw new RangeError("--seed must be an integer");
  if (outDir === undefined) throw new RangeError("--out <dir> is required");
  return { years, outDir, seed, ai, checkpoints: argv.includes("--checkpoints"), funds: argv.includes("--funds") };
}

/** USDA 1905: the 1900 world lint crop in kg (the P5b test's figure). */
const COTTON_SOURCED_KG = 3_446_003_149.34;
const MAJOR = ["USA", "GBR", "DEU", "FRA", "RUS", "AUT", "ITA", "JPN", "CHN", "BIN", "BRA", "MEX"] as const;
/** Relative tolerance for "at the bound": the bound is applied with Math.min/Math.max, so equality is exact up to rounding. */
const BOUND_TOLERANCE = 1e-9;

function main(): void {
  const options = parseOptions(process.argv.slice(2));
  mkdirSync(options.outDir, { recursive: true });
  const logFile = join(options.outDir, "longrun.log");
  const log = (line: string): void => {
    console.log(line);
    appendFileSync(logFile, `${line}\n`);
  };

  const scenario = loadM11World();
  const defs = scenario.definitions;
  const world: World = createEconomyWorld(scenario, { seed: options.seed });
  if (!options.ai) world.countryAI.enabled = false;
  // With --funds, the probe sums cash by holder class at every phase boundary (bench only).
  const phaseCash = options.funds ? createPhaseCashTracker(world, defs) : null;
  const context: TickContext = {
    population: { definitions: scenario.population.definitions },
    economy: { definitions: defs },
    detail: "summary",
    ...(phaseCash === null ? {} : { phaseObserver: phaseCash.observe }),
  };
  // S1 F8 (Q140 (a)): the first day of each month runs in full detail for the wage rows.
  const fullContext: TickContext = { ...context, detail: "full" };
  const wagesFile = join(options.outDir, "wages.jsonl");
  writeFileSync(wagesFile, "");
  const goodId = (key: string): number => {
    const good = defs.goods.find((g) => g.key === key);
    if (good === undefined) throw new RangeError(`no good ${key}`);
    return good.id;
  };
  const GOODS = {
    cotton: goodId("cotton"),
    grain: goodId("grain"),
    produce: goodId("produce"),
    textiles: goodId("textiles"),
  };
  const professionId = (key: string): number => {
    const profession = defs.professions.find((p) => p.key === key);
    if (profession === undefined) throw new RangeError(`no profession ${key}`);
    return profession.id;
  };
  const LABORERS = professionId("laborers");
  const PEASANTS = professionId("peasants");
  const professionKey = new Map(defs.professions.map((p) => [p.id, p.key]));
  const stratumOf = new Map(defs.professions.map((p) => [p.id, p.stratum]));
  const goodCount = defs.goods.length;
  const basePrice = new Float64Array(goodCount);
  for (const good of defs.goods) basePrice[good.id] = good.basePrice1900RUSD;
  const marketIndexById = new Map(world.markets.map((market, index) => [market.id, index]));
  const boundRuns = createBoundRuns(world.markets.length, goodCount);
  // S1 §41 D2: each market's band is drawn around its own 1900 prices (the world's base-period
  // prices by market); the monetary metals keep the world base price (`priceRuleReference`).
  const bandBase = new Float64Array(world.markets.length * goodCount);
  const metalGoods = new Set(defs.goods.filter((good) => good.key === "gold" || good.key === "silver").map((good) => good.id));
  for (let m = 0; m < world.markets.length; m += 1) {
    const own = world.priceIndex.basePrices.find((entry) => entry.marketId === world.markets[m]?.id)?.prices;
    for (let g = 0; g < goodCount; g += 1) {
      bandBase[m * goodCount + g] = metalGoods.has(g) || own === undefined || own.length !== goodCount ? (basePrice[g] ?? 0) : (own[g] ?? basePrice[g] ?? 0);
    }
  }

  const log0 = `S1 long run: ${String(options.years)} years, seed ${String(options.seed)}, country AI ${options.ai ? "on" : "off"}`;
  log(log0);

  const population = (): number => {
    let total = 0;
    for (const block of world.popBlocks) total += populationTotal(block);
    return total;
  };
  const worldPrices = (good: number): number =>
    weightedWorldPrice(
      world.markets.map((market) => ({ priceRUSD: market.priceRUSD, weight: 1 })),
      good,
    );
  const worldStock = (good: number): number => {
    let total = 0;
    for (const market of world.markets) {
      const lots = market.stockLots;
      for (let i = 0; i < lots.count; i += 1) if (lots.good[i] === good) total += lots.quantity[i] ?? 0;
    }
    return total;
  };

  /** The P7 report's labour figures: the worker's own labour snapshot over every province. */
  const labourFigures = () => {
    const labourContext = labourSnapshotContext(world, defs);
    const country0 = world.countries[0];
    if (country0 === undefined) throw new RangeError("the world has no country");
    const all = new Set(world.provinceEconomies.map((p) => p.id));
    const snapshot = countryLabourMarketSnapshot(world, country0, all, defs, labourContext);
    if (snapshot === null) throw new RangeError("no labour snapshot");
    const byProfession = new Map<number, { labourForce: number; employed: number; wageWeighted: number }>();
    for (const territory of snapshot.territories) {
      for (const row of territory.rows) {
        const entry = byProfession.get(row.professionId) ?? { labourForce: 0, employed: 0, wageWeighted: 0 };
        entry.labourForce += row.labourForce;
        entry.employed += row.employed;
        entry.wageWeighted += row.wageRUSDPerYear * row.labourForce;
        byProfession.set(row.professionId, entry);
      }
    }
    const professions = [...byProfession]
      .sort((a, b) => a[0] - b[0])
      .map(([id, e]) => ({
        profession: professionKey.get(id) ?? String(id),
        labourForceM: e.labourForce / 1e6,
        unemployment: e.labourForce > 0 ? (e.labourForce - e.employed) / e.labourForce : 0,
        wageRUSDPerYear: e.labourForce > 0 ? e.wageWeighted / e.labourForce : 0,
      }));
    const owners = buildProvinceOwnerMap(world);
    const countries: Record<string, { agri: number; unemployment: number; urban: number }> = {};
    for (const tag of MAJOR) {
      const country = world.countries.find((c) => c.tag === tag);
      if (country === undefined) continue;
      const ids = new Set(world.provinceEconomies.filter((p) => owners.get(p.id) === country.id).map((p) => p.id));
      const own = countryLabourMarketSnapshot(world, country, ids, defs, labourContext);
      if (own !== null) {
        countries[tag] = { agri: own.agriculturalEmploymentShare, unemployment: own.unemploymentRate, urban: own.urbanShare };
      }
    }
    const laborers = byProfession.get(LABORERS);
    return {
      peasantsLabourForceM: (byProfession.get(PEASANTS)?.labourForce ?? 0) / 1e6,
      agri: snapshot.agriculturalEmploymentShare,
      unemployment: snapshot.unemploymentRate,
      urban: snapshot.urbanShare,
      laborersLabourForceM: (laborers?.labourForce ?? 0) / 1e6,
      laborersUnemployment:
        laborers !== undefined && laborers.labourForce > 0 ? (laborers.labourForce - laborers.employed) / laborers.labourForce : 0,
      professions,
      countries,
    };
  };

  /**
   * The P7 report's "below subsistence": lower-stratum persons whose smoothed income does
   * not buy the committed basket at smoothed prices (the same call as the P7 script).
   */
  const belowSubsistence = () => {
    const system = demandSystemOf(scenario.population.definitions, defs);
    const out = createDemandPlanOutput(system);
    const owners = buildProvinceOwnerMap(world);
    const marketOfProvince = new Map(world.provinceEconomies.map((p) => [p.id, p.marketId]));
    const marketById = new Map(world.markets.map((m) => [m.id, m]));
    const tally = new Map<number, [number, number]>();
    const available = new Uint8Array(system.goodCount).fill(1);
    for (const block of world.popBlocks) {
      if (stratumOf.get(block.professionId) !== "lower") continue;
      const marketId = marketOfProvince.get(block.provinceId);
      const market = marketId === undefined || marketId === null ? undefined : marketById.get(marketId);
      if (market === undefined) continue;
      const persons = populationTotal(block);
      if (!(persons > 0)) continue;
      planHouseholdDemand(
        system,
        {
          adultEquivalents: adultEquivalents(block),
          persons,
          incomePerCapitaDay: block.incomeSmoothedRUSDPerCapitaDay,
          cash: 0,
          marginalPropensityToConsume: 0.9,
          urbanShare: block.urbanShare,
          // Smoothed prices are filled on the first day; on day 0 they are empty, and the P7
          // script then priced the basket at 0 (its 0.1 % on 1 January 1900; S1 diagnosis).
          prices: market.priceSmoothedRUSD.length > 0 ? market.priceSmoothedRUSD : market.priceRUSD,
          available,
          taste: null,
          wealthConsumptionRatePerYear: 0,
          cashReserveDays: 0,
          daysInYear: 365,
        },
        out,
      );
      const country = owners.get(block.provinceId) ?? -1;
      const entry = tally.get(country) ?? [0, 0];
      entry[0] += persons;
      if (block.incomeSmoothedRUSDPerCapitaDay * persons <= out.committedCost) entry[1] += persons;
      tally.set(country, entry);
    }
    let lower = 0;
    let below = 0;
    const majority: { tag: string; share: number; lowerM: number }[] = [];
    for (const [countryId, [l, b]] of tally) {
      lower += l;
      below += b;
      if (l > 0 && b / l > 0.5) {
        majority.push({ tag: world.countries.find((c) => c.id === countryId)?.tag ?? String(countryId), share: b / l, lowerM: l / 1e6 });
      }
    }
    majority.sort((a, b) => b.lowerM - a.lowerM);
    return { share: lower > 0 ? below / lower : 0, countriesMajorityBelow: majority };
  };

  const price0 = { grain: worldPrices(GOODS.grain), produce: worldPrices(GOODS.produce) };
  const rows: YearRow[] = [];
  const detail: Record<string, unknown>[] = [];
  const emptyYear = () => ({ days: 0, cotton: 0, textiles: 0, produceProd: 0, produceCons: 0, product1900RUSD: 0 });
  let year = emptyYear();
  let populationAtYearStart = population();
  const t0 = performance.now();
  let openingCash = cashByClass(world, defs);
  const monthUse = new Float64Array(goodCount);
  let monthDays = 0;
  const fundsFile = join(options.outDir, "funds.jsonl");
  if (options.funds) writeFileSync(fundsFile, "");
  const writeFundsMonth = (month: FlowOfFundsMonth): void => {
    appendFileSync(fundsFile, `${JSON.stringify(month)}\n`);
    const b = (x: number): string => (x / 1e9).toFixed(2);
    const lines = [
      `Month ending day ${String(month.periodEndDay)}: designated cash ${b(month.cashCheck.openingRUSD)} → ${b(month.cashCheck.closingRUSD)} bn RUSD (change ${month.cashCheck.changeRUSD.toFixed(2)} RUSD)`,
      "",
      "| Class | Opening | Income | Spending | Other | Closing (bn RUSD) |",
      "|---|---:|---:|---:|---:|---:|",
    ];
    for (const [key, c] of Object.entries(month.classes).sort((x, y) => x[0].localeCompare(y[0]))) {
      const income = Object.values(c.incomeRUSD).reduce((x, y) => x + y, 0);
      const spending = Object.values(c.spendingRUSD).reduce((x, y) => x + y, 0);
      lines.push(`| ${key} | ${b(c.openingCashRUSD)} | ${b(income)} | ${b(spending)} | ${b(c.otherRUSD)} | ${b(c.closingCashRUSD)} |`);
    }
    const inv = month.investment;
    lines.push(
      "",
      `Expansions (S1 F4): live ${String(inv.live)} (waiting ${JSON.stringify(inv.waitingByReason)}), completed ${String(inv.completed)}, abandoned ${String(inv.abandoned)}, spent ${b(inv.spentRUSD)} bn RUSD to date; building levels ${String(inv.buildingLevels)}; runs of a year ${String(inv.runsOfAYear)}`,
    );
    if (month.refinance !== null && month.refinance !== undefined) {
      lines.push(
        `Refinancing (S1 F8): candidates ${String(month.refinance.candidates)}, refinanced ${String(month.refinance.refinanced)}, owners paid ${b(month.refinance.paidRUSD)} bn RUSD`,
      );
    }
    appendFileSync(join(options.outDir, "funds.md"), `${lines.join("\n")}\n\n`);
  };

  const yearReport = (date: string): void => {
    const pop = population();
    const labour = labourFigures();
    const poverty = belowSubsistence();
    const civilYear = Number(date.slice(0, 4));
    const mobility = world.labourMarket.history.at(-1);
    const meanPopulation = (pop + populationAtYearStart) / 2;
    const row: YearRow = {
      date,
      dayIndex: world.dayIndex,
      populationM: pop / 1e6,
      demography: demographyYearTotals(world.demography.years, civilYear - 1),
      agriculturalShare: labour.agri,
      unemployment: labour.unemployment,
      urbanShare: labour.urban,
      lowerBelowSubsistence: poverty.share,
      laborersLabourForceM: labour.laborersLabourForceM,
      laborersUnemployment: labour.laborersUnemployment,
      peasantsM: labour.peasantsLabourForceM,
      cottonOverCrop: year.days > 0 ? ((year.cotton / year.days) * 365) / COTTON_SOURCED_KG : null,
      grainPriceIndex: price0.grain > 0 ? worldPrices(GOODS.grain) / price0.grain : 0,
      producePriceIndex: price0.produce > 0 ? worldPrices(GOODS.produce) / price0.produce : 0,
      produceStockDays: year.produceCons > 0 ? worldStock(GOODS.produce) / (year.produceCons / year.days) : null,
      movedProfessionM: mobility === undefined ? null : mobility.mobilityPeople / 1e6,
      movedProvinceM: mobility === undefined ? null : mobility.migrationPeople / 1e6,
      textilesPerDay: year.days > 0 ? year.textiles / year.days : null,
      productPerHeadRUSD:
        year.days > 0 && meanPopulation > 0 ? ((year.product1900RUSD / year.days) * 365) / meanPopulation : null,
      longestBoundRunDays: longestBoundRuns(boundRuns, 1)[0]?.days ?? 0,
      wallSeconds: (performance.now() - t0) / 1000,
    };
    rows.push(row);
    detail.push({
      date,
      professions: labour.professions,
      majorCountries: labour.countries,
      countriesMajorityBelowSubsistence: poverty.countriesMajorityBelow,
      longestBoundRuns: longestBoundRuns(boundRuns, 10).map((run) => ({
        marketId: world.markets[run.marketIndex]?.id ?? -1,
        good: defs.goods[run.goodId]?.key ?? String(run.goodId),
        days: run.days,
        endDay: run.endDay,
      })),
    });
    // A year's demographic record can appear after its 1 January row (S1 plan F5); fill
    // in every row from the records the world holds now.
    const filled = rows.map((r) => ({ ...r, demography: demographyYearTotals(world.demography.years, Number(r.date.slice(0, 4)) - 1) }));
    writeFileSync(
      join(options.outDir, "years.json"),
      JSON.stringify(
        {
          options,
          demographyYears: world.demography.years,
          rows: filled,
          detail,
        },
        null,
        1,
      ),
    );
    writeFileSync(join(options.outDir, "years.md"), `${log0}\n\n${renderYearTable(filled)}`);
    log(
      `REPORT ${date} pop ${row.populationM.toFixed(1)}M unemp ${(100 * row.unemployment).toFixed(1)}% ` +
        `below ${(100 * row.lowerBelowSubsistence).toFixed(1)}% peasants (labour force) ${row.peasantsM.toFixed(1)}M ` +
        `laborers ${row.laborersLabourForceM.toFixed(1)}M ${(100 * row.laborersUnemployment).toFixed(1)}% ` +
        `grain/produce ${row.grainPriceIndex.toFixed(2)}/${row.producePriceIndex.toFixed(2)} ` +
        `textiles ${row.textilesPerDay === null ? "-" : Math.round(row.textilesPerDay)} ${row.wallSeconds.toFixed(0)} s`,
    );
    populationAtYearStart = pop;
    year = emptyYear();
  };

  yearReport("1900-01-01");
  let civilYear = 1900;
  while (civilYear < 1900 + options.years) {
    let result;
    const firstOfMonth = dayIndexToCivilDate(world.dayIndex).day === 1;
    try {
      result = tickPhaseMode(world, firstOfMonth ? fullContext : context);
    } catch (error) {
      const stack = error instanceof Error ? String(error.stack) : String(error);
      log(`FAIL at day ${String(world.dayIndex)}: ${stack.split("\n").slice(0, 8).join(" | ")}`);
      writeFileSync(join(options.outDir, `failed-day${String(world.dayIndex)}.json`), serializeWorld(world));
      process.exit(1);
    }
    year.days += 1;
    const dayProcessed = result.dayProcessed ?? world.dayIndex - 1;
    if (firstOfMonth) {
      const producers = result.economy?.settlement.producers ?? [];
      const wages = { dayIndex: dayProcessed, ...wagePaymentDay(producers, world.employment, stratumOf) };
      appendFileSync(wagesFile, `${JSON.stringify(wages)}
`);
      const d = dayIndexToCivilDate(dayProcessed);
      log(
        `WAGES ${String(d.year)}-${String(d.month).padStart(2, "0")}-01 workers in paying buildings ` +
          `${(wages.workersInPayingBuildings / 1e6).toFixed(1)}M: paid nothing ${(wages.paidNothing / 1e6).toFixed(1)}M ` +
          `(lower stratum ${(wages.lowerStratumPaidNothing / 1e6).toFixed(1)}M), in part ${(wages.paidInPart / 1e6).toFixed(1)}M, ` +
          `in full ${(wages.paidInFull / 1e6).toFixed(1)}M; unpaid ${(wages.unpaidRUSD / 1e6).toFixed(1)}M of ` +
          `${(wages.obligationRUSD / 1e6).toFixed(1)}M RUSD (${wages.unpaidShare === null ? "-" : (100 * wages.unpaidShare).toFixed(1)} %)`,
      );
    }
    for (const market of result.economy?.markets ?? []) {
      const marketIndex = marketIndexById.get(market.marketId);
      if (marketIndex === undefined) continue;
      for (const flow of market.inventory) {
        if (flow.openingStock > 0 || flow.production > 0 || flow.usedAsInput > 0 || flow.householdConsumption > 0) {
          markBoundPairActive(boundRuns, marketIndex, flow.goodId);
        }
        year.product1900RUSD += (flow.production - flow.usedAsInput) * (basePrice[flow.goodId] ?? 0);
        monthUse[flow.goodId] = (monthUse[flow.goodId] ?? 0) + flow.usedAsInput + flow.householdConsumption;
        if (flow.goodId === GOODS.cotton) year.cotton += flow.production;
        else if (flow.goodId === GOODS.textiles) year.textiles += flow.production;
        else if (flow.goodId === GOODS.produce) {
          year.produceProd += flow.production;
          year.produceCons += flow.householdConsumption;
        }
      }
    }
    for (let m = 0; m < world.markets.length; m += 1) {
      const prices = world.markets[m]?.priceRUSD ?? [];
      for (let g = 0; g < goodCount; g += 1) {
        const price = prices[g] ?? 0;
        const base = bandBase[m * goodCount + g] ?? 0;
        const atBound =
          price <= base * M3_PRICE_MIN_RATIO * (1 + BOUND_TOLERANCE) ||
          price >= base * M3_PRICE_MAX_RATIO * (1 - BOUND_TOLERANCE);
        recordBoundDay(boundRuns, m, g, atBound, dayProcessed);
      }
    }
    monthDays += 1;
    const date = dayIndexToCivilDate(world.dayIndex);
    if (date.day === 1) {
      // The tick just processed the last day of a month, whose close has run.
      if (options.funds) {
        const month = {
          ...flowOfFundsMonth(world, defs, openingCash),
          stockCoverDays: stockCoverDays(world, defs, monthUse, monthDays),
          cashByPhase: phaseCash?.take() ?? {},
          refinance:
            result.economy?.refinance === null || result.economy?.refinance === undefined
              ? null
              : {
                  candidates: result.economy.refinance.candidates,
                  refinanced: result.economy.refinance.buildings.length,
                  paidRUSD: result.economy.refinance.paidRUSD,
                },
        };
        writeFundsMonth(month);
        openingCash = cashByClass(world, defs);
      }
      monthUse.fill(0);
      monthDays = 0;
    }
    if (date.month === 1 && date.day === 1) {
      civilYear = date.year;
      yearReport(`${String(date.year)}-01-01`);
      if (options.checkpoints) {
        writeFileSync(join(options.outDir, `checkpoint-${String(date.year)}.json`), serializeWorld(world));
        log(`checkpoint ${String(date.year)} saved; hash ${hashWorld(world)}`);
      }
    }
  }
  log(`OK through day ${String(world.dayIndex)}; hash ${hashWorld(world)}`);
}

main();
