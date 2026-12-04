/**
 * P2b acceptance (D-130, D-135): every money value of the 1900 world traces to a row of
 * the source table and its conversion; the 1900 world initialises for every selectable
 * country; the province wage table, building technique and scenario money coefficients
 * are authoritative, serialized state; legacy fixtures keep their scale (A6).
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadM11World } from "@century/data";
import {
  earnsAlternativeFloor,
  MONEY_COEFFICIENT_KEYS,
  WORLD_SCHEMA_VERSION,
  buildProvinceOwnerMap,
  computeBuildingCapacity,
  countryProvinceIds,
  createEconomyWorld,
  deserializeWorld,
  hashWorld,
  inheritedTechnique,
  localWageIndex,
  serializeWorld,
  tick,
  type EconomyScenarioDef,
  type World,
  listAccounts,
  buildLabourWageTable,
} from "@century/sim";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const DATA = join(ROOT, "packages/data/data");
const readJson = <T>(relative: string): T => JSON.parse(readFileSync(join(DATA, relative), "utf8")) as T;

interface SourceRow {
  id: string;
  sourceId: string;
  value: number;
  status: "sourced" | "secondary" | "provisional";
  note?: string;
  observations?: number[];
}
interface SourceTable {
  sources: { id: string; title: string; url: string }[];
  rows: SourceRow[];
  territoryBenchmarks: Record<string, { mpdRowIds: string[]; method: string; reason?: string }>;
}
interface Trace {
  value: number;
  rowIds: string[];
  formula: string;
  status?: string;
}

const table = readJson<SourceTable>("historical/p2b/sources_1900.json");
const rowById = new Map(table.rows.map((row) => [row.id, row]));
const row = (id: string): number => {
  const found = rowById.get(id);
  if (found === undefined) throw new Error(`unknown row ${id}`);
  return found.value;
};
const calibration = readJson<{
  rusdPerUsd1900: Trace;
  goods: Record<string, { basePrice1900RUSD: Trace; transportCostPerUnit: Trace }>;
  territories: Record<string, { wageTable: Record<string, number>; wagesRUSDPerYear: Record<string, Trace>; gdpPerHeadRUSD: Trace; priceLevel: Trace }>;
  markets: Record<string, { initialPriceMultiplier: Trace }>;
  countries: Record<string, Record<string, Trace | number>>;
  moneyCoefficients: Record<string, Trace>;
  ruleRows: Record<string, string[]>;
}>("historical/p2b/calibration_1900.json");
const RUSD = 392.6 / 25;
const close = (actual: number, expected: number, digits = 6): void => {
  // Rounded outputs: allow half a unit of the last kept digit plus double-precision noise.
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.max(1e-9 * Math.abs(expected), 0.5 * 10 ** -digits) + 1e-12);
};

let scenario: EconomyScenarioDef;
let world: World;
beforeAll(() => {
  scenario = loadM11World();
  world = createEconomyWorld(scenario, { seed: 20_261_023 });
});

describe("P2b source table", () => {
  it("cites a known source for every row and states a reason for every provisional row", () => {
    const sourceIds = new Set(table.sources.map((source) => source.id));
    for (const entry of table.rows) {
      expect(sourceIds.has(entry.sourceId)).toBe(true);
      expect(Number.isFinite(entry.value)).toBe(true);
      expect(["sourced", "secondary", "provisional"]).toContain(entry.status);
      if (entry.status === "provisional") expect((entry.note ?? "").length).toBeGreaterThan(10);
      if (entry.observations !== undefined) {
        close(entry.value, entry.observations.reduce((a, b) => a + b, 0) / entry.observations.length, 9);
      }
    }
    expect(new Set(table.rows.map((entry) => entry.id)).size).toBe(table.rows.length);
  });

  it("converts 1900 dollars with the Minneapolis Fed CPI: 15.704 RUSD per dollar", () => {
    expect(row("cpi-1990") / row("cpi-1900")).toBeCloseTo(15.704, 12);
    expect(calibration.rusdPerUsd1900.value).toBeCloseTo(15.704, 12);
    expect(calibration.rusdPerUsd1900.rowIds).toEqual(["cpi-1990", "cpi-1900"]);
  });

  it("benchmarks every territory on MPD rows that exist, with a reason for every proxy", () => {
    const territories = readJson<{ key: string }[]>("historical/m11/territories_1900.json");
    for (const territory of territories) {
      const benchmark = table.territoryBenchmarks[territory.key];
      expect(benchmark).toBeDefined();
      for (const id of benchmark?.mpdRowIds ?? []) expect(rowById.get(id)?.sourceId).toBe("mpd-2023");
      if (benchmark?.method === "proxy") expect((benchmark.reason ?? "").length).toBeGreaterThan(5);
    }
  });
});

describe("P2b traceability of every money value", () => {
  const kg = () => row("kg-per-lb");

  it("recomputes the goods prices from the NBER rows and their conversions", () => {
    const goods = readJson<{ key: string; basePrice1900RUSD: number; transportCostPerUnit: number }[]>("historical_1900_goods.json");
    const expected: Record<string, number> = {
      grain: (row("price-wheat-1900") / 100 / (row("lb-per-bushel-wheat") * kg())) * RUSD,
      livestock: (row("price-cattle-1900") / (100 * kg())) * RUSD,
      cotton: (row("price-cotton-1900") / 100 / kg()) * RUSD,
      wool: (row("price-wool-1900") / 100 / kg()) * RUSD,
      "food-products": (row("price-flour-1900") / (row("lb-per-barrel-flour") * kg())) * RUSD,
    };
    expected.fish = (expected.livestock ?? 0) * row("fish-price-to-livestock");
    for (const good of goods) {
      const trace = calibration.goods[good.key];
      expect(trace).toBeDefined();
      expect(trace?.basePrice1900RUSD.value).toBe(good.basePrice1900RUSD);
      for (const id of trace?.basePrice1900RUSD.rowIds ?? []) expect(rowById.has(id)).toBe(true);
      const recomputed = expected[good.key];
      if (recomputed !== undefined) close(good.basePrice1900RUSD, recomputed, 6);
      close(good.transportCostPerUnit, good.basePrice1900RUSD * row("freight-share-per-distance-unit"), 8);
    }
    // Wheat: 70.43 cents a bushel in 1900 is about 0.41 RUSD per kilogram.
    expect(expected.grain).toBeGreaterThan(0.4);
    expect(expected.grain).toBeLessThan(0.41);
  });

  it("recomputes the sourced reference wages", () => {
    const us = calibration.territories["usa-home"]?.wageTable ?? {};
    const laborer = row("us-wage-production-hourly-1900") * row("standard-hours-per-week") * row("weeks-per-year") * RUSD;
    close(us.laborers ?? 0, laborer, 2);
    close(us.academics ?? 0, row("us-teacher-salary-1900") * RUSD, 2);
    close(us.clerks ?? 0, ((row("us-manuf-salaries-1900") * 1e6) / row("us-manuf-salaried-number-1900")) * RUSD, 2);
    close(us.peasants ?? 0, laborer * row("peasant-to-laborer-wage"), 2);
    close(calibration.territories["gbr-home"]?.wageTable.laborers ?? 0, row("uk-earnings-1900") * row("parity-gbp") * RUSD, 2);
    const professions = readJson<{ key: string; baseWage1900RUSDPerYear: number }[]>("historical_1900_professions.json");
    for (const profession of professions) expect(profession.baseWage1900RUSDPerYear).toBe(us[profession.key]);
  });

  it("recomputes the US GDP per head and every territory's wage traces cite existing rows", () => {
    close(calibration.territories["usa-home"]?.gdpPerHeadRUSD.value ?? 0, ((row("us-gdp-1900") * 1e6) / row("us-pop-1900")) * RUSD, 6);
    for (const [key, territory] of Object.entries(calibration.territories)) {
      for (const [profession, trace] of Object.entries(territory.wagesRUSDPerYear)) {
        expect(trace.value).toBe(territory.wageTable[profession]);
        expect(trace.rowIds.length).toBeGreaterThan(0);
        for (const id of trace.rowIds) expect(rowById.has(id)).toBe(true);
        expect(trace.value).toBeGreaterThan(0);
      }
      expect(territory.priceLevel.value).toBeGreaterThan(0);
      if (key !== "usa-home") expect(territory.priceLevel.rowIds.length).toBeGreaterThan(0);
    }
  });

  it("traces every generated money field of provinces, countries, markets, routes and buildings", () => {
    const provinces = readJson<{ territoryKey: string; wageRUSDPerYearByProfession: Record<string, number> }[]>("historical/p2b/provinces_1900.json");
    for (const province of provinces) {
      expect(province.wageRUSDPerYearByProfession).toEqual(calibration.territories[province.territoryKey]?.wageTable);
    }
    const countries = readJson<{ tag: string; initialTreasuryCashRUSD: number; fiscal: { incomeTaxRate: number; welfareBudgetRUSDPerYear: number }; debt: { maxOutstandingPrincipalRUSD: number }; politics: { institutionFundingRUSDPerYear: number }; technology: { educationFundingRUSDPerYear: number } }[]>("historical/p2b/countries_1900.json");
    for (const country of countries) {
      const traced = calibration.countries[country.tag] as Record<string, Trace>;
      expect(country.initialTreasuryCashRUSD).toBe(traced.initialTreasuryCashRUSD?.value);
      expect(country.fiscal.incomeTaxRate).toBe(traced.incomeTaxRate?.value);
      expect(country.fiscal.welfareBudgetRUSDPerYear).toBe(traced.welfareBudgetRUSDPerYear?.value);
      expect(country.politics.institutionFundingRUSDPerYear).toBe(traced.institutionFundingRUSDPerYear?.value);
      expect(country.technology.educationFundingRUSDPerYear).toBe(traced.educationFundingRUSDPerYear?.value);
      expect(country.debt.maxOutstandingPrincipalRUSD).toBe(Math.max(1, traced.maxOutstandingPrincipalRUSD?.value ?? 0));
      for (const field of ["initialTreasuryCashRUSD", "incomeTaxRate", "institutionFundingRUSDPerYear", "educationFundingRUSDPerYear", "maxOutstandingPrincipalRUSD"]) {
        const trace = traced[field];
        expect(trace?.rowIds.length).toBeGreaterThan(0);
        for (const id of trace?.rowIds ?? []) expect(rowById.has(id)).toBe(true);
      }
    }
    const markets = readJson<{ key: string; initialPriceMultiplier: number }[]>("historical/p2b/markets_1900.json");
    for (const market of markets) expect(market.initialPriceMultiplier).toBe(calibration.markets[market.key]?.initialPriceMultiplier.value);
    for (const ids of Object.values(calibration.ruleRows)) for (const id of ids) expect(rowById.has(id)).toBe(true);
    const buildings = readJson<{ technique: number; level: number; operatingCashRUSD: number }[]>("historical/p2b/buildings_1900.json");
    for (const building of buildings) {
      expect(building.technique).toBeGreaterThan(0);
      expect(Number.isInteger(building.level) && building.level >= 1).toBe(true);
      expect(building.operatingCashRUSD).toBeGreaterThan(0);
    }
  });

  it("traces every scenario money coefficient and loads it into the world", () => {
    const file = readJson<Record<string, { valueRUSD: number; rowIds: string[]; status: string }>>("historical/p2b/money_coefficients_1900.json");
    expect(Object.keys(file).sort()).toEqual([...MONEY_COEFFICIENT_KEYS].sort());
    for (const key of MONEY_COEFFICIENT_KEYS) {
      const entry = file[key];
      expect(entry?.rowIds.length).toBeGreaterThan(0);
      for (const id of entry?.rowIds ?? []) expect(rowById.has(id)).toBe(true);
      expect(world.moneyCoefficients[key]).toBe(entry?.valueRUSD);
    }
    close(world.moneyCoefficients.educationFundingPerStaffPerYearRUSD, row("us-teacher-salary-1900") * RUSD, 2);
  });

  it("is current: the builder's --check reproduces every committed output", () => {
    const run = spawnSync(process.execPath, [join(ROOT, "scripts/p2b/build-money-calibration.mjs"), "--check"], { encoding: "utf8" });
    expect(run.stderr).toBe("");
    expect(run.status).toBe(0);
  });
});

describe("P2b 1900 world", () => {
  it("reads the calibrated tables and the 1900-world definitions", () => {
    const meta = readJson<{ meta: { files: Record<string, string>; definitions: Record<string, string> } }>("scenarios/m11_world_1900.json").meta;
    for (const key of ["calibration", "moneyCoefficients"]) {
      expect(meta.files[key]).toMatch(/^historical\/p2b\//);
    }
    // D-167 (P7 close, restated with the designer's approval, 2026-11-16): P7 (D-154) writes
    // the 1900 occupation distribution, so the employment, populations (blocks by profession),
    // demography, professions, labour-market and politics files are P7's
    // (scripts/p7/labour-build.mjs); before, this test expected P2b employment and P6
    // populations and failed from D-154 on. The money tables stay P2b.
    expect(meta.files.employment).toBe("historical/p7/employment_1900.json");
    expect(meta.files.populations).toBe("historical/p7/pops_1900.json");
    expect(meta.files.demography).toBe("historical/p7/demography_1900.json");
    expect(meta.definitions.labourMarket).toBe("historical/p7/labour_1900.json");
    expect(meta.definitions.politics).toBe("historical/p7/politics_1900.json");
    expect(meta.definitions.demandSystem).toBe("historical/p6/demand_1900.json");
    // P5b (D-148): the markets (opening stock of every good), routes (capacity from the
    // new coverage), buildings (57-good placement), provinces (P5 land plus latitude),
    // countries (P5 surveys plus the A9 grants and the new fiscal values) and the goods,
    // buildings and needs definitions are built by scripts/p5b/build-goods-1900.mjs from
    // the P2b and P5 tables; populations, wages and money coefficients stay P2b.
    for (const key of ["markets", "tradeRoutes", "buildings", "provinces", "countries"]) {
      expect(meta.files[key]).toBe(`historical/p5b/${key === "tradeRoutes" ? "trade_routes" : key}_1900.json`);
    }
    expect(meta.definitions.goods).toBe("historical/p5b/goods_1900.json");
    expect(meta.definitions.buildings).toBe("historical/p5b/buildings_definitions_1900.json");
    expect(meta.definitions.professions).toBe("historical/p7/professions_1900.json");
    expect(meta.definitions.needs).toBe("historical/p5b/needs_1900.json");
  });

  it("initialises every selectable country with territory, population, wages and a treasury", () => {
    const selectable = (scenario.countryMeta ?? []).filter((meta) => meta.selectable);
    expect(selectable.length).toBe(66);
    const owners = buildProvinceOwnerMap(world);
    // D-167: since P7 (D-154) the labour market holds the wages; the province tables are
    // cleared once it starts (`initialiseLabourMarket`), so each province is checked for a
    // positive labour-market wage of every profession instead of a full table.
    const wages = buildLabourWageTable(world, scenario.definitions);
    for (const meta of selectable) {
      const country = world.countries.find((candidate) => candidate.id === meta.countryId);
      expect(country).toBeDefined();
      const provinces = countryProvinceIds(world, meta.countryId);
      expect(provinces.length).toBeGreaterThan(0);
      const people = world.popBlocks.filter((block) => owners.get(block.provinceId) === meta.countryId).length;
      expect(people).toBeGreaterThan(0);
      for (const id of provinces) {
        for (const profession of scenario.definitions.professions) expect(wages.base(id, profession.id)).toBeGreaterThan(0);
      }
      const treasury = listAccounts(world.finance.accounts).find((account) => account.id === country?.treasuryAccountId);
      expect(treasury?.balanceRUSD).toBeGreaterThan(0);
    }
  });

  // D-167 (P7 close, restated with the designer's approval, 2026-11-16). This test summed the
  // day-1 wage settlements per worker against the province table. Two changes left it with
  // nothing to check: P7 (D-154) pays the labour market's wage (W·d, plan §4.1) and clears the
  // province tables at world creation, and D-160 builds the per-building wage objects in full
  // detail only (summary detail keeps the totals by block). What P2b requires still holds and
  // is checked here: every province starts at the wage of its table (the profession's
  // reference wage where the table has none), which the labour market reproduces exactly on
  // day 0 and which settlement pays through `LabourWageTable.paid` (covered at fixture scale
  // in `economy/labour-market.test.ts` and `economy/integration.test.ts`).
  //
  // S1 F5 (Q62, designer's answer (a), 2026-11-18): the world opened with the wage professions'
  // floor, what a worker earns on the land (Q57). S1 §41 (R1, D-174): the floor is measured but no
  // longer applied to wages (it priced every wage worker of a land-rich province at several times
  // the territory's wage, Australia ×3.7), so the day-0 wage is the table's everywhere; the
  // floor is still measured on day 0 (`floored` counts the provinces where it is above the table).
  it("starts every province at the wage of its table; the land floor is measured, not applied (S1 §41 R1)", () => {
    const tables = readJson<{ id: number; wageRUSDPerYearByProfession: Record<string, number> }[]>("historical/p5b/provinces_1900.json");
    const wages = buildLabourWageTable(world, scenario.definitions);
    const marketOf = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
    const floorOf = new Map(world.labourMarket.provinces.map((province) => [province.provinceId, province.peasantAlternativeIncomeRUSDPerYear]));
    let checked = 0;
    let floored = 0;
    for (const table of tables) {
      if ((marketOf.get(table.id) ?? null) === null) continue;
      for (const profession of scenario.definitions.professions) {
        const tabled = table.wageRUSDPerYearByProfession[profession.key];
        const tableWage = tabled !== undefined && tabled > 0 ? tabled : profession.baseWage1900RUSDPerYear;
        const floor = earnsAlternativeFloor(profession) ? (floorOf.get(table.id) ?? 0) : 0;
        const expected = tableWage;
        if (floor > tableWage) floored += 1;
        close(wages.base(table.id, profession.id), expected, 6);
        // No 1900 country has a statutory floor above the market wage on day 0.
        if (!(wages.minimumWage(table.id) > expected)) close(wages.paid(table.id, profession.id, true), expected, 6);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(10_000);
    // The measured floor is above the table somewhere on day 0 (Q61), and not for most
    // province-professions; since R1 it does not raise the wage there.
    expect(floored).toBeGreaterThan(0);
    expect(floored).toBeLessThan(checked / 2);
  });

  // D-136 regressions: before the fixes this world aborted within a week (cash-neutral
  // tolerance at 1e9-RUSD postings, lot-pairing tolerance, trade cap per lot), and every
  // price fell 5% a day although supply and demand balanced.
  //
  // D-167 (P7 close, restated with the designer's approval, 2026-11-16). This test used US
  // livestock as its balanced good and required its price within 2% after a week. Since P6
  // and P7 the US market does not stay balanced through the first week: livestock opens at an
  // imbalance of -2.5% and reaches -15% by day 7 (price -6.2%), grain goes from +1.8% to +40%;
  // that drift is a calibration item for P8 (D-167, P7 completion report), not a price-rule
  // fault. The test now checks what D-136 fixed, on every US good and every day of the week:
  // the week runs; a day's price change follows that day's recorded imbalance of funded demand
  // and sellable supply (falls only in excess supply, rises only in excess demand, within the
  // daily bound); a good balanced within 1% on a day moves less than 0.1% that day; and the
  // prices do not all move one way.
  it("runs a week and prices follow their goods' balance (D-136)", () => {
    const probe = createEconomyWorld(scenario, { seed: 20_261_023 });
    // D-155: summary detail (D-137): the same world without the per-record diagnostics.
    const context = { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions }, detail: "summary" as const };
    const us = probe.markets.find((market) => market.customsCountryId === probe.countries.find((country) => country.tag === "USA")?.id);
    if (us === undefined) throw new Error("fixture");
    const opening = [...us.priceRUSD];
    let balancedDays = 0;
    for (let day = 0; day < 7; day += 1) {
      const result = tick(probe, context);
      expect(result.advanced).toBe(true);
      const market = result.economy?.markets.find((entry) => entry.marketId === us.id);
      expect(market?.priceUpdates.length).toBe(scenario.definitions.goods.length);
      for (const update of market?.priceUpdates ?? []) {
        expect(Math.abs(update.dailyChange)).toBeLessThanOrEqual(0.05 + 1e-12);
        if (update.dailyChange < -1e-12) expect(update.imbalance).toBeLessThan(0);
        if (update.dailyChange > 1e-12) expect(update.imbalance).toBeGreaterThan(0);
        if (Math.abs(update.imbalance) <= 0.01 && (update.fundedDemand > 0 || update.sellableSupply > 0)) {
          expect(Math.abs(update.dailyChange)).toBeLessThan(0.001 + 1e-12);
          balancedDays += 1;
        }
      }
    }
    expect(balancedDays).toBeGreaterThan(0);
    const closing = probe.markets.find((market) => market.id === us.id)?.priceRUSD ?? [];
    const changes = opening.map((price, goodId) => (closing[goodId] ?? 0) / price - 1);
    expect(changes.filter((change) => change < -0.001).length).toBeGreaterThan(5);
    expect(changes.filter((change) => change > 0.001).length).toBeGreaterThan(5);
  });

  it("serializes the wage tables, techniques and money coefficients (schema 29, kept in 34)", () => {
    // P3 (D-141) raised the schema to 30 (closing valuations) and P4 (D-142) to 31 (block
    // demography, annual record); the P2b fields are unchanged.
    // P5 (D-143) raised it to 32 (deposits, closing balances); the P2b fields are unchanged.
    // P5b (D-146) raised it to 33 (deposit link, province latitude, three sectors).
    // P6 (D-153) raised it to 34 (demand and housing state); the P2b fields are unchanged.
    // P7 (D-154) raised it to 35 (labour market); legacy worlds keep the P2b fields.
    // The P7 close (D-169) raised it to 36 (the monthly labour report by country).
    // Statecraft S1 (F1) to 37; S1 (F4) to 38 (the private expansions and the buildings'
    // runs of profit); S1 §41 to 39 (the wage curves' anchors); S1 §45.15 to 40 (province
    // prices); S1 §45.25 to 41 (the province infrastructure).
    expect(WORLD_SCHEMA_VERSION).toBe(41);
    const restored = deserializeWorld(serializeWorld(world));
    expect(hashWorld(restored)).toBe(hashWorld(world));
    expect(restored.moneyCoefficients).toEqual(world.moneyCoefficients);
    expect(restored.buildings.map((building) => building.technique)).toEqual(world.buildings.map((building) => building.technique));
    expect(restored.provinceEconomies[0]?.wageRUSDPerYearByProfession).toEqual(world.provinceEconomies[0]?.wageRUSDPerYearByProfession);
  });

  it("scales a building's capacity with its technique", () => {
    const probe = createEconomyWorld(scenario, { seed: 20_261_023 });
    tick(probe, { population: { definitions: scenario.population.definitions }, economy: { definitions: scenario.definitions }, detail: "summary" });
    const building = probe.buildings.find((candidate) => computeBuildingCapacity(probe, scenario.definitions, candidate.id).capacityTU > 0);
    expect(building).toBeDefined();
    if (building === undefined) return;
    const before = computeBuildingCapacity(probe, scenario.definitions, building.id).capacityTU;
    building.technique *= 2;
    close(computeBuildingCapacity(probe, scenario.definitions, building.id).capacityTU, 2 * before, 9);
  });

  it("gives a new building the technique already practised in its country", () => {
    const usa = world.countries.find((country) => country.tag === "USA");
    const farm = scenario.definitions.buildings.find((definition) => definition.key === "subsistence-farm");
    if (usa === undefined || farm === undefined) throw new Error("fixture");
    const owners = buildProvinceOwnerMap(world);
    let weight = 0;
    let sum = 0;
    for (const building of world.buildings) {
      if (owners.get(building.provinceId) !== usa.id || building.definitionId !== farm.id) continue;
      weight += building.level;
      sum += building.level * building.technique;
    }
    close(inheritedTechnique(world, usa.id, farm.id), sum / weight, 9);
  });

  it("scales public-service benchmarks with local wages", () => {
    const keys = new Set(["academics"]);
    const gbr = world.countries.find((country) => country.tag === "GBR");
    const usa = world.countries.find((country) => country.tag === "USA");
    if (gbr === undefined || usa === undefined) throw new Error("fixture");
    const owners = buildProvinceOwnerMap(world);
    const blocksOf = (id: number) => world.popBlocks.filter((block) => owners.get(block.provinceId) === id);
    const british = localWageIndex(world, blocksOf(gbr.id), scenario.definitions, keys);
    const american = localWageIndex(world, blocksOf(usa.id), scenario.definitions, keys);
    expect(british).toBeLessThan(american);
    expect(american).toBeLessThanOrEqual(1);
  });
});
