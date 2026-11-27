/**
 * M11 historical world, country selection, market identity, snapshot bounds,
 * map data, and slider-action range coverage.
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadM11World } from "@century/data";
import {
  assertValidWorld,
  createEconomyWorld,
  deserializeWorld,
  runCountryAIPhase,
  serializeWorld,
  validateCountryAction,
  type CountryAction,
  type EconomyScenarioDef,
  type World,
  countryProvinceIds,
  hydroCapacityPerDay,
  buildBuildingCapacityIndex,
  buildProvinceOwnerMap,
  computeBuildingCapacity,
  FARM_LABOUR_ELASTICITY,
  technologyProductivityFactor,
  tickPhaseMode,
  type TickContext,
} from "@century/sim";
import {
  PROTOCOL_VERSION,
  parseWorkerCommand,
  parseWorkerEvent,
  type WorkerEvent,
  provinceEconomyRows,
  type SimulationSnapshot,
} from "@century/sim-worker";
import { SimulationHost } from "@century/sim-worker/host";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_ROOT = resolve(HERE, "../../../data/data");
const CATALOG = JSON.parse(
  readFileSync(join(DATA_ROOT, "historical/m11/polities_1900.json"), "utf8"),
) as {
  states: {
    id: number;
    tag: string;
    name: string;
    kind: string;
    status: string;
    sovereignTag: string | null;
    selectable: boolean;
    geometry: string[];
    markerOnly?: boolean;
    continent: string;
  }[];
  territories: {
    id: number;
    tag: string;
    name: string;
    kind: string;
    status: string;
    sovereignTag: string;
    selectable: boolean;
    geometry: string[];
    markerOnly?: boolean;
    continent: string;
  }[];
  markets: { id: number; key: string; name: string; kind: string; customsTag: string }[];
  meta: { version: string; startDate: string };
};
const MAP = JSON.parse(
  readFileSync(join(DATA_ROOT, "map/world_map_1900.json"), "utf8"),
) as {
  meta: { topologyLicense: string; naturalEarthLicense: string };
  land: number[][];
  polities: {
    tag: string;
    rings: number[][];
    holes: number[];
    small: boolean;
    markerOnly?: boolean;
  }[];
};

const SELECTABLE_STATUSES = new Set([
  "independent",
  "personal-union",
  "autonomous-vassal",
  "dominion",
]);

function tagsOfScenario(scenario: EconomyScenarioDef): Map<string, number> {
  return new Map(
    (scenario.countryMeta ?? []).map((meta) => [meta.historicalName, meta.countryId] as const),
  );
}

function tagId(scenario: EconomyScenarioDef, tag: string): number {
  const country = scenario.countries?.find((candidate) => candidate.tag === tag);
  if (country === undefined) throw new Error(`missing ${tag}`);
  return country.id;
}

function decodeRing(flat: readonly number[]): number[][] {
  const points: number[][] = [];
  let x = 0;
  let y = 0;
  for (let index = 0; index < flat.length; index += 2) {
    x += flat[index] ?? 0;
    y += flat[index + 1] ?? 0;
    points.push([x / 1000, y / 1000]);
  }
  return points;
}

function newHost(scenario = loadM11World()): {
  host: SimulationHost;
  events: WorkerEvent[];
} {
  const events: WorkerEvent[] = [];
  const host = new SimulationHost({
    scenario,
    seed: 20_261_023,
    emit: (event) => events.push(event),
    autoPump: false,
  });
  return { host, events };
}

function lastEvent(events: WorkerEvent[]): WorkerEvent {
  const event = events[events.length - 1];
  if (event === undefined) throw new Error("no events");
  return event;
}

describe("M11 historical catalog", () => {
  test("classification is complete and internally consistent", () => {
    expect(CATALOG.meta.startDate).toBe("1900-01-01");
    expect(CATALOG.states.length).toBe(67);
    expect(CATALOG.territories.length).toBe(66);
    expect(CATALOG.markets.length).toBe(20);
    const selectable = CATALOG.states.filter((state) => state.selectable);
    expect(selectable.length).toBeGreaterThanOrEqual(66);
    for (const state of CATALOG.states) {
      expect(state.selectable).toBe(SELECTABLE_STATUSES.has(state.status));
      if (state.markerOnly === true) {
        expect(state.geometry).toEqual([]);
      } else {
        expect(state.geometry.length).toBeGreaterThan(0);
      }
      expect(state.continent.length).toBeGreaterThan(0);
      expect(["Americas", "Europe", "Asia", "Africa", "Oceania"]).toContain(state.continent);
    }
    for (const territory of CATALOG.territories) {
      expect(territory.selectable).toBe(false);
      expect(stateTagExists(territory.sovereignTag)).toBe(true);
      expect(territory.kind).toBe("territory");
    }
    const ids = new Set([...CATALOG.states, ...CATALOG.territories].map((entry) => entry.id));
    expect(ids.size).toBe(133);
    const tags = new Set([...CATALOG.states, ...CATALOG.territories].map((entry) => entry.tag));
    expect(tags.size).toBe(133);
    // No territory may be presented as an independent state.
    for (const territory of CATALOG.territories) {
      expect(territory.status).not.toBe("independent");
    }
    // Independent states that must be present in 1900.
    for (const tag of ["USA", "GBR", "DEU", "FRA", "RUS", "JPN", "OTT", "CHN", "ETH", "LBR", "MAR", "ZAR", "ORF", "MEX", "BRA", "ARG", "CHL", "THA", "PER", "KOR", "AUT", "TON", "SOK", "WAD", "DAR", "SHM", "CRT"]) {
      expect(tags.has(tag)).toBe(true);
    }
  });

  function stateTagExists(tag: string): boolean {
    return CATALOG.states.some((state) => state.tag === tag);
  }
});

describe("M11 world initialization", () => {
  // D-155: loaded for this block's tests and released after them, not at collection.
  let scenario: EconomyScenarioDef;
  beforeAll(() => {
    scenario = loadM11World();
  });
  afterAll(() => {
    scenario = undefined as never;
  });

  test("every selectable country exists as a playable simulation entity", () => {
    expect(scenario.countries?.length).toBe(67);
    // P2 (D-118, D-119, D-132): one economic record per province, and the 66 M11 dependent
    // territories plus Portuguese India. S1 §41 (D-119 amended, D-174): markets are price
    // zones, 63 customs markets (67 states, four recorded unions) and 51 dependencies of at
    // least 0.1 M people with their own market under their sovereign's customs administration.
    expect(scenario.population.provinceEconomies.length).toBe(1687);
    expect(scenario.markets.length).toBe(114);
    expect(scenario.countryMeta?.length).toBe(67);
    expect(scenario.marketMeta?.length).toBe(114);
    expect((scenario.marketMeta ?? []).filter((market) => market.kind === "dependency").length).toBe(51);
    expect(scenario.territoryMeta?.length).toBe(67);
    const byTag = tagsOfScenario(scenario);
    expect(byTag.size).toBe(67);
    for (const meta of scenario.countryMeta ?? []) {
      if (!meta.selectable) continue;
      const country = scenario.countries?.find((candidate) => candidate.id === meta.countryId);
      expect(country).toBeDefined();
      expect(country?.provinceIds.length).toBeGreaterThan(0);
    }
    for (const market of scenario.marketMeta ?? []) {
      expect(market.name.length).toBeGreaterThan(3);
      expect(market.name).not.toMatch(/^Market \d+$/);
      expect(market.description.length).toBeGreaterThan(10);
    }
  });

  test("every selectable country can initialize a campaign", () => {
    const base = scenario;
    const selectable = (base.countryMeta ?? []).filter((meta) => meta.selectable);
    expect(selectable.length).toBe(66);
    for (const meta of selectable) {
      const scenario = { ...base, playerCountryId: meta.countryId };
      const world = createEconomyWorld(scenario, { seed: 3 });
      assertValidWorld(world);
      expect(world.playerCountryId).toBe(meta.countryId);
    }
  });

  test("the authoritative world passes all ordinary state validators", () => {
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    assertValidWorld(world);
    for (const country of world.countries) {
      expect(countryProvinceIds(world, country.id).length).toBeGreaterThan(0);
      expect(world.popBlocks.some((block) => countryProvinceIds(world, country.id).includes(block.provinceId))).toBe(true);
      expect(world.buildings.some((building) => countryProvinceIds(world, country.id).includes(building.provinceId))).toBe(true);
    }
    // P2 (D-131): a province may be uninhabited (small islands); every block and
    // building stands in a province and every populated province has a block.
    const provinceIds = new Set(world.provinceEconomies.map((province) => province.id));
    for (const block of world.popBlocks) expect(provinceIds.has(block.provinceId)).toBe(true);
    for (const building of world.buildings) expect(provinceIds.has(building.provinceId)).toBe(true);
    const populated = world.provinceEconomies.filter((province) => province.popBlockIds.length > 0).length;
    expect(populated).toBeGreaterThan(1_600);
  });

  test("AI control excludes the player country and covers the rest", () => {
    const custom = loadM11World();
    const playerId = tagId(custom, "JPN");
    custom.playerCountryId = playerId;
    const world = createEconomyWorld(custom, { seed: 7 });
    let sawEvaluation = false;
    for (let day = 0; day < 40; day += 1) {
      world.dayIndex = day;
      runCountryAIPhase(world, day);
      const player = world.countries.find((country) => country.id === playerId);
      expect(player?.ai.lastDecisionDay ?? null).toBeNull();
      if (world.countries.some((country) => country.id !== playerId && country.ai.lastDecisionDay === day)) {
        sawEvaluation = true;
      }
    }
    expect(sawEvaluation).toBe(true);
  });
});

describe("P5b 1900 world: hydro stations and jewellery (C-12, D-152)", () => {
  // D-155: loaded for this block's tests and released after them, not at collection.
  let scenario: EconomyScenarioDef;
  let definitionByKey: Map<string, EconomyScenarioDef["definitions"]["buildings"][number]>;
  let goodByKey: Map<string, EconomyScenarioDef["definitions"]["goods"][number]>;
  beforeAll(() => {
    scenario = loadM11World();
    definitionByKey = new Map(scenario.definitions.buildings.map((definition) => [definition.key, definition]));
    goodByKey = new Map(scenario.definitions.goods.map((good) => [good.key, good]));
  });
  afterAll(() => {
    scenario = undefined as never;
    definitionByKey = undefined as never;
    goodByKey = undefined as never;
  });

  test("hydro stations stand only where the rivers have potential, and the opening day stays under the cap", () => {
    const hydro = definitionByKey.get("hydro-station");
    expect(hydro?.usesHydroPotential).toBe(true);
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const stations = world.buildings.filter((building) => building.definitionId === hydro?.id);
    expect(stations.length).toBeGreaterThan(0);
    const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
    const referenceByProvince = new Map<number, number>();
    for (const station of stations) {
      const province = provinceById.get(station.provinceId);
      expect(province?.hydroPotentialMWhPerYear ?? 0).toBeGreaterThan(0);
      referenceByProvince.set(
        station.provinceId,
        (referenceByProvince.get(station.provinceId) ?? 0) +
          station.level * station.technique * (hydro?.outputs[0]?.quantityPerThroughputUnit ?? 0),
      );
    }
    // Placement gives a province's stations at most its daily capacity (before the
    // technology factor, which the production cap then bounds as well).
    for (const [provinceId, output] of referenceByProvince) {
      const province = provinceById.get(provinceId)!;
      expect(output).toBeLessThanOrEqual(hydroCapacityPerDay(province) * (1 + 1e-9));
    }
    // Provinces carry the potential only where the RiverATLAS table gives one.
    expect(world.provinceEconomies.filter((province) => province.hydroPotentialMWhPerYear !== null).length).toBeGreaterThan(1_000);
    // Regression (2026-11-08): with some provinces null and others not, the save's column
    // table still has one set of fields and every potential round-trips.
    expect(world.provinceEconomies.some((province) => province.hydroPotentialMWhPerYear === null)).toBe(true);
    const restored = deserializeWorld(serializeWorld(world));
    expect(restored.provinceEconomies.map((province) => province.hydroPotentialMWhPerYear)).toEqual(
      world.provinceEconomies.map((province) => province.hydroPotentialMWhPerYear),
    );
  });

  test("jewellery is a luxury need made by jewellers from gold and silver", () => {
    const jewellery = goodByKey.get("jewellery");
    expect(jewellery?.category).toBe("luxury");
    const workshop = definitionByKey.get("jewellery-workshop");
    const inputs = new Set(workshop?.inputs.map((input) => input.goodId));
    expect(inputs.has(goodByKey.get("gold")!.id)).toBe(true);
    expect(inputs.has(goodByKey.get("silver")!.id)).toBe(true);
    expect(workshop?.outputs[0]?.goodId).toBe(jewellery?.id);
    expect(workshop?.jobs.length).toBeGreaterThan(0);
    const luxury = scenario.population.definitions.needs.find((tier) => tier.tier === "luxury");
    expect(luxury?.items.some((item) => item.goodKey === "jewellery" && item.quantityPerCapitaPerDay > 0)).toBe(true);
    for (const tier of scenario.population.definitions.needs) {
      if (tier.tier !== "luxury") expect(tier.items.some((item) => item.goodKey === "jewellery")).toBe(false);
    }
    // Workshops stand where the 1900 metal was worked (Mint, industrial consumption).
    const owners = new Set(
      scenario.buildingInstances
        .filter((building) => building.definitionId === workshop?.id)
        .map((building) => scenario.countries?.find((country) => country.provinceIds.includes(building.provinceId))?.id),
    );
    for (const tag of ["FRA", "GBR", "USA", "DEU", "CHE"]) expect(owners.has(tagId(scenario, tag))).toBe(true);
  });
});

describe("P5b 1900 world: A12 crops at their recorded 1900 producers (D-148 additions, item 9)", () => {
  const p5b = (file: string) => JSON.parse(readFileSync(join(DATA_ROOT, "historical/p5b", file), "utf8")) as unknown;
  // D-155: the tables are read for this block's tests and released after them.
  let sources: {
    crops1900: { entries: { crop: string; territory: string; kind: string; kg: number; as: string; batch: number }[] };
    units: { id: string; value: number }[];
  };
  let calibration: {
    placement: { goods: Record<string, { a12?: { coverage: number; minCoverage: number; usesSourcedShares: boolean } }> };
  };
  let buildings: { provinceId: number; definitionKey: string; level: number; technique: number }[];
  let territoryOf: Map<number, string>;
  beforeAll(() => {
    sources = p5b("sources_1900.json") as typeof sources;
    calibration = p5b("calibration_1900.json") as typeof calibration;
    const provinces = p5b("provinces_1900.json") as { id: number; territoryKey: string }[];
    buildings = p5b("buildings_1900.json") as typeof buildings;
    territoryOf = new Map(provinces.map((province) => [province.id, province.territoryKey]));
  });
  afterAll(() => {
    sources = undefined as never;
    calibration = undefined as never;
    buildings = undefined as never;
    territoryOf = undefined as never;
  });
  const levelsIn = (definitionKey: string) => {
    const levels = new Map<string, number>();
    for (const building of buildings.filter((row) => row.definitionKey === definitionKey)) {
      const territory = territoryOf.get(building.provinceId)!;
      levels.set(territory, (levels.get(territory) ?? 0) + building.level);
    }
    return levels;
  };
  // Output capacity (level × technique). P7 (D-154 step 3) pays the sourced labour share by
  // level × k and technique ÷ k, so levels measure staffing and level × technique measures output.
  const capacityIn = (definitionKey: string) => {
    const capacity = new Map<string, number>();
    for (const building of buildings.filter((row) => row.definitionKey === definitionKey)) {
      const territory = territoryOf.get(building.provinceId)!;
      capacity.set(territory, (capacity.get(territory) ?? 0) + building.level * building.technique);
    }
    return capacity;
  };

  test("the USDA 1900 tobacco rows reproduce the printed total", () => {
    const kgPerLb = sources.units.find((row) => row.id === "kg-per-lb")!.value;
    const rows = sources.crops1900.entries.filter((entry) => entry.crop === "tobacco" && entry.kind === "production");
    expect(rows).toHaveLength(33);
    const pounds = rows.reduce((acc, row) => acc + row.kg / kgPerLb, 0);
    expect(Math.abs(pounds - 2_201_193_000)).toBeLessThan(1);
  });

  test("each A12 good passes the coverage rule and is placed by its sourced shares", () => {
    for (const key of ["coffee-tea-cocoa", "tobacco", "rubber"]) {
      const a12 = calibration.placement.goods[key]?.a12;
      expect(a12).toBeDefined();
      expect(a12!.coverage).toBeGreaterThanOrEqual(a12!.minCoverage);
      expect(a12!.usesSourcedShares).toBe(true);
    }
  });

  test("plantations, tobacco farms and rubber estates stand where 1900 grew the crops", () => {
    const plantations = levelsIn("plantation");
    for (const territory of ["bra-home", "bin", "chn-home", "dei", "cey", "ven-home", "col-home", "gua-home"]) {
      expect(plantations.get(territory) ?? 0).toBeGreaterThan(0);
    }
    // Brazil, the largest recorded coffee producer, has the most plantation output capacity.
    const plantationCapacity = capacityIn("plantation");
    expect(Math.max(...plantationCapacity.values())).toBe(plantationCapacity.get("bra-home"));
    const tobacco = levelsIn("tobacco-farm");
    for (const territory of ["usa-home", "bin", "rus-home", "aut-home", "chn-home", "cub-home"]) {
      expect(tobacco.get(territory) ?? 0).toBeGreaterThan(0);
    }
    const rubber = levelsIn("rubber-estate");
    for (const territory of ["bra-home", "cfs", "bwa", "ang", "bol-home"]) expect(rubber.get(territory) ?? 0).toBeGreaterThan(0);
  });

  test("raw silk is reeled where the Lyons estimate puts it and is an optional textile input (item 12)", () => {
    const scenario = loadM11World();
    const silk = scenario.definitions.goods.find((good) => good.key === "silk");
    expect(silk?.category).toBe("raw");
    const mill = scenario.definitions.buildings.find((definition) => definition.key === "textile-mill");
    const optional = mill?.optionalInputs?.find((item) => item.goodId === silk?.id);
    const cotton = mill?.inputs.find((input) => input.goodId === scenario.definitions.goods.find((good) => good.key === "cotton")?.id);
    // kg of silk per kg of cotton = the 1900 world ratio (40,724,000 lb / 15,893,591 bales x 478 lb).
    expect(optional!.quantityPerThroughputUnit / cotton!.quantityPerThroughputUnit).toBeCloseTo(40_724_000 / (15_893_591 * 478), 5);
    expect(optional!.outputElasticity).toBeGreaterThan(0);
    const farms = levelsIn("silk-farm");
    for (const territory of ["ita-home", "chn-home", "jpn-home", "fra-home"]) expect(farms.get(territory) ?? 0).toBeGreaterThan(0);
  });

  test("cotton and wool follow the 1900 world fibre supply (item 13)", () => {
    const modelled = (calibration as unknown as { placement: { modelledOverSourced: Record<string, { modelledOverSourced: number }> } }).placement.modelledOverSourced;
    // Cotton against the USDA 1905 world crop of 1900 (lint): within 15 %.
    expect(modelled.cotton!.modelledOverSourced).toBeGreaterThan(0.85);
    expect(modelled.cotton!.modelledOverSourced).toBeLessThan(1.15);
    const scenario = loadM11World();
    const goodId = (key: string) => scenario.definitions.goods.find((good) => good.key === key)!.id;
    const ranch = scenario.definitions.buildings.find((definition) => definition.key === "ranch")!;
    // S1 F7a (Q76): the ranch's wool per unit is the value the generator solves to the clip
    // (D-148 item 12's rule on the ranches the world has); it was 34.4 until data v17.
    const ranchWool = (calibration as unknown as { placement: { ranchWool: { perThroughputUnit: number } } }).placement.ranchWool;
    expect(ranch.outputs.find((output) => output.goodId === goodId("wool"))!.quantityPerThroughputUnit).toBe(ranchWool.perThroughputUnit);
    const mill = scenario.definitions.buildings.find((definition) => definition.key === "textile-mill")!;
    const fibre = (key: string) => mill.inputs.find((input) => input.goodId === goodId(key))!.quantityPerThroughputUnit;
    expect(fibre("cotton") + fibre("wool")).toBeCloseTo(316.666667, 4);
    // Cotton farms stand in China and Asiatic Russia, which the commercial crop left out.
    const cottonFarms = levelsIn("cotton-farm");
    for (const territory of ["usa-home", "bin", "egy", "chn-home", "rus-home"]) expect(cottonFarms.get(territory) ?? 0).toBeGreaterThan(0);
  });
});

/**
 * S1 F7a (plan §15; Q64 a, Q72 a, Q73 a, Q10 b, Q74 a): the textile chain of the 1900 world.
 * Each test failed on the data of `4cdef11` (data v17).
 */
describe("S1 F7a: the textile chain of the 1900 world", () => {
  type Sources = {
    units: { id: string; value: number }[];
    woolWorld1900: { rows: [string, number][] };
    outputs1900: { cotton: { entries: [string, number, string, string][] } };
    bastFibre1900: {
      production: { fibre: string; territory: string; kgPerYear: number; sourceId: string; locator: string; status: string }[];
      spinning: { fibre: string; territory: string; kgPerYear: number }[];
    };
    cottonSpinning1900: { rows: { territory: string; imported: number; importedUnit: string; homeCrop: boolean; sourceId: string; locator: string; status: string }[] };
  };
  type Calibration = {
    placement: {
      ranchWool: { clipKgPerYear: number; perThroughputUnit: number; outputKgPerYear: number };
      cottonShare: Record<string, { s: number; textileDemandPerDay: number; cottonClothPerDay: number; bastClothPerDay: number }>;
    };
  };
  const p5b = (file: string) => JSON.parse(readFileSync(join(DATA_ROOT, "historical/p5b", file), "utf8")) as unknown;
  const unit = (sources: Sources, id: string) => {
    const row = sources.units.find((entry) => entry.id === id);
    if (row === undefined) throw new Error(`missing unit ${id}`);
    return row.value;
  };
  const clipKgPerYear = (sources: Sources) =>
    sources.woolWorld1900.rows.reduce((acc, [, millionLb]) => acc + millionLb, 0) * 1e6 * unit(sources, "kg-per-lb");

  test("world wool output at day-0 capacity, fully staffed, equals the listed 1900 clip (Q64 a, Q72 a)", () => {
    const sources = p5b("sources_1900.json") as Sources;
    const calibration = p5b("calibration_1900.json") as Calibration;
    const clip = clipKgPerYear(sources);
    expect(clip).toBeCloseTo(2_013e6 * 0.45359237, -3);
    const scenario = loadM11World();
    const definitions = scenario.definitions;
    const woolId = definitions.goods.find((good) => good.key === "wool")!.id;
    const ranch = definitions.buildings.find((definition) => definition.key === "ranch")!;
    const woolPerTU = ranch.outputs.find((output) => output.goodId === woolId)!.quantityPerThroughputUnit;
    // The generator's solved value is the one the definition carries (Q76).
    expect(woolPerTU).toBe(calibration.placement.ranchWool.perThroughputUnit);
    expect(calibration.placement.ranchWool.clipKgPerYear).toBeCloseTo(clip, -3);
    expect(Math.abs(calibration.placement.ranchWool.outputKgPerYear / clip - 1)).toBeLessThan(1e-5);
    // The world as created: each ranch's day-0 capacity brought to full staffing. A ranch uses
    // land, so its staffing term is staffing^FARM_LABOUR_ELASTICITY × land × weather; the
    // labour productivity is that of the job mix it requires rather than of the workers it has.
    // Then × the technology factor × wool per unit.
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    const index = buildBuildingCapacityIndex(world, definitions);
    const owners = buildProvinceOwnerMap(world);
    const modifier = new Map(definitions.professions.map((profession) => [profession.id, profession.laborProductivityModifier]));
    let woolPerDay = 0;
    let staffedPerDay = 0;
    for (const building of world.buildings) {
      if (building.definitionId !== ranch.id) continue;
      const capacity = computeBuildingCapacity(world, definitions, building.id, index);
      expect(capacity.staffingRatio).toBeGreaterThan(0);
      const required = capacity.requiredWorkersByProfession.reduce((acc, job) => acc + job.requiredWorkers, 0);
      const productivity = capacity.requiredWorkersByProfession.reduce((acc, job) => acc + job.requiredWorkers * modifier.get(job.professionId)!, 0) / required;
      const country = world.countries.find((entry) => entry.id === owners.get(building.provinceId));
      const tf = country === undefined ? 1 : technologyProductivityFactor(country, definitions, ranch.sector);
      const full = (capacity.capacityTU * (productivity / capacity.productivityFactor)) / capacity.staffingRatio ** FARM_LABOUR_ELASTICITY;
      woolPerDay += full * tf * woolPerTU;
      staffedPerDay += capacity.capacityTU * tf * woolPerTU;
    }
    expect(Math.abs((woolPerDay * 365) / clip - 1)).toBeLessThan(0.005);
    // Day-0 staffing is below full in many ranches, so the day-0 output is below the clip (reported).
    expect(staffedPerDay).toBeLessThanOrEqual(woolPerDay);
  });

  test("on day 1 the world's wool covers the mills' funded demand (Q73 a)", () => {
    const scenario = loadM11World();
    const woolId = scenario.definitions.goods.find((good) => good.key === "wool")!.id;
    const world = createEconomyWorld(scenario, { seed: 20_261_023 });
    // Summary detail (the suite runs in 900 MB, plan §40.10): the markets' inventory flows are
    // the same as in full detail, and the day's production demand records carry the funded
    // quantities the full result lists by market (both checked equal on days 0 and 1, 2026-11-25).
    const context: TickContext = {
      population: { definitions: scenario.population.definitions },
      economy: { definitions: scenario.definitions },
      detail: "summary",
    };
    tickPhaseMode(world, context);
    const day1 = tickPhaseMode(world, context).economy!;
    // Producers buy only from the opening stock (market.ts, the day's clearing), so the wool
    // the mills can buy on day 1 is the world's opening stock of day 1: day 0's closing stock.
    let openingStock = 0;
    let funded = 0;
    for (const market of day1.markets) {
      for (const flow of market.inventory) if (flow.goodId === woolId) openingStock += flow.openingStock;
    }
    for (const demand of day1.productionDemands) if (demand.goodId === woolId) funded += demand.fundedQuantity;
    expect(funded).toBeGreaterThan(0);
    expect(openingStock).toBeGreaterThanOrEqual(funded);
  }, 3_600_000);

  test("the Russian and Italian markets keep their cotton mills at the 1900 share (Q10 b, Q74 a)", () => {
    const sources = p5b("sources_1900.json") as Sources;
    const calibration = p5b("calibration_1900.json") as Calibration;
    const kgPerLb = unit(sources, "kg-per-lb");
    const toKg = (value: number, label: string) => {
      if (label === "kg") return value;
      if (label === "pood") return value * unit(sources, "lb-per-pood") * kgPerLb;
      throw new Error(`unknown unit ${label}`);
    };
    const buildings = p5b("buildings_1900.json") as { provinceId: number; definitionKey: string; level: number; technique: number }[];
    const provinces = p5b("provinces_1900.json") as { id: number; territoryKey: string }[];
    const territoryOf = new Map(provinces.map((province) => [province.id, province.territoryKey]));
    for (const territory of ["rus-home", "ita-home"]) {
      const row = sources.cottonSpinning1900.rows.find((entry) => entry.territory === territory)!;
      expect(row.status).toBe("sourced");
      // Cotton spun = raw cotton entered for home consumption + the home crop (bales of 478 lb lint).
      const bales = sources.outputs1900.cotton.entries.find((entry) => entry[0] === territory)?.[1] ?? 0;
      const cotton = toKg(row.imported, row.importedUnit) + (row.homeCrop ? bales * 478 * kgPerLb : 0);
      const bast = sources.bastFibre1900.spinning.filter((entry) => entry.territory === territory).reduce((acc, entry) => acc + entry.kgPerYear, 0);
      const s = cotton / (cotton + bast);
      const share = calibration.placement.cottonShare[territory]!;
      expect(share.s).toBeCloseTo(s, 6);
      // The sourced bast spinning exceeds the room in both markets, so the bast mills make
      // exactly (1 − s) of the textile demand.
      expect(Math.abs(share.bastClothPerDay / ((1 - s) * share.textileDemandPerDay) - 1)).toBeLessThan(1e-6);
      // The P2b cotton mills scale their P2b output by the market's demand less the bast
      // cloth (D-166); Italy's P2b mills covered 98.6 % of its P2b demand, so within 2 %.
      expect(Math.abs(share.cottonClothPerDay / (s * share.textileDemandPerDay) - 1)).toBeLessThan(0.02);
      const mills = buildings.filter((building) => building.definitionKey === "textile-mill" && territoryOf.get(building.provinceId) === territory);
      expect(mills.length).toBeGreaterThan(0);
      expect(mills.reduce((acc, building) => acc + building.level * building.technique, 0)).toBeGreaterThan(0);
    }
  });

  test("the fibres Q11 found are sourced production rows, and the fibre farms' shares are their sums (Q11, Q75 a)", () => {
    const sources = p5b("sources_1900.json") as Sources & { outputs1900: { "bast-fibre": { entries: [string, number, string, string][]; total: number } } };
    const found = [
      ["hemp", "usa-home"],
      ["hemp", "jpn-home"],
      ["ramie", "twn"],
      ["jute", "twn"],
      ["flax and hemp", "swe-home"],
    ] as const;
    for (const [fibre, territory] of found) {
      const row = sources.bastFibre1900.production.find((entry) => entry.fibre === fibre && entry.territory === territory);
      expect(row?.status).toBe("sourced");
      expect(row!.kgPerYear).toBeGreaterThan(0);
      expect(row!.locator.length).toBeGreaterThan(0);
      expect(row!.sourceId.length).toBeGreaterThan(0);
      // Q75 (a): no spinning is added for them.
      expect(sources.bastFibre1900.spinning.some((entry) => entry.territory === territory && entry.fibre === fibre)).toBe(false);
    }
    const sums = new Map<string, number>();
    for (const row of sources.bastFibre1900.production) sums.set(row.territory, (sums.get(row.territory) ?? 0) + row.kgPerYear);
    const entries = sources.outputs1900["bast-fibre"].entries;
    expect(entries).toHaveLength(sums.size);
    // Relative 1e-9: the D-166 rows were stored to 0.1 kg (the generator checks the same).
    for (const [territory, kg] of entries) expect(Math.abs(kg / sums.get(territory)! - 1)).toBeLessThan(1e-9);
    const total = entries.reduce((acc, entry) => acc + entry[1], 0);
    expect(Math.abs(sources.outputs1900["bast-fibre"].total / total - 1)).toBeLessThan(1e-9);
  });
});

describe("S1 F7b: the opening supply of the 1900 world", () => {
  type Entry = {
    demandPerDay: number;
    outputPerDay: number;
    producerStock: number;
    producerLots: number;
    importPerDay: number;
    transitDays: number | null;
    fromMarket: string | null;
    importStock: number;
  };
  type Calibration = { placement: { openingStock?: { openingStockDays: number; byMarket: Record<string, Record<string, Entry>> } } };
  type Lot = { goodKey: string; ownerBuildingKey: string; quantity: number };
  const p5b = (file: string) => JSON.parse(readFileSync(join(DATA_ROOT, "historical/p5b", file), "utf8")) as unknown;
  const markets = () => p5b("markets_1900.json") as { key: string; provinceIds: number[]; stockLots: Lot[] }[];
  const buildings = () => p5b("buildings_1900.json") as { key: string; provinceId: number; definitionKey: string }[];
  const opening = () => {
    const report = (p5b("calibration_1900.json") as Calibration).placement.openingStock;
    if (report === undefined) throw new Error("calibration_1900.json has no placement.openingStock (F7b)");
    return report;
  };
  const lotSums = (lots: Lot[], warehouseKeys: Set<string>) => {
    const producers = new Map<string, { quantity: number; lots: number }>();
    const warehouses = new Map<string, number>();
    for (const lot of lots) {
      if (warehouseKeys.has(lot.ownerBuildingKey)) warehouses.set(lot.goodKey, (warehouses.get(lot.goodKey) ?? 0) + lot.quantity);
      else {
        const row = producers.get(lot.goodKey) ?? { quantity: 0, lots: 0 };
        row.quantity += lot.quantity;
        row.lots += 1;
        producers.set(lot.goodKey, row);
      }
    }
    return { producers, warehouses };
  };

  test("producers open with one day of the market's demand, split by output, up to their output (Q65, Q77 b)", () => {
    const report = opening();
    const warehouseKeys = new Set(buildings().filter((row) => row.definitionKey === "warehouse").map((row) => row.key));
    let checked = 0;
    for (const market of markets()) {
      const byGood = report.byMarket[market.key];
      expect(byGood).toBeDefined();
      const { producers } = lotSums(market.stockLots, warehouseKeys);
      for (const [goodKey, entry] of Object.entries(byGood!)) {
        const wanted = Math.min(entry.demandPerDay, entry.outputPerDay) * report.openingStockDays;
        const held = producers.get(goodKey) ?? { quantity: 0, lots: 0 };
        // Each of the generator's lots is rounded to 0.001 units (the P7 remap may merge them).
        const tolerance = 1e-6 * wanted + 5e-4 * Math.max(1, entry.producerLots);
        expect(Math.abs(held.quantity - wanted)).toBeLessThanOrEqual(tolerance);
        expect(Math.abs(entry.producerStock - held.quantity)).toBeLessThanOrEqual(tolerance);
        if (wanted > 0) checked += 1;
      }
      // No producer stock of a good the report does not list.
      for (const goodKey of producers.keys()) expect(byGood![goodKey]).toBeDefined();
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("a market that imports a storable good opens with the modelled import times the transit days (Q65, Q78 a)", () => {
    const report = opening();
    const routes = p5b("trade_routes_1900.json") as { marketAKey: string; marketBKey: string; distanceUnits: number }[];
    const days = (distance: number) => Math.max(1, Math.ceil(distance));
    const all = buildings();
    const warehouseKeys = new Set(all.filter((row) => row.definitionKey === "warehouse").map((row) => row.key));
    let checked = 0;
    for (const market of markets()) {
      const provinceIds = new Set(market.provinceIds);
      const hasWarehouse = all.some((row) => row.definitionKey === "warehouse" && provinceIds.has(row.provinceId));
      const { warehouses } = lotSums(market.stockLots, warehouseKeys);
      for (const [goodKey, entry] of Object.entries(report.byMarket[market.key]!)) {
        const imported = entry.demandPerDay - entry.outputPerDay;
        // A balance residual below the lots' rounding (0.001 units) is not an import.
        if (!(imported >= 5e-4)) continue;
        expect(hasWarehouse).toBe(true);
        const surplus = (key: string) => {
          const other = report.byMarket[key]?.[goodKey];
          return other !== undefined && other.outputPerDay > other.demandPerDay;
        };
        const makes = (key: string) => (report.byMarket[key]?.[goodKey]?.outputPerDay ?? 0) > 0;
        const reach = (accept: (key: string) => boolean) => {
          let best = Number.POSITIVE_INFINITY;
          for (const route of routes) {
            const other = route.marketAKey === market.key ? route.marketBKey : route.marketBKey === market.key ? route.marketAKey : null;
            if (other !== null && accept(other)) best = Math.min(best, days(route.distanceUnits));
          }
          return best;
        };
        let transit = reach(surplus);
        if (!Number.isFinite(transit)) transit = reach(makes);
        if (!Number.isFinite(transit)) transit = report.openingStockDays;
        transit = Math.max(transit, report.openingStockDays);
        expect(entry.transitDays).toBe(transit);
        expect(warehouses.get(goodKey) ?? 0).toBeGreaterThanOrEqual(imported * transit - 5e-4);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  // Day 0 of the 1900 world, shared by the two tests below. Only the figures they need are
  // kept, so the world and its day-0 snapshot can be collected (the suite runs in 900 MB).
  // Summary detail (plan §40.10): the full result's lists raised the day's live heap to 860 MB
  // with data v19. The inventory flows are the same in both details, and the funded wool of a
  // market is the sum of the day's production demand records of the buildings in it, which is
  // what the full result lists by market (checked equal on days 0 and 1, 2026-11-25).
  type DayZero = {
    woolByMarket: { marketId: number; funded: number; stock: number }[];
    producersByGood: Record<string, { marketsWith: number; idle: number[] }>;
  };
  let firstDayCache: DayZero | undefined;
  const firstDay = (): DayZero => {
    if (firstDayCache === undefined) {
      const scenario = loadM11World();
      const world = createEconomyWorld(scenario, { seed: 20_261_023 });
      const context: TickContext = {
        population: { definitions: scenario.population.definitions },
        economy: { definitions: scenario.definitions },
        detail: "summary",
      };
      const economy = tickPhaseMode(world, context).economy!;
      const goodId = (key: string) => scenario.definitions.goods.find((good) => good.key === key)!.id;
      const woolId = goodId("wool");
      const marketOf = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
      const marketOfBuilding = new Map(world.buildings.map((building) => [building.id, marketOf.get(building.provinceId)]));
      const woolFunded = new Map<number | null | undefined, number>();
      for (const demand of economy.productionDemands) {
        if (demand.goodId !== woolId) continue;
        const marketId = marketOfBuilding.get(demand.buyerBuildingId);
        woolFunded.set(marketId, (woolFunded.get(marketId) ?? 0) + demand.fundedQuantity);
      }
      expect([woolFunded.has(undefined), woolFunded.has(null)]).toEqual([false, false]);
      const woolByMarket = economy.markets.map((market) => ({
        marketId: market.marketId,
        funded: woolFunded.get(market.marketId) ?? 0,
        stock: market.inventory.find((flow) => flow.goodId === woolId)?.openingStock ?? 0,
      }));
      const producersByGood: DayZero["producersByGood"] = {};
      for (const key of ["dairy", "food-products"]) {
        const id = goodId(key);
        const makers = new Set(
          scenario.definitions.buildings
            .filter((definition) => definition.outputs.some((output) => output.goodId === id))
            .map((definition) => definition.id),
        );
        const marketsWith = new Set(world.buildings.filter((building) => makers.has(building.definitionId)).map((building) => marketOf.get(building.provinceId)));
        const idle: number[] = [];
        for (const market of economy.markets) {
          if (!marketsWith.has(market.marketId)) continue;
          if (!((market.inventory.find((flow) => flow.goodId === id)?.production ?? 0) > 0)) idle.push(market.marketId);
        }
        producersByGood[key] = { marketsWith: marketsWith.size, idle };
      }
      firstDayCache = { woolByMarket, producersByGood };
    }
    return firstDayCache;
  };

  test("on day 0 every market's wool covers its mills' funded wool demand (Q73 a, Q80 a)", () => {
    const uncovered: number[] = [];
    let marketsChecked = 0;
    for (const { marketId, funded, stock } of firstDay().woolByMarket) {
      if (!(funded > 0)) continue;
      if (stock < funded * (1 - 1e-9)) uncovered.push(marketId);
      marketsChecked += 1;
    }
    expect(marketsChecked).toBeGreaterThan(0);
    expect(uncovered).toEqual([]);
  }, 3_600_000);

  test("dairy farms and food processors produce on day 0 in every market that has them (Q65, Q79 a)", () => {
    for (const key of ["dairy", "food-products"]) {
      const { marketsWith, idle } = firstDay().producersByGood[key]!;
      expect(marketsWith).toBeGreaterThan(0);
      expect({ good: key, idle }).toEqual({ good: key, idle: [] });
    }
  }, 3_600_000);
});

describe("S1 F7c: the family farms of the 1900 world", () => {
  type FarmEntry = {
    territoryKey: string;
    levelBefore: number;
    levelAfter: number;
    techniqueBefore: number;
    hiresWanted: number;
    hiresAdded: number;
    jobsBefore: Record<string, number>;
  };
  type Hires = {
    laborShare: number;
    workforceLimit: number;
    byTerritory: Record<string, { wantedHires: number; room: number; scale: number }>;
    farms: Record<string, FarmEntry>;
  };
  type Row = { key: string; provinceId: number; definitionKey: string; level: number; ownerProfessionKey: string; technique?: number; jobMix?: { professionId: number; workersPerThroughputUnit: number }[] };
  type Definition = {
    key: string;
    referenceThroughputPerDayAtLevelOne: number;
    inputs: { goodId: number; quantityPerThroughputUnit: number }[];
    outputs: { goodId: number; quantityPerThroughputUnit: number }[];
    jobs: { professionId: number; workersPerThroughputUnit: number }[];
  };
  const read = (path: string) => JSON.parse(readFileSync(join(DATA_ROOT, "historical", path), "utf8")) as unknown;
  const hires = () => {
    const report = (read("p5b/calibration_1900.json") as { p7?: { placementSteps?: { familyFarmHires?: Hires } } }).p7?.placementSteps?.familyFarmHires;
    if (report === undefined) throw new Error("calibration_1900.json has no p7.placementSteps.familyFarmHires (F7c)");
    return report;
  };
  const PEASANT_FARMS = new Set(["subsistence-farm", "commercial-farm-peasant"]);
  // The generator's own measures (S12, `build-labour-1900.mjs`): value added and wage bill at
  // opening prices and the reference throughput, RUSD a year.
  const economics = () => {
    const definitions = new Map((read("p5b/buildings_definitions_1900.json") as Definition[]).map((row) => [row.key, row]));
    const basePrice = new Map((read("p5b/goods_1900.json") as { id: number; basePrice1900RUSD: number }[]).map((row) => [row.id, row.basePrice1900RUSD]));
    const multiplier = new Map<number, number>();
    for (const market of read("p5b/markets_1900.json") as { provinceIds: number[]; initialPriceMultiplier?: number }[]) for (const id of market.provinceIds) multiplier.set(id, market.initialPriceMultiplier ?? 1);
    const provinces = new Map((read("p5b/provinces_1900.json") as { id: number; territoryKey: string; wageRUSDPerYearByProfession: Record<string, number> }[]).map((row) => [row.id, row]));
    const professionKey = new Map((read("p7/professions_1900.json") as { id: number; key: string }[]).map((row) => [row.id, row.key]));
    const share = (read("p2b/sources_1900.json") as { rows: { id: string; value: number }[] }).rows.find((row) => row.id === "labour-share-agriculture")!.value;
    const slots = (row: Row) => {
      const definition = definitions.get(row.definitionKey)!;
      const out = new Map<string, number>();
      for (const job of row.jobMix ?? definition.jobs) {
        const key = professionKey.get(job.professionId)!;
        out.set(key, (out.get(key) ?? 0) + job.workersPerThroughputUnit * definition.referenceThroughputPerDayAtLevelOne * row.level);
      }
      return out;
    };
    const valueAdded = (row: Row) => {
      const definition = definitions.get(row.definitionKey)!;
      const price = (goodId: number) => basePrice.get(goodId)! * (multiplier.get(row.provinceId) ?? 1);
      const perUnit =
        definition.outputs.reduce((total, output) => total + output.quantityPerThroughputUnit * price(output.goodId), 0) * (row.technique ?? 1) -
        definition.inputs.reduce((total, input) => total + input.quantityPerThroughputUnit * price(input.goodId), 0);
      return perUnit * definition.referenceThroughputPerDayAtLevelOne * row.level * 365;
    };
    const wage = (row: Row, key: string) => provinces.get(row.provinceId)!.wageRUSDPerYearByProfession[key]!;
    const wageBill = (row: Row) => [...slots(row)].reduce((total, [key, workers]) => total + workers * wage(row, key), 0);
    const jobsPerLevel = (row: Row) => [...slots(row).values()].reduce((a, b) => a + b, 0) / row.level;
    return { definitions, provinces, share, slots, valueAdded, wage, wageBill, jobsPerLevel };
  };
  const farms = () => (read("p5b/buildings_1900.json") as Row[]).filter((row) => PEASANT_FARMS.has(row.definitionKey) && row.ownerProfessionKey === "peasants");

  test("a raised family farm keeps its owner, its own peasant jobs and its output; its added jobs are laborers (Q67 a, Q81 a)", () => {
    const report = hires();
    const { slots } = economics();
    const byKey = new Map(farms().map((row) => [row.key, row]));
    let raised = 0;
    for (const [key, entry] of Object.entries(report.farms)) {
      const row = byKey.get(key);
      expect(row).toBeDefined();
      expect(row!.level).toBe(entry.levelAfter);
      if (entry.levelAfter === entry.levelBefore) continue;
      raised += 1;
      // Output: level × technique, the technique kept to 7 significant digits.
      expect(Math.abs(row!.level * (row!.technique ?? 1) - entry.levelBefore * entry.techniqueBefore)).toBeLessThanOrEqual(1e-6 * entry.levelBefore * entry.techniqueBefore);
      const after = slots(row!);
      for (const [profession, before] of Object.entries(entry.jobsBefore)) {
        const expected = profession === "laborers" ? before + entry.hiresAdded : before;
        expect(Math.abs((after.get(profession) ?? 0) - expected)).toBeLessThanOrEqual(1e-6 * Math.max(1, expected));
      }
      if (entry.jobsBefore.laborers === undefined) expect(Math.abs((after.get("laborers") ?? 0) - entry.hiresAdded)).toBeLessThanOrEqual(1e-6 * Math.max(1, entry.hiresAdded));
      for (const profession of after.keys()) expect(profession === "laborers" || entry.jobsBefore[profession] !== undefined).toBe(true);
    }
    expect(raised).toBeGreaterThan(0);
  });

  test("where its territory has the laborers, a family farm pays the labour share of its value added (Q67 a, Q81 a, Q82 a)", () => {
    const report = hires();
    const { provinces, share, valueAdded, wage, wageBill, jobsPerLevel } = economics();
    expect(report.laborShare).toBe(share);
    let checked = 0;
    for (const row of farms()) {
      const va = valueAdded(row);
      if (!(va > 0)) continue;
      const territory = report.byTerritory[provinces.get(row.provinceId)!.territoryKey];
      const entry = report.farms[row.key];
      const shortfall = share * va - wageBill(row);
      // One level of jobs at the laborers' wage: the rounding of a whole level.
      const level = jobsPerLevel(row) * wage(row, "laborers");
      if (territory === undefined || territory.scale >= 1 || entry === undefined) {
        // A farm already paying the share wants no hires and has no entry.
        expect(shortfall).toBeLessThanOrEqual(level * (1 + 1e-9));
        checked += 1;
      } else {
        // A territory short of laborers: each farm that wants hires takes its share of the room.
        expect(Math.abs(entry.hiresAdded - entry.hiresWanted * territory.scale)).toBeLessThanOrEqual(jobsPerLevel(row) * (1 + 1e-9));
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("the hires of a territory fit within its free laborers (Q82 a)", () => {
    const report = hires();
    expect(report.workforceLimit).toBe(0.95);
    const added = new Map<string, number>();
    const level = new Map<string, number>();
    const { jobsPerLevel } = economics();
    const byKey = new Map(farms().map((row) => [row.key, row]));
    for (const [key, entry] of Object.entries(report.farms)) {
      added.set(entry.territoryKey, (added.get(entry.territoryKey) ?? 0) + entry.hiresAdded);
      level.set(entry.territoryKey, (level.get(entry.territoryKey) ?? 0) + jobsPerLevel(byKey.get(key)!));
    }
    for (const [territoryKey, entry] of Object.entries(report.byTerritory)) {
      expect(entry.scale).toBeCloseTo(Math.min(1, entry.room / entry.wantedHires), 6);
      // Rounding to whole levels may add up to half a level a farm over the room.
      expect(added.get(territoryKey) ?? 0).toBeLessThanOrEqual(entry.room + 0.5 * (level.get(territoryKey) ?? 0) + 1e-6);
    }
  });
});

describe("M11 country selection and persistence", () => {
  test.each([
    ["USA", "Americas"],
    ["JPN", "Asia"],
    ["ZAR", "Africa"],
    ["BRA", "Americas"],
    ["RUS", "Europe"],
    ["ETH", "Africa"],
  ])("campaign creation selects %s as the player country", (tag) => {
    const scenario = loadM11World();
    const { host, events } = newHost(scenario);
    const countryId = tagId(scenario, tag);
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "create",
      playerCountryId: countryId,
    });
    const result = lastEvent(events) as unknown as {
      type: string;
      accepted: boolean;
      snapshot: {
        playerCountryId: number;
        countries: { id: number; tag: string }[];
        countrySummaries: { id: number }[];
      };
    };
    expect(result.type).toBe("NEW_GAME_RESULT");
    expect(result.accepted).toBe(true);
    expect(result.snapshot.playerCountryId).toBe(countryId);
    expect(result.snapshot.countries.map((country) => country.tag)).toEqual([tag]);
    expect(result.snapshot.countrySummaries.length).toBe(67);
  });

  test("non-selectable and unknown countries are rejected", () => {
    const scenario = loadM11World();
    const { host, events } = newHost(scenario);
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "cuba",
      playerCountryId: tagId(scenario, "CUB"),
    });
    expect((lastEvent(events) as { accepted: boolean }).accepted).toBe(false);
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "unknown",
      playerCountryId: 9999,
    });
    expect((lastEvent(events) as { accepted: boolean }).accepted).toBe(false);
  });

  test("focus adds exactly one full country record to the bounded snapshot", () => {
    const scenario = loadM11World();
    const { host, events } = newHost(scenario);
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "create",
      playerCountryId: tagId(scenario, "USA"),
    });
    const gbr = tagId(scenario, "GBR");
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "SET_FOCUS",
      commandId: "focus",
      countryId: gbr,
    });
    const snapshot = (lastEvent(events) as unknown as {
      snapshot: {
        focusCountryId: number | null;
        countries: { id: number }[];
        countrySummaries: unknown[];
      };
    }).snapshot;
    expect(snapshot.focusCountryId).toBe(gbr);
    expect(snapshot.countries.map((country) => country.id).sort((a, b) => a - b)).toEqual(
      [tagId(scenario, "USA"), gbr].sort((a, b) => a - b),
    );
  });

  test("player identity survives canonical save/load", () => {
    const scenario = loadM11World();
    const playerId = tagId(scenario, "ZAR");
    scenario.playerCountryId = playerId;
    const world = createEconomyWorld(scenario, { seed: 42 });
    const saved = serializeWorld(world);
    const restored = deserializeWorld(saved);
    assertValidWorld(restored);
    expect(restored.playerCountryId).toBe(playerId);
    expect(restored.scenarioId).toBe(world.scenarioId);
  });

  test("protocol 22: snapshots stay bounded for several players and a focused market (plan section 6)", () => {
    const scenario = loadM11World();
    for (const tag of ["GBR", "USA", "DEU"]) {
      const { host, events } = newHost(scenario);
      host.handleCommand({ protocolVersion: PROTOCOL_VERSION, type: "CREATE_GAME", commandId: "create", playerCountryId: tagId(scenario, tag) });
      const own = (lastEvent(events) as unknown as { snapshot: SimulationSnapshot }).snapshot;
      expect(JSON.stringify(own).length).toBeLessThan(700_000);
      // Only the player's markets carry prices, and only goods present there.
      for (const market of own.markets) {
        if (market.detail === "summary") expect(market.prices).toEqual([]);
        for (const row of market.prices) expect(row.stockQuantity > 0 || row.dailyProductionCapacity > 0).toBe(true);
      }
      // Focusing the largest other market adds its prices and stays inside the bound.
      const largest = [...own.markets].filter((market) => market.detail === "summary").sort((left, right) => right.provinceIds.length - left.provinceIds.length)[0]!;
      host.handleCommand({ protocolVersion: PROTOCOL_VERSION, type: "SET_MARKET_FOCUS", commandId: "focus", marketId: largest.id });
      const focused = (lastEvent(events) as unknown as { snapshot: SimulationSnapshot }).snapshot;
      expect(focused.markets.find((market) => market.id === largest.id)?.detail).toBe("full");
      expect(JSON.stringify(focused).length).toBeLessThan(700_000);
    }
  });

  test("snapshots stay bounded and markets never fall back to an opaque id", () => {
    const scenario = loadM11World();
    const { host, events } = newHost(scenario);
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "create",
      playerCountryId: tagId(scenario, "DEU"),
    });
    const snapshot = (lastEvent(events) as unknown as {
      snapshot: {
        markets: {
          id: number;
          label: string;
          name: string;
          description: string;
          memberCountryIds: number[];
          provinceIds: number[];
          customsCountryId: number | null;
        }[];
        countrySummaries: { id: number; provinceIds: number[]; marketIds: number[] }[];
        provinceTable: SimulationSnapshot["provinceTable"];
        professions: SimulationSnapshot["professions"];
      };
    }).snapshot;
    expect(JSON.stringify(snapshot).length).toBeLessThan(700_000);
    // P7 (D-156): protocol 24's labour fields are inside the bound: the player's labour
    // market with rows, and a province unemployment rate wherever people work.
    const full = snapshot as unknown as SimulationSnapshot;
    const labour = full.countries.find((country) => country.id === tagId(scenario, "DEU"))?.labourMarket;
    expect(labour?.territories.some((territory) => territory.rows.length > 0)).toBe(true);
    expect(labour?.minimumWage.length).toBeGreaterThan(0);
    const rates = provinceEconomyRows(full).filter((province) => province.unemploymentRate !== null);
    expect(rates.length).toBeGreaterThan(provinceEconomyRows(full).length / 2);
    for (const market of snapshot.markets) {
      expect(market.label).not.toMatch(/^Market \d+$/);
      expect(market.name).toBe(market.label);
      expect(market.description.length).toBeGreaterThan(10);
      // Every member country owns at least one province of the market.
      for (const countryId of market.memberCountryIds) {
        const country = snapshot.countrySummaries.find((entry) => entry.id === countryId);
        expect(country).toBeDefined();
        expect(country?.provinceIds.some((provinceId) => market.provinceIds.includes(provinceId))).toBe(true);
      }
      if (market.customsCountryId !== null) {
        const customs = snapshot.countrySummaries.find(
          (entry) => entry.id === market.customsCountryId,
        );
        expect(customs?.provinceIds.some((provinceId) => market.provinceIds.includes(provinceId))).toBe(true);
      }
    }
    // Every province is in exactly one market, and that market lists its country.
    for (const province of provinceEconomyRows(snapshot)) {
      expect(province.marketId).not.toBeNull();
      const market = snapshot.markets.find((entry) => entry.id === province.marketId);
      expect(market).toBeDefined();
      if (province.countryId !== null) expect(market?.memberCountryIds).toContain(province.countryId);
    }
  });
});

describe("M11 map data", () => {
  test("every catalog polity has bundled offline geometry", () => {
    expect(MAP.meta.topologyLicense).toBe("ISC");
    expect(MAP.meta.naturalEarthLicense).toBe("Public domain");
    expect(MAP.land.length).toBeGreaterThan(100);
    const tags = new Set(MAP.polities.map((polity) => polity.tag));
    for (const entry of [...CATALOG.states, ...CATALOG.territories]) {
      expect(tags.has(entry.tag)).toBe(true);
    }
    expect(MAP.polities.length).toBe(133);
    for (const polity of MAP.polities) {
      if (polity.markerOnly === true) {
        expect(polity.rings.length).toBe(0);
        continue;
      }
      expect(polity.rings.length).toBeGreaterThan(0);
      expect(polity.holes.every((index) => index >= 0 && index < polity.rings.length)).toBe(true);
      for (const flat of polity.rings) {
        expect(flat.length % 2).toBe(0);
        const points = decodeRing(flat);
        expect(points.length).toBeGreaterThanOrEqual(4);
        for (const [lon, lat] of points) {
          expect(Number.isFinite(lon)).toBe(true);
          expect(Number.isFinite(lat)).toBe(true);
          expect(lat).toBeGreaterThanOrEqual(-90.001);
          expect(lat).toBeLessThanOrEqual(90.001);
          expect(Math.abs(lon ?? 0)).toBeLessThanOrEqual(541);
        }
        for (let index = 1; index < points.length; index += 1) {
          const previous = points[index - 1];
          const current = points[index];
          if (previous === undefined || current === undefined) continue;
          // Rings are unwrapped before union; no segment may cross the seam.
          expect(Math.abs((current[0] ?? 0) - (previous[0] ?? 0))).toBeLessThanOrEqual(181);
        }
      }
    }
    for (const tag of ["RUS", "GBR", "BIN", "ZAR", "ORF", "CAP", "NAT", "NFD", "FRA", "CHN"]) {
      expect(tags.has(tag)).toBe(true);
    }
  });
});

describe("M11 slider ranges produce validated authoritative actions", () => {
  // D-155: built for this block's tests and released after them, not at collection.
  let scenario: EconomyScenarioDef;
  let world: World;
  let countryId: number;
  beforeAll(() => {
    scenario = loadM11World();
    world = createEconomyWorld(scenario, { seed: 9 });
    countryId = tagId(scenario, "USA");
  });
  afterAll(() => {
    scenario = undefined as never;
    world = undefined as never;
  });
  /** One value per good of the 1900 catalogue (the trade-policy arrays are per good). */
  const perGood = <T,>(value: T): T[] => scenario.definitions.goods.map(() => value);

  function validate(action: CountryAction): boolean {
    return validateCountryAction(world, action, scenario.definitions).valid;
  }

  function fiscal(overrides: Partial<{
    incomeTaxRate: number;
    incomeTaxAllowanceRUSDPerYear: number;
    welfareBudgetRUSDPerYear: number;
    welfareMaxWealthLevel: number;
    businessProfitTaxRate: number;
    reserveTargetRUSD: number;
  }>): CountryAction {
    return {
      kind: "set-fiscal-policy",
      countryId,
      dayIndex: 0,
      source: "player",
      incomeTaxRate: 0.05,
      incomeTaxAllowanceRUSDPerYear: 0,
      welfareBudgetRUSDPerYear: 0,
      welfareMaxWealthLevel: 99,
      businessProfitTaxRate: 0,
      reserveTargetRUSD: 0,
      ...overrides,
    };
  }

  test("fiscal slider endpoints are valid and out-of-range values are rejected", () => {
    expect(validate(fiscal({ incomeTaxRate: 0 }))).toBe(true);
    expect(validate(fiscal({ incomeTaxRate: 0.6 }))).toBe(true);
    expect(validate(fiscal({ incomeTaxRate: -0.01 }))).toBe(false);
    expect(validate(fiscal({ incomeTaxRate: 1.01 }))).toBe(false);
    expect(validate(fiscal({ businessProfitTaxRate: 0.5 }))).toBe(true);
    expect(validate(fiscal({ businessProfitTaxRate: 1.01 }))).toBe(false);
    expect(validate(fiscal({ welfareMaxWealthLevel: 0 }))).toBe(true);
    expect(validate(fiscal({ welfareMaxWealthLevel: 99 }))).toBe(true);
    expect(validate(fiscal({ welfareMaxWealthLevel: 100 }))).toBe(false);
    expect(validate(fiscal({ incomeTaxAllowanceRUSDPerYear: -1 }))).toBe(false);
    expect(validate(fiscal({ welfareBudgetRUSDPerYear: -1 }))).toBe(false);
    expect(validate(fiscal({ reserveTargetRUSD: -1 }))).toBe(false);
  });

  test("funding, training, research, subsidy, and trade slider ranges validate", () => {
    const base = { countryId, dayIndex: 0, source: "player" as const };
    expect(validate({ ...base, kind: "set-institution-funding", annualRUSD: 0 })).toBe(true);
    expect(validate({ ...base, kind: "set-institution-funding", annualRUSD: -1 })).toBe(false);
    expect(validate({ ...base, kind: "set-education-funding", annualRUSD: 1_000_000 })).toBe(true);
    expect(validate({ ...base, kind: "set-education-funding", annualRUSD: -1 })).toBe(false);
    expect(validate({ ...base, kind: "set-research-staff-share", share: 0 })).toBe(true);
    expect(validate({ ...base, kind: "set-research-staff-share", share: 1 })).toBe(true);
    expect(validate({ ...base, kind: "set-research-staff-share", share: 1.01 })).toBe(false);
    expect(validate({ ...base, kind: "set-training-budget", annualRUSD: 1_000_000 })).toBe(true);
    expect(validate({ ...base, kind: "set-training-budget", annualRUSD: -1 })).toBe(false);
    expect(validate({ ...base, kind: "set-training-stipend", annualRUSD: 0 })).toBe(true);
    expect(validate({ ...base, kind: "set-training-stipend", annualRUSD: -1 })).toBe(false);
    expect(validate({ ...base, kind: "set-training-staff-share", share: 0.5 })).toBe(true);
    expect(validate({ ...base, kind: "set-training-staff-share", share: 1.1 })).toBe(false);
    expect(validate({ ...base, kind: "set-health-staff-share", share: 0.5 })).toBe(true);
    expect(validate({ ...base, kind: "set-health-staff-share", share: -0.1 })).toBe(false);
    expect(
      validate({ ...base, kind: "set-industrial-policy", sectorSubsidyRates: [0, 0.5, 0, 0, 1, 0, 0, 0] }),
    ).toBe(true);
    expect(
      validate({ ...base, kind: "set-industrial-policy", sectorSubsidyRates: [0, 1.1, 0, 0, 0, 0, 0, 0] }),
    ).toBe(false);
    expect(
      validate({
        ...base,
        kind: "set-trade-policy",
        // P5b (D-148): one entry per good of the 57-good catalogue.
        tariffRates: perGood(0).map((rate, goodId) => (goodId === 0 ? 0.5 : rate)),
        importQuotaQuantity: perGood(null),
        exportRestricted: perGood(false),
      }),
    ).toBe(true);
    expect(
      validate({
        ...base,
        kind: "set-trade-policy",
        tariffRates: perGood(0).map((rate, goodId) => (goodId === 0 ? -0.01 : rate)),
        importQuotaQuantity: perGood(null),
        exportRestricted: perGood(false),
      }),
    ).toBe(false);
    expect(
      validate({ ...base, kind: "set-debt-policy", refinanceOnMaturity: true, maxOutstandingPrincipalRUSD: 1_000_000 }),
    ).toBe(true);
    expect(
      validate({ ...base, kind: "set-debt-policy", refinanceOnMaturity: true, maxOutstandingPrincipalRUSD: -1 }),
    ).toBe(false);
  });
});

describe("M11 worker protocol boundary", () => {
  test("the supervisor settles CREATE_GAME on NEW_GAME_RESULT", async () => {
    const { WorkerSupervisor } = await import("@century/sim-worker");
    const { host, events } = newHost();
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "create-game-supervisor",
      playerCountryId: 0,
    });
    const result = lastEvent(events);
    const received: string[] = [];
    let errored = false;
    const supervisor = new WorkerSupervisor({
      send: () => true,
      onEvent: (event) => received.push(event.type),
      onError: () => {
        errored = true;
      },
      onTimeout: () => {
        errored = true;
      },
    });
    supervisor.markReady();
    expect(
      supervisor.send({
        protocolVersion: PROTOCOL_VERSION,
        type: "CREATE_GAME",
        commandId: "create-game-supervisor",
        playerCountryId: 0,
      }),
    ).toBe(true);
    expect(supervisor.hasPendingCritical).toBe(true);
    supervisor.receive(result);
    expect(supervisor.hasPendingCritical).toBe(false);
    expect(received).toContain("NEW_GAME_RESULT");
    expect(errored).toBe(false);
    supervisor.dispose();
  });

  test("CREATE_GAME and SET_FOCUS are strict and reject invalid ids", () => {
    expect(
      parseWorkerCommand({
        protocolVersion: PROTOCOL_VERSION,
        type: "CREATE_GAME",
        commandId: "a",
        playerCountryId: 0,
      }).type,
    ).toBe("CREATE_GAME");
    expect(() =>
      parseWorkerCommand({
        protocolVersion: PROTOCOL_VERSION,
        type: "CREATE_GAME",
        commandId: "a",
        playerCountryId: -1,
      }),
    ).toThrow();
    expect(() =>
      parseWorkerCommand({
        protocolVersion: PROTOCOL_VERSION,
        type: "CREATE_GAME",
        commandId: "a",
        playerCountryId: 1.5,
      }),
    ).toThrow();
    expect(() =>
      parseWorkerCommand({
        protocolVersion: PROTOCOL_VERSION,
        type: "SET_FOCUS",
        commandId: "a",
        countryId: "USA",
      }),
    ).toThrow();
  });

  test("a protocol-13 client is rejected", () => {
    expect(() =>
      parseWorkerCommand({
        protocolVersion: 13,
        type: "PAUSE",
        commandId: "old",
      }),
    ).toThrow(/unsupported protocol/);
  });

  test("NEW_GAME_RESULT is parsed only with a valid bounded snapshot", () => {
    const { host, events } = newHost();
    host.handleCommand({
      protocolVersion: PROTOCOL_VERSION,
      type: "CREATE_GAME",
      commandId: "create",
      playerCountryId: 0,
    });
    const event = lastEvent(events) as unknown as {
      snapshot: unknown;
      accepted: boolean;
      commandId: string;
    };
    expect(
      parseWorkerEvent({
        protocolVersion: PROTOCOL_VERSION,
        type: "NEW_GAME_RESULT",
        commandId: event.commandId,
        accepted: event.accepted,
        errors: [],
        snapshot: event.snapshot,
      }).type,
    ).toBe("NEW_GAME_RESULT");
  });
});
