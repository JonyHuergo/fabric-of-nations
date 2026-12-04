#!/usr/bin/env node
/**
 * S1 §45.24 (N1, Q222 (a)): railway route length by province, 1900.
 *
 * Inputs (committed):
 *   packages/data/data/historical/n1/railway_lengths_1900.json  the country table and its placement
 *   packages/data/data/historical/n1/rail_lines_1900.json       lengths from licensed line datasets
 *   packages/data/data/historical/m11/territories_1900.json     territories and their provinces
 *   packages/data/data/historical/p5b/provinces_1900.json        urban share
 *   packages/data/data/historical/p2b/pops_1900.json             population by province
 *   packages/data/data/historical/p5b/buildings_1900.json        buildings (level)
 *   packages/data/data/historical/p5b/buildings_definitions_1900.json  sector, jobs per throughput unit
 *
 * Output: packages/data/data/historical/n1/railways_1900.json
 *
 * Method:
 *  - Each row of the country table is placed on its provinces (territories filtered by key
 *    prefix, plus named provinces); km = miles × 1.609344. A row marked "excluded" is left out.
 *  - "lines", scope "row": the row's length is shared over its provinces in proportion to the
 *    line dataset's lengths there (the United States, Italy), so the row's total holds exactly.
 *  - "lines", scope "provinces": the provinces the dataset covers take its measured lengths; the
 *    rest of the row's length is spread over the row's other provinces (Austria-Hungary, with
 *    Galicia and Austrian Silesia from their dataset).
 *  - "spread" (S9's rule, handbook §9; Q222 (a)): the row's length is shared over its provinces in
 *    proportion to the people and the activity there, weight = town dwellers (population × urban
 *    share) + non-farm jobs (level × reference throughput × workers per throughput unit, every
 *    building outside agriculture). Never by potential. A row whose provinces all weigh nothing
 *    is spread by population.
 *  - "placed": a row a source places on named provinces (`placedBy`; China's lines, §45.26) is
 *    shared over them by the same weights (all of it when there is one).
 *  - A territory with no row has no railway in this source.
 *
 * Usage: node scripts/n1/build-railways-1900.mjs [--check]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = join(ROOT, "packages/data/data/historical");
const OUT = join(DATA, "n1/railways_1900.json");
const CHECK = process.argv.includes("--check");
const read = (path) => JSON.parse(readFileSync(join(DATA, path), "utf8"));
const list = (value, key) => (Array.isArray(value) ? value : (value[key] ?? Object.values(value)));

const table = read("n1/railway_lengths_1900.json");
const lines = read("n1/rail_lines_1900.json");
const territories = list(read("m11/territories_1900.json"), "territories");
const provinces = list(read("p5b/provinces_1900.json"), "provinces");
const pops = list(read("p2b/pops_1900.json"), "pops");
const buildings = list(read("p5b/buildings_1900.json"), "buildings");
const definitions = list(read("p5b/buildings_definitions_1900.json"), "buildings");
const KM_PER_MILE = table.meta.kmPerMile;
if (KM_PER_MILE !== 1.609344) throw new Error("kmPerMile must be 1.609344");

const territoryByKey = new Map(territories.map((territory) => [territory.key, territory]));
const provinceByKey = new Map(provinces.map((province) => [province.key, province]));
const keyById = new Map(provinces.map((province) => [province.id, province.key]));

// Weights: town dwellers + non-farm jobs, by province key.
const population = new Map();
for (const block of pops) {
  const key = keyById.get(block.provinceId);
  if (key === undefined) throw new Error(`pop block in unknown province ${block.provinceId}`);
  population.set(key, (population.get(key) ?? 0) + block.population);
}
const definitionByKey = new Map(definitions.map((definition) => [definition.key, definition]));
const nonFarmJobs = new Map();
for (const building of buildings) {
  const definition = definitionByKey.get(building.definitionKey);
  if (definition === undefined) throw new Error(`building of unknown definition ${building.definitionKey}`);
  if (definition.sector === "agriculture") continue;
  const key = keyById.get(building.provinceId);
  if (key === undefined) throw new Error(`building in unknown province ${building.provinceId}`);
  const workersPerTU = (definition.jobs ?? []).reduce((sum, job) => sum + job.workersPerThroughputUnit, 0);
  nonFarmJobs.set(key, (nonFarmJobs.get(key) ?? 0) + building.level * definition.referenceThroughputPerDayAtLevelOne * workersPerTU);
}
const weightOf = (key) => {
  const province = provinceByKey.get(key);
  if (province === undefined) throw new Error(`unknown province ${key}`);
  return (population.get(key) ?? 0) * (province.urbanShare ?? 0) + (nonFarmJobs.get(key) ?? 0);
};

/** The provinces a row is placed on, ascending key. */
function provincesOf(row) {
  const keys = new Set();
  for (const territoryKey of row.territories ?? []) {
    const territory = territoryByKey.get(territoryKey);
    if (territory === undefined) throw new Error(`${row.row}: unknown territory ${territoryKey}`);
    for (const key of territory.provinceKeys) {
      if (row.includePrefixes !== undefined && !row.includePrefixes.some((prefix) => key.startsWith(prefix))) continue;
      if (row.excludePrefixes !== undefined && row.excludePrefixes.some((prefix) => key.startsWith(prefix))) continue;
      if ((row.excludeProvinces ?? []).includes(key)) continue;
      keys.add(key);
    }
  }
  for (const key of row.provinces ?? []) {
    if (!provinceByKey.has(key)) throw new Error(`${row.row}: unknown province ${key}`);
    keys.add(key);
  }
  if (keys.size === 0) throw new Error(`${row.row}: no provinces`);
  return [...keys].sort();
}

/** Share `km` over `keys` in proportion to `weights` (a key → number function). */
function share(km, keys, weights) {
  const total = keys.reduce((sum, key) => sum + weights(key), 0);
  if (!(total > 0)) return null;
  return new Map(keys.map((key) => [key, (km * weights(key)) / total]));
}

const routeKm = new Map();
const methodOf = new Map();
const rows = [];
const excluded = [];
const add = (key, km, method) => {
  if (!(km > 0)) return;
  if (routeKm.has(key)) throw new Error(`province ${key} is placed by two rows`);
  routeKm.set(key, km);
  methodOf.set(key, method);
};
const datasetLengths = (dataset) => {
  const block = lines[dataset];
  if (block === undefined) throw new Error(`unknown line dataset ${dataset}`);
  const byProvince = block.milesByProvince ?? block.kmByProvince;
  const factor = block.milesByProvince !== undefined ? KM_PER_MILE : 1;
  return new Map(Object.entries(byProvince).map(([key, value]) => [key, value * factor]));
};

for (const row of table.rows) {
  if (!(Number.isFinite(row.miles) && row.miles > 0)) throw new Error(`${row.row}: miles must be positive`);
  const km = row.miles * KM_PER_MILE;
  const keys = provincesOf(row);
  if (row.excluded !== undefined) {
    excluded.push({ row: row.row, miles: row.miles, reason: row.excluded });
    continue;
  }
  const lineSpec = (row.territories ?? []).map((territory) => table.lines[territory]).find((spec) => spec !== undefined);
  let method = "spread";
  if (lineSpec !== undefined && lineSpec.scope === "row") {
    const measured = datasetLengths(lineSpec.dataset);
    const shares = share(km, keys, (key) => measured.get(key) ?? 0);
    if (shares === null) throw new Error(`${row.row}: the line dataset reaches none of its provinces`);
    for (const [key, value] of shares) add(key, value, "lines");
    method = "lines";
  } else if (lineSpec !== undefined && lineSpec.scope === "provinces") {
    const measured = datasetLengths(lineSpec.dataset);
    const covered = new Set(lines[lineSpec.dataset].provinces);
    let placed = 0;
    for (const key of keys) {
      if (!covered.has(key)) continue;
      const value = measured.get(key) ?? 0;
      add(key, value, "lines");
      placed += value;
    }
    const rest = km - placed;
    if (rest < 0) throw new Error(`${row.row}: the line dataset holds more than the row`);
    const others = keys.filter((key) => !covered.has(key));
    const shares = share(rest, others, weightOf) ?? share(rest, others, (key) => population.get(key) ?? 0);
    if (shares === null) throw new Error(`${row.row}: nothing to spread the rest over`);
    for (const [key, value] of shares) add(key, value, "spread");
    method = "lines + spread";
  } else {
    let shares = share(km, keys, weightOf);
    if (shares === null) {
      shares = share(km, keys, (key) => population.get(key) ?? 0);
      method = "spread by population";
    }
    if (shares === null) throw new Error(`${row.row}: its provinces have no people`);
    // A row placed on named provinces by a source (China's lines, §45.26) is "placed".
    if (row.placedBy !== undefined) {
      if (table.sources[row.placedBy] === undefined) throw new Error(`${row.row}: unknown source ${row.placedBy}`);
      method = "placed";
    }
    for (const [key, value] of shares) add(key, value, method);
  }
  rows.push({ row: row.row, page: row.page, miles: row.miles, km: Math.round(km * 1000) / 1000, method, provinces: keys.length, ...(row.check === undefined ? {} : { check: row.check }) });
}

const round = (value) => Math.round(value * 1000) / 1000;
const territoryOf = new Map();
for (const territory of territories) for (const key of territory.provinceKeys) territoryOf.set(key, territory.key);
const byTerritory = new Map();
for (const [key, km] of routeKm) {
  const territory = territoryOf.get(key);
  byTerritory.set(territory, (byTerritory.get(territory) ?? 0) + km);
}
const notInSource = territories.map((territory) => territory.key).filter((key) => !byTerritory.has(key)).sort();

const output = {
  meta: {
    description: "S1 §45.24 (N1): railway route length by province in 1900, km. Country lengths from the Statistical Year-Book of Canada 1902; placed by licensed line datasets where they exist, else spread by people and activity (town dwellers + non-farm jobs). Built by scripts/n1/build-railways-1900.mjs.",
    year: 1900,
    weight: "town dwellers (population × urban share) + non-farm jobs (every building outside agriculture: level × reference throughput × workers per throughput unit)",
  },
  sources: { ...table.sources, ...lines.sources },
  rows,
  excluded,
  territories: Object.fromEntries([...byTerritory].sort(([a], [b]) => a.localeCompare(b)).map(([key, km]) => [key, round(km)])),
  provinces: Object.fromEntries([...routeKm].sort(([a], [b]) => a.localeCompare(b)).map(([key, km]) => [key, { routeKm: round(km), method: methodOf.get(key) }])),
  notInSource,
  knownMissing: table.knownMissing,
  totals: {
    worldKm: round([...routeKm.values()].reduce((sum, value) => sum + value, 0)),
    provincesWithRailway: routeKm.size,
    byMethod: Object.fromEntries(["lines", "placed", "spread", "spread by population"].map((method) => [method, round([...routeKm].filter(([key]) => methodOf.get(key) === method).reduce((sum, [, km]) => sum + km, 0))])),
  },
};
const text = `${JSON.stringify(output, null, 2)}\n`;
if (CHECK) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (current !== text) {
    console.error(`${OUT} is not current`);
    process.exit(1);
  }
  console.log("railways current");
} else {
  writeFileSync(OUT, text);
  console.log(JSON.stringify(output.totals));
}
