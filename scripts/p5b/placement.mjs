/**
 * P5b stage B (D-146 A5, plan §8, D-148): placement and calibration of the 1900 production
 * of the 58-good catalogue. Called by `build-goods-1900.mjs` with the definitions, needs and
 * goods it built and the P2b/P5 province world.
 *
 * Method:
 *  1. Demand by (market, territory, good): households (population x the quantities of the
 *     need tiers the block's wealth activates; a gated item only where the country knows
 *     its technology), plus every placed building's recipe inputs, maintenance goods and,
 *     where fertiliser can be made in the market, its optional fertiliser.
 *  2. A good's world level is its modelled demand (D-146 A5). Its territory shares are
 *     the sourced 1900 output shares where they exist (aggregate rows left out and the
 *     rest renormalised; Central America split by population); kerosene follows the crude
 *     oil shares (1900 refining sat on the oil fields). Otherwise each territory makes its
 *     own demand; demand a territory cannot make (no deposit, no land in the crop band)
 *     goes to the other territories of its market and then to every territory that can
 *     make it, by province weight. The A12 crops (coffee-tea-cocoa, tobacco, rubber) use the
 *     recorded 1900 output of `crops1900` when the coverage rule passes (A12_MIN_COVERAGE):
 *     producers named without a figure make their own demand, the rest of world demand goes
 *     to the recorded producers in proportion to their kg against the world estimate, and
 *     the unrecorded share keeps the local-and-pooled rule (D-148 additions, item 9).
 *  3. Inside a territory the output goes to at most four provinces (one per level needed) by discovered deposit
 *     stock x quality (extraction, the largest deposit worked), cropland or grazing land
 *     inside the crop band (farms) or urban population (everything else); one building per
 *     province and definition, owned by the province's capitalists, else its largest block.
 *  4. The eight P2b goods keep their producers, whose output scales with the good's new
 *     demand in the market (D-148); cotton moves from the commercial farms to cotton farms
 *     at the USDA 1901 commercial-crop shares (C-8); markets with demand and no producer get the P2b basic producer.
 *  5. Steps 1-4 are iterated (Jacobi) until the capacities settle, because recipes and
 *     maintenance link every good (machinery is bought by the mines that feed it).
 *  6. Level and technique per building follow D-135 A3 at the market's prices and the
 *     territory's wages; the workforce cap (95 %) follows P2b 11b; operating cash is 30 days
 *     of costs. Farms that can buy fertiliser on day 0 keep their technique; the others
 *     divide it by (1 - e), so the day-0 harvest is unchanged (C-9).
 *
 * Gold and silver mines are sized by the D-140 mints' purchases (D-149, plan §13.7);
 * arsenals are not placed (A2). Hydro stations (C-12) take the 1902 US water-wheel share of
 * each territory's electricity, inside its provinces' hydro capacity (HydroSHEDS
 * RiverATLAS potential x the technical share), at most four provinces, largest capacity
 * first; coal stations make the rest.
 */

const AGGREGATE_KEYS = new Set(["other", "other-europe"]);
const CENTRAL_AMERICA = ["gua-home", "hon-home", "sal-home", "nic-home", "cos-home"];
/** Building definitions not placed in the 1900 world, with the reason (report). */
export const NOT_PLACED_1900 = {
  "synthetic-rubber-plant": "gated by petrochemicals",
  "petrochemical-plant": "gated by petrochemicals",
  "nitrogen-fixation-plant": "gated by nitrogen fixation",
  "food-and-drink-works": "1900 processed food is made by the P2b food-processing building",
  arsenal: "armaments stay money-only in M10 (D-146 A2)",
};
/** The P2b basic producer of an existing good, for a market with demand and no producer (P2b 10b). */
const BASIC_PRODUCER = { "food-products": "food-processing", clothing: "workshop-peasant", textiles: "textile-mill" };
/**
 * Existing goods whose P2b producers scale with the market's new demand (D-148: plan §8.5
 * keeps the P2b need quantities of grain, meat and fish; their producers follow modelled
 * demand like every other good, A5). Wool is a joint product of the ranch.
 */
const SCALED_P2B_GOODS = new Set(["food-products", "textiles", "clothing", "grain", "livestock", "fish"]);
const FIXED_P2B_OUTPUT = new Set(["wool"]);
/** Goods placed at the shares of another good (provisional, D-148). */
const SHARE_PROXY = {
  // 1900 refining sat on the oil fields, smelting near the copper mines, and machine
  // building in the steel countries (provisional proxies, D-148).
  kerosene: "crude-oil",
  copper: "copper-ore",
  machinery: "steel",
};
/**
 * D-146 A12 crops (D-148 additions, item 9): the good each transcribed crop of
 * `sources_1900.json` `crops1900` belongs to. Coffee, tea and cocoa are one good and are
 * combined by kilogram.
 */
const A12_CROP_GOOD = { coffee: "coffee-tea-cocoa", tea: "coffee-tea-cocoa", cocoa: "coffee-tea-cocoa", tobacco: "tobacco", rubber: "rubber" };
/**
 * Coverage rule (D-148 additions, item 9; provisional): an A12 good uses its sourced
 * territory shares only when the recorded producers that can host its producer in the 1900
 * world hold at least this share of the world estimate (dimensionless, kg / kg). Below it the
 * shares would move more than a quarter of world output to the wrong producers, so the good
 * keeps the local-and-pooled rule and the shortfall is reported.
 */
const A12_MIN_COVERAGE = 0.75;
/** Most provinces one territory spreads a new producer over (D-148, provisional). */
const MAX_PROVINCES_PER_TERRITORY = 4;
/**
 * P7 (D-154 item 5f, docs/P7_PROVINCE_PLACEMENT_PROPOSAL.md, designer 2026-11-10): the
 * professions whose people worked the 1900 farms, mines and forests. A producer tied to land,
 * a deposit or a crop band is spread over every province of its territory that can host it, by
 * sourced 1900 shares where a source gives them, otherwise by these provinces' eligible workers
 * (working age x participation). The designer's principle: the availability or future
 * availability of a resource has nothing to do with the initial buildings, so deposit stock,
 * quality, hectares and potential decide only whether a province can host the producer.
 */
const SPREAD_WORKER_PROFESSIONS = ["laborers", "peasants", "farmers"];
/** Logging camps follow the population (1900 timber was cut close to where it was used). */
const POPULATION_WEIGHTED_RESOURCES = new Set(["timber"]);
/** Smallest share of a spread producer, in levels, that keeps its own province (provisional). */
const MIN_SPREAD_LEVELS = 1;
/** Smallest territory target of a tradeable good, in levels (D-148, provisional). */
const MIN_LEVELS = 1;
/**
 * Smallest own-demand target, in levels, that a producer the sources name without a figure
 * keeps under the minimum-size rule (P7, D-154 item 5d; provisional): half a level, the size
 * that rounds to one level (a placed level is at least 1 and otherwise rounded).
 */
const SELF_SUPPLY_MIN_LEVELS = 0.5;
/**
 * P7 close (D-166; P7 plan §8.1, option Q16a): the bast-fibre mill is placed at the sourced 1900
 * bast spinning of each territory (`sources.bastFibre1900.spinning`, kg of fibre a year), not
 * by demand. Its cloth is part of the market's textiles, so the P2b textile mills of the market
 * make the rest. A mill never makes more than its market's textile demand (the placement meets
 * each market's demand; trade between markets comes later): a cut is reported.
 */
const BAST_MILL = "bast-fibre-mill";
const ITERATIONS = 60;
const CONVERGENCE = 1e-10;

/**
 * Recorded 1900 output of the A12 goods (kg per year) by territory, with the world estimates
 * and the self-supplied producers of `crops1900` (D-148 additions, item 9). Per crop and
 * territory a production row wins over export or receipt rows; a crop's world figure is its
 * world estimate, or the recorded sum where none exists (tea), and never less than the
 * recorded sum. `batch1` keeps the first transcription set for the before-and-after report.
 */
export function a12Records(crops) {
  const byGood = new Map();
  const cropRows = new Map();
  for (const entry of crops?.entries ?? []) {
    const goodKey = A12_CROP_GOOD[entry.crop];
    if (goodKey === undefined) throw new Error(`crops1900: unknown crop ${entry.crop}`);
    if (!(Number.isFinite(entry.kg) && entry.kg > 0)) throw new Error(`crops1900: ${entry.crop} ${entry.territory} needs a positive kg`);
    const key = `${entry.crop}|${entry.territory}`;
    const list = cropRows.get(key) ?? [];
    list.push(entry);
    cropRows.set(key, list);
  }
  const chosen = (rows, maxBatch) => {
    const inBatch = rows.filter((row) => row.batch <= maxBatch);
    const production = inBatch.filter((row) => row.kind === "production");
    return (production.length > 0 ? production : inBatch).reduce((acc, row) => acc + row.kg, 0);
  };
  for (const [key, rows] of [...cropRows].sort((left, right) => left[0].localeCompare(right[0]))) {
    const [crop, territory] = key.split("|");
    const goodKey = A12_CROP_GOOD[crop];
    if (!byGood.has(goodKey)) byGood.set(goodKey, { goodKey, recorded: new Map(), crops: {}, selfSupplied: new Set() });
    const good = byGood.get(goodKey);
    good.crops[crop] ??= { recordedKg: 0, recordedBatch1Kg: 0, worldKg: 0, territories: 0 };
    const kg = chosen(rows, Infinity);
    good.recorded.set(territory, (good.recorded.get(territory) ?? 0) + kg);
    good.crops[crop].recordedKg += kg;
    good.crops[crop].recordedBatch1Kg += chosen(rows, 1);
    good.crops[crop].territories += 1;
  }
  // A row with `transferFrom` names output already counted in another territory's row of
  // the same crop (Bolivian rubber in Para's receipts): it moves, it does not add.
  for (const entry of crops?.entries ?? []) {
    if (entry.transferFrom === undefined) continue;
    const good = byGood.get(A12_CROP_GOOD[entry.crop]);
    const left = (good.recorded.get(entry.transferFrom) ?? 0) - entry.kg;
    if (!(left > 0)) throw new Error(`crops1900: ${entry.crop} ${entry.territory} moves more than ${entry.transferFrom} records`);
    good.recorded.set(entry.transferFrom, left);
    good.crops[entry.crop].recordedKg -= entry.kg;
    if (entry.batch <= 1) good.crops[entry.crop].recordedBatch1Kg -= entry.kg;
  }
  for (const good of byGood.values()) {
    for (const [crop, entry] of Object.entries(good.crops)) {
      const estimate = crops.worldEstimates?.[crop]?.kg;
      if (estimate !== null && estimate !== undefined && !(Number.isFinite(estimate) && estimate > 0)) throw new Error(`crops1900: world estimate of ${crop} must be positive`);
      entry.worldEstimateKg = estimate ?? null;
      entry.worldKg = Math.max(estimate ?? 0, entry.recordedKg);
    }
    good.worldKg = Object.values(good.crops).reduce((acc, entry) => acc + entry.worldKg, 0);
    for (const crop of Object.keys(good.crops)) for (const territory of crops.selfSupplied?.[crop]?.territories ?? []) good.selfSupplied.add(territory);
  }
  return byGood;
}

export function placeCatalogue(ctx) {
  const {
    goods, definitions, oldDefinitions, needs, oldNeeds, professions, provinces, pops, oldPops, countries, oldCountries,
    markets, buildings, deposits, sources, technology, rows, workingAgeShare, fertiliser, round, territoryCoverage,
    extraDemand = new Map(),
    provinceShares = new Map(),
    hydro,
    householdQuantities = null,
    ranchWool = undefined,
    cottonSpinning = [],
    routes = [],
  } = ctx;
  const goodById = new Map(goods.map((good) => [good.id, good]));
  const goodByKey = new Map(goods.map((good) => [good.key, good]));
  const gid = (key) => {
    const good = goodByKey.get(key);
    if (good === undefined) throw new Error(`unknown good ${key}`);
    return good.id;
  };
  const defByKey = new Map(definitions.map((definition) => [definition.key, definition]));
  const oldDefByKey = new Map(oldDefinitions.map((definition) => [definition.key, definition]));
  const professionById = new Map(professions.map((profession) => [profession.id, profession]));
  const professionByKey = new Map(professions.map((profession) => [profession.key, profession]));
  const provinceById = new Map(provinces.map((province) => [province.id, province]));
  const marketOfProvince = new Map();
  for (const market of markets) for (const id of market.provinceIds) marketOfProvince.set(id, market);
  const countryOf = new Map();
  for (const country of countries) for (const id of country.provinceIds) countryOf.set(id, country);
  const oldCountryOf = new Map();
  for (const country of oldCountries) for (const id of country.provinceIds) oldCountryOf.set(id, country);
  const territoryOf = (provinceId) => provinceById.get(provinceId).territoryKey;
  const techByKey = new Map(technology.technologies.map((entry) => [entry.key, entry]));
  const techKeyById = new Map(technology.technologies.map((entry) => [entry.id, entry.key]));
  const knows = (country, key) => key === null || key === undefined || (country?.technology?.researchedTechnologyKeys ?? []).includes(key);
  const techFactor = (country, sector) => {
    let bonus = 0;
    for (const key of country?.technology?.researchedTechnologyKeys ?? []) {
      for (const effect of techByKey.get(key)?.effects ?? []) if (effect.kind === "sector-productivity" && effect.sector === sector) bonus += effect.bonus;
    }
    return 1 + Math.min(Math.max(bonus, 0), 2);
  };
  const price = (market, goodId) => goodById.get(goodId).basePrice1900RUSD * market.initialPriceMultiplier;
  const prodMod = (definition) => {
    const total = definition.jobs.reduce((acc, job) => acc + job.workersPerThroughputUnit, 0);
    return definition.jobs.reduce((acc, job) => acc + job.workersPerThroughputUnit * professionById.get(job.professionId).laborProductivityModifier, 0) / total;
  };
  const laborShare = (definition) => (definition.sector === "agriculture" ? rows.laborShareAgriculture : rows.laborShareManufacturing);
  const wageBillLevelDay = (definition, province) =>
    definition.jobs.reduce((acc, job) => acc + job.workersPerThroughputUnit * definition.referenceThroughputPerDayAtLevelOne * province.wageRUSDPerYearByProfession[professionById.get(job.professionId).key], 0) / 365;
  const maintenanceValueLevelDay = (definition, market) =>
    (definition.maintenanceInputs ?? []).reduce((acc, item) => acc + item.quantityPerLevelPerDay * price(market, item.goodId), 0);
  const targetLevelDay = (definition, province, market) =>
    wageBillLevelDay(definition, province) / laborShare(definition) + definition.dailyUpkeepRUSDAtLevelOne + maintenanceValueLevelDay(definition, market);
  const vaPerCapacityTU = (definition, market, tf) =>
    definition.outputs.reduce((acc, output) => acc + output.quantityPerThroughputUnit * tf * price(market, output.goodId), 0) -
    definition.inputs.reduce((acc, input) => acc + input.quantityPerThroughputUnit * price(market, input.goodId), 0);

  // Province facts.
  const popsByProvince = new Map();
  for (const pop of pops) {
    const list = popsByProvince.get(pop.provinceId) ?? [];
    list.push(pop);
    popsByProvince.set(pop.provinceId, list);
  }
  const ownerOf = (provinceId) => {
    const list = popsByProvince.get(provinceId) ?? [];
    if (list.some((pop) => pop.professionKey === "capitalists" && pop.population > 0)) return "capitalists";
    const largest = [...list].filter((pop) => pop.population > 0).sort((left, right) => right.population - left.population || left.professionKey.localeCompare(right.professionKey))[0];
    return largest?.professionKey ?? null;
  };
  // P7 (D-154 item 5f): eligible workers and population of each province, the weights of the
  // spread producers.
  const spreadWorkers = new Map();
  const provincePopulation = new Map();
  for (const pop of pops) {
    provincePopulation.set(pop.provinceId, (provincePopulation.get(pop.provinceId) ?? 0) + pop.population);
    if (!SPREAD_WORKER_PROFESSIONS.includes(pop.professionKey)) continue;
    const participation = professionByKey.get(pop.professionKey)?.participationRate;
    if (!(participation > 0)) throw new Error(`placement: profession ${pop.professionKey} has no participation rate`);
    spreadWorkers.set(pop.provinceId, (spreadWorkers.get(pop.provinceId) ?? 0) + pop.population * workingAgeShare * participation);
  }
  /** A producer tied to land, a deposit or a crop band (spread over its territory, item 5f). */
  const isSpread = (definition) => definition.extracts !== undefined || definition.landUse !== undefined || definition.maxAbsLatitudeDeg !== undefined;
  const urbanPopulation = new Map();
  const territoryPopulation = new Map();
  for (const pop of pops) {
    const province = provinceById.get(pop.provinceId);
    urbanPopulation.set(pop.provinceId, (urbanPopulation.get(pop.provinceId) ?? 0) + pop.population * (province?.urbanShare ?? 0));
    territoryPopulation.set(province.territoryKey, (territoryPopulation.get(province.territoryKey) ?? 0) + pop.population);
  }
  const territoryProvinces = new Map();
  for (const province of [...provinces].sort((left, right) => left.id - right.id)) {
    const list = territoryProvinces.get(province.territoryKey) ?? [];
    list.push(province);
    territoryProvinces.set(province.territoryKey, list);
  }
  const territories = [...territoryProvinces.keys()].sort();
  const depositsByProvince = new Map();
  for (const deposit of deposits) {
    if (!deposit.discovered) continue;
    const list = depositsByProvince.get(deposit.provinceId) ?? [];
    list.push(deposit);
    depositsByProvince.set(deposit.provinceId, list);
  }
  const bestDeposit = (provinceId, resource) =>
    (depositsByProvince.get(provinceId) ?? [])
      .filter((deposit) => deposit.resource === resource)
      .sort((left, right) => right.initialStock - left.initialStock || left.id - right.id)[0];
  const inBand = (definition, province) =>
    definition.maxAbsLatitudeDeg === undefined || province.absLatitudeDeg === undefined || province.absLatitudeDeg <= definition.maxAbsLatitudeDeg;

  /** Candidate provinces of a definition in a territory, heaviest first. */
  const weightCache = new Map();
  const provinceWeights = (territory, definition) => {
    const cacheKey = `${territory}|${definition.key}`;
    if (weightCache.has(cacheKey)) return weightCache.get(cacheKey);
    const weights = [];
    for (const province of territoryProvinces.get(territory) ?? []) {
      if (marketOfProvince.get(province.id) === undefined || ownerOf(province.id) === null) continue;
      if (!inBand(definition, province)) continue;
      let weight;
      let deposit;
      // P7 (item 5f): the deposit, land use and crop band decide whether the province can host
      // the producer; its people decide how much (never the stock, hectares or quality).
      if (definition.extracts !== undefined) {
        deposit = bestDeposit(province.id, definition.extracts);
        if (deposit === undefined) continue;
      } else if (definition.landUse !== undefined) {
        const hectares = definition.landUse === "cropland" ? province.arableLandHa : province.pastureHa;
        if (!(hectares > 0)) continue;
      }
      if (isSpread(definition)) {
        weight = POPULATION_WEIGHTED_RESOURCES.has(definition.extracts) ? (provincePopulation.get(province.id) ?? 0) : (spreadWorkers.get(province.id) ?? 0);
      } else {
        weight = (urbanPopulation.get(province.id) ?? 0) + 1;
      }
      if (weight > 0) weights.push({ province, weight, deposit });
    }
    weights.sort((left, right) => right.weight - left.weight || left.province.id - right.province.id);
    const chosen = isSpread(definition) ? weights : weights.slice(0, MAX_PROVINCES_PER_TERRITORY);
    weightCache.set(cacheKey, chosen);
    return chosen;
  };
  /**
   * P7 (item 5f): the share of each host province of a spread producer in its territory. A
   * sourced unit (state, province, residency) splits its value over its host provinces by
   * their workers; a unit with no host province is reported and its value goes to all host
   * provinces by workers. A source that covers only part of the territory (`partialCoverage`,
   * e.g. British India without the native states) gives each host province it does not name
   * the named host provinces' value per worker. Without a source, the workers alone.
   */
  const spreadReport = {};
  const spreadShares = (territory, definition, hosts) => {
    const out = new Map(hosts.map((entry) => [entry, 0]));
    const totalWeight = hosts.reduce((acc, entry) => acc + entry.weight, 0);
    const spec = provinceShares.get(`${definition.key}|${territory}`);
    if (spec === undefined) {
      for (const entry of hosts) out.set(entry, entry.weight / totalWeight);
      return out;
    }
    let total = spec.units.reduce((acc, unit) => acc + unit.value, 0);
    const extrapolated = [];
    if (spec.partialCoverage !== null) {
      const named = hosts.filter((entry) => spec.namedProvinceIds.has(entry.province.id));
      const namedWeight = named.reduce((acc, entry) => acc + entry.weight, 0);
      if (namedWeight > 0) {
        for (const entry of hosts) {
          if (spec.namedProvinceIds.has(entry.province.id)) continue;
          // `extrapolate` (when given) limits the extrapolation to the provinces the source
          // is known to omit; other unnamed provinces get none.
          if (spec.extrapolateIds !== undefined && !spec.extrapolateIds.has(entry.province.id)) continue;
          const value = (total * entry.weight) / namedWeight;
          extrapolated.push({ entry, value });
        }
        total += extrapolated.reduce((acc, item) => acc + item.value, 0);
        for (const item of extrapolated) out.set(item.entry, item.value / total);
      }
    }
    const orphans = [];
    for (const unit of spec.units) {
      const members = hosts.filter((entry) => unit.provinceIds.includes(entry.province.id));
      const weight = members.reduce((acc, entry) => acc + entry.weight, 0);
      if (members.length === 0 || !(weight > 0)) {
        orphans.push({ unit: unit.name, share: unit.value / total });
        continue;
      }
      for (const entry of members) out.set(entry, out.get(entry) + ((unit.value / total) * entry.weight) / weight);
    }
    const orphanShare = orphans.reduce((acc, orphan) => acc + orphan.share, 0);
    if (orphanShare > 0) for (const entry of hosts) out.set(entry, out.get(entry) + (orphanShare * entry.weight) / totalWeight);
    spreadReport[`${definition.key}|${territory}`] = { basis: spec.basis, orphans, extrapolated: extrapolated.map((item) => ({ provinceId: item.entry.province.id, share: item.value / total })) };
    return out;
  };
  /**
   * New producer definitions of a good, in catalogue order (the P2b definitions keep their
   * own buildings, step 3a; cotton has its own farm, C-8).
   */
  const firstNewDefinitionId = Math.min(...definitions.filter((definition) => !oldDefByKey.has(definition.key)).map((definition) => definition.id));
  const producersOf = (goodId) =>
    definitions.filter((definition) => definition.jobs.length > 0 && definition.outputs[0]?.goodId === goodId && NOT_PLACED_1900[definition.key] === undefined && definition.id >= firstNewDefinitionId && definition.key !== BAST_MILL);
  const hydroDefinition = definitions.find((definition) => definition.usesHydroPotential === true);
  const definitionFor = (territory, goodId) => {
    const province = territoryProvinces.get(territory)?.[0];
    const country = province === undefined ? undefined : countryOf.get(province.id);
    for (const definition of producersOf(goodId)) {
      const gate = definition.requiredTechnologyId === null ? null : techKeyById.get(definition.requiredTechnologyId);
      if (!knows(country, gate)) continue;
      if (provinceWeights(territory, definition).length > 0) return definition;
    }
    return undefined;
  };
  const fertiliserKnownInMarket = new Map(markets.map((market) => [market.key, market.provinceIds.some((id) => knows(countryOf.get(id), fertiliser.gateKey))]));
  /**
   * Optional demand that is modelled (and stocked on day 0): fertiliser only where a
   * country of the market knows how to make it; minor materials everywhere.
   */
  const optionalCounted = (market, goodId) => goodId !== gid("fertiliser") || fertiliserKnownInMarket.get(market.key);

  // 1. Household demand (new and P2b needs), by market|territory and good.
  const demandKey = (market, territory) => `${market.key}|${territory}`;
  const householdDemand = (tiers, blocks = pops) => {
    const demand = new Map();
    for (const pop of blocks) {
      const market = marketOfProvince.get(pop.provinceId);
      if (market === undefined || !(pop.population > 0)) continue;
      const country = countryOf.get(pop.provinceId);
      const key = demandKey(market, territoryOf(pop.provinceId));
      const row = demand.get(key) ?? new Map();
      demand.set(key, row);
      for (const tier of tiers) {
        if (pop.wealthLevel < tier.activationWealthMin) continue;
        for (const item of tier.items) {
          if (item.requiredTechnologyKey !== undefined && !knows(country, item.requiredTechnologyKey)) continue;
          const id = gid(item.goodKey);
          row.set(id, (row.get(id) ?? 0) + pop.population * item.quantityPerCapitaPerDay);
        }
      }
    }
    return demand;
  };
  // Households, plus D-149 mint purchases (one year of each mint's cash, in its home
  // market): the modelled demand of the gold and silver mines (plan §13.7).
  // P6 (D-153): the demand system's 1900 quantities replace the tiers when given.
  const newHouseholds =
    householdQuantities === null
      ? householdDemand(needs)
      : (() => {
          const demand = new Map();
          for (const pop of pops) {
            const market = marketOfProvince.get(pop.provinceId);
            if (market === undefined || !(pop.population > 0)) continue;
            const key = demandKey(market, territoryOf(pop.provinceId));
            const row = demand.get(key) ?? new Map();
            demand.set(key, row);
            for (const [id, quantity] of householdQuantities(pop)) row.set(id, (row.get(id) ?? 0) + quantity);
          }
          return demand;
        })();
  for (const [key, goodsDemand] of extraDemand) {
    const row = newHouseholds.get(key) ?? new Map();
    newHouseholds.set(key, row);
    for (const [goodId, quantity] of goodsDemand) row.set(goodId, (row.get(goodId) ?? 0) + quantity);
  }
  // The P2b producers were sized by the P2b blocks on the old tiers, so their scaling base
  // (new demand ÷ old demand, step 3a) is the old tiers over those blocks, not over the
  // current blocks (P7, D-154 item 5e: the P7 blocks' wealth mix lowered the base and
  // over-placed livestock, food, fish and clothing by 6-18 %).
  if (!Array.isArray(oldPops) || oldPops.length === 0) throw new Error("placement: oldPops (the P2b blocks) are required");
  const oldHouseholds = householdDemand(oldNeeds, oldPops);

  // 2. The P2b producers: their 1900 output by good (old definitions, old countries).
  const oldProducers = [];
  const warehouses = [];
  for (const row of buildings) {
    const oldDefinition = oldDefByKey.get(row.definitionKey);
    const definition = defByKey.get(row.definitionKey);
    if (oldDefinition === undefined || definition === undefined) throw new Error(`unknown definition ${row.definitionKey}`);
    if (definition.jobs.length === 0) {
      warehouses.push(row);
      continue;
    }
    const province = provinceById.get(row.provinceId);
    const tfOld = techFactor(oldCountryOf.get(row.provinceId), oldDefinition.sector);
    const capacityOld = row.level * oldDefinition.referenceThroughputPerDayAtLevelOne * prodMod(oldDefinition) * (row.technique ?? 1);
    const outputs = new Map(oldDefinition.outputs.map((output) => [output.goodId, capacityOld * output.quantityPerThroughputUnit * tfOld]));
    oldProducers.push({ row, province, oldDefinition, definition, capacityOld, outputs, mainGood: definition.outputs[0].goodId });
  }
  const oldIntermediate = new Map();
  for (const producer of oldProducers) {
    const market = marketOfProvince.get(producer.row.provinceId);
    const key = demandKey(market, producer.province.territoryKey);
    const row = oldIntermediate.get(key) ?? new Map();
    oldIntermediate.set(key, row);
    for (const input of producer.oldDefinition.inputs) row.set(input.goodId, (row.get(input.goodId) ?? 0) + producer.capacityOld * input.quantityPerThroughputUnit);
  }
  const marketTotals = (...maps) => {
    const totals = new Map();
    for (const map of maps) {
      for (const [key, row] of map) {
        const marketKey = key.slice(0, key.indexOf("|"));
        const total = totals.get(marketKey) ?? new Map();
        totals.set(marketKey, total);
        for (const [goodId, quantity] of row) total.set(goodId, (total.get(goodId) ?? 0) + quantity);
      }
    }
    return totals;
  };
  const oldMarketDemand = marketTotals(oldHouseholds, oldIntermediate);

  // P7 close (D-166): the 1900 bast spinning by territory, kg of fibre a year.
  const bastSpinning = new Map();
  for (const row of sources.bastFibre1900?.spinning ?? []) bastSpinning.set(row.territory, (bastSpinning.get(row.territory) ?? 0) + row.kgPerYear);
  const bastDefinition = defByKey.get(BAST_MILL);
  if (bastSpinning.size > 0 && bastDefinition === undefined) throw new Error("bast spinning is sourced but no bast-fibre mill is defined");
  /**
   * S1 F7a (plan §15, Q10 b, Q74 a): the P2b cotton mills' 1900 share of a market's textiles,
   * where the sources give the cotton its territories spun: `s = C ÷ (C + B)`, C the cotton
   * spun (raw cotton entered for home consumption + the home crop, kg a year) and B the same
   * territories' bast spinning (kg of fibre a year). Dimensionless, 0 to 1; computed once.
   * The market's bast mills then make at most `(1 − s)` of its textile demand, and its cotton
   * mills the rest. Markets without a row keep the D-166 rule (cotton mills make the demand
   * the bast cloth leaves).
   */
  const cottonShareByMarket = new Map();
  for (const row of [...cottonSpinning].sort((left, right) => left.territory.localeCompare(right.territory))) {
    const first = provinces.find((province) => province.territoryKey === row.territory);
    if (first === undefined) throw new Error(`cotton spinning: territory ${row.territory} not in the 1900 world`);
    const cotton = row.importedKgPerYear + row.homeCropKgPerYear;
    if (!(cotton > 0) || !Number.isFinite(cotton)) throw new Error(`cotton spinning ${row.territory}: invalid quantity`);
    const market = marketOfProvince.get(first.id);
    const entry = cottonShareByMarket.get(market.key) ?? { territories: [], cottonKgPerYear: 0, bastKgPerYear: 0 };
    entry.territories.push(row.territory);
    entry.cottonKgPerYear += cotton;
    entry.bastKgPerYear += bastSpinning.get(row.territory) ?? 0;
    entry.s = entry.cottonKgPerYear / (entry.cottonKgPerYear + entry.bastKgPerYear);
    cottonShareByMarket.set(market.key, entry);
  }

  // 3. Iterate placement to a fixed point.
  /** entries: key -> { province, definition, market, capacityTU, deposit, origin } */
  let entries = new Map();
  const report = { goods: {}, iterations: 0 };
  const a12 = a12Records(sources.crops1900);
  const entryKey = (provinceId, definitionKey, suffix = "") => `${provinceId}|${definitionKey}${suffix}`;
  const levelContinuous = (entry) => {
    const tf = techFactor(countryOf.get(entry.province.id), entry.definition.sector);
    const va = vaPerCapacityTU(entry.definition, entry.market, tf);
    return va > 0 ? (entry.capacityTU * va) / targetLevelDay(entry.definition, entry.province, entry.market) : 0;
  };
  const producerDemand = (current) => {
    const demand = new Map();
    for (const entry of current.values()) {
      const key = demandKey(entry.market, entry.province.territoryKey);
      const row = demand.get(key) ?? new Map();
      demand.set(key, row);
      for (const input of entry.definition.inputs) row.set(input.goodId, (row.get(input.goodId) ?? 0) + entry.capacityTU * input.quantityPerThroughputUnit);
      const level = levelContinuous(entry);
      for (const item of entry.definition.maintenanceInputs ?? []) row.set(item.goodId, (row.get(item.goodId) ?? 0) + level * item.quantityPerLevelPerDay);
      for (const item of entry.definition.optionalInputs ?? []) {
        if (!optionalCounted(entry.market, item.goodId)) continue;
        row.set(item.goodId, (row.get(item.goodId) ?? 0) + entry.capacityTU * item.quantityPerThroughputUnit);
      }
    }
    // Warehouses buy maintenance too (their levels are kept from P2b).
    for (const row of warehouses) {
      const definition = defByKey.get(row.definitionKey);
      const market = marketOfProvince.get(row.provinceId);
      const key = demandKey(market, territoryOf(row.provinceId));
      const demandRow = demand.get(key) ?? new Map();
      demand.set(key, demandRow);
      for (const item of definition.maintenanceInputs ?? []) demandRow.set(item.goodId, (demandRow.get(item.goodId) ?? 0) + row.level * item.quantityPerLevelPerDay);
    }
    return demand;
  };
  const sumRows = (left, right) => {
    const out = new Map();
    for (const map of [left, right]) {
      for (const [key, row] of map) {
        const target = out.get(key) ?? new Map();
        out.set(key, target);
        for (const [goodId, quantity] of row) target.set(goodId, (target.get(goodId) ?? 0) + quantity);
      }
    }
    return out;
  };
  for (let iteration = 0; iteration < ITERATIONS; iteration += 1) {
    const demand = sumRows(newHouseholds, producerDemand(entries));
    const marketDemand = marketTotals(demand);
    const next = new Map();
    const goodReport = {};
    const addEntry = (province, definition, outputQuantity, deposit, origin, suffix = "") => {
      if (!(outputQuantity > 0)) return;
      const market = marketOfProvince.get(province.id);
      const tf = techFactor(countryOf.get(province.id), definition.sector);
      const capacity = outputQuantity / (definition.outputs[0].quantityPerThroughputUnit * tf);
      const key = entryKey(province.id, definition.key, suffix);
      const existing = next.get(key);
      if (existing !== undefined) existing.capacityTU += capacity;
      else next.set(key, { key, province, definition, market, capacityTU: capacity, deposit, origin });
    };
    /** Levels a territory needs for `quantity` of its producer's main output (estimate at its heaviest province). */
    const levelsFor = (territory, definition, quantity) => {
      const { province } = provinceWeights(territory, definition)[0];
      const market = marketOfProvince.get(province.id);
      const tf = techFactor(countryOf.get(province.id), definition.sector);
      const va = vaPerCapacityTU(definition, market, tf);
      if (!(va > 0)) return Number.POSITIVE_INFINITY;
      return ((quantity / (definition.outputs[0].quantityPerThroughputUnit * tf)) * va) / targetLevelDay(definition, province, market);
    };
    /**
     * A territory's other producers get one province per level they need, at most four,
     * heaviest first. A spread producer (item 5f) goes to every host province by its sourced
     * 1900 shares or, without a source, by its workers; a province below MIN_SPREAD_LEVELS is
     * dropped (smallest first) and the rest renormalised, keeping at least one.
     */
    const placeInTerritory = (territory, definition, quantity) => {
      if (!isSpread(definition)) {
        const count = Math.min(MAX_PROVINCES_PER_TERRITORY, Math.max(1, Math.floor(levelsFor(territory, definition, quantity))));
        const weights = provinceWeights(territory, definition).slice(0, count);
        const sum = weights.reduce((acc, entry) => acc + entry.weight, 0);
        for (const entry of weights) addEntry(entry.province, definition, (quantity * entry.weight) / sum, entry.deposit, "p5b");
        return;
      }
      const hosts = provinceWeights(territory, definition);
      const shares = spreadShares(territory, definition, hosts);
      const levels = levelsFor(territory, definition, quantity);
      let kept = [...shares].filter(([, share]) => share > 0);
      while (kept.length > 1) {
        const sum = kept.reduce((acc, [, share]) => acc + share, 0);
        const smallest = kept.reduce((low, entry) => (entry[1] < low[1] || (entry[1] === low[1] && entry[0].province.id > low[0].province.id) ? entry : low));
        if ((levels * smallest[1]) / sum >= MIN_SPREAD_LEVELS) break;
        kept = kept.filter((entry) => entry !== smallest);
      }
      const sum = kept.reduce((acc, [, share]) => acc + share, 0);
      for (const [entry, share] of kept) addEntry(entry.province, definition, (quantity * share) / sum, entry.deposit, "p5b");
    };
    /**
     * C-12: up to `wanted` of a territory's electricity from hydro stations, at most four
     * provinces with the largest daily hydro capacity (potential x technical share / days),
     * each given at most its capacity, split by capacity. Returns what was placed.
     */
    const placeHydro = (territory, wanted) => {
      if (!(wanted > 0) || hydroDefinition === undefined) return 0;
      const first = territoryProvinces.get(territory)?.[0];
      const gate = techKeyById.get(hydroDefinition.requiredTechnologyId);
      if (first === undefined || !knows(countryOf.get(first.id), gate)) return 0;
      // P7 (item 5f): the four sites with the most workers, each bounded by its own capacity
      // (a physical limit, not a weight); what a full site cannot take goes to the others.
      const sites = (territoryProvinces.get(territory) ?? [])
        .filter((province) => marketOfProvince.get(province.id) !== undefined && ownerOf(province.id) !== null && province.hydroPotentialMWhPerYear > 0)
        .map((province) => ({ province, capacity: (province.hydroPotentialMWhPerYear * hydro.technicalShare) / hydro.daysPerYear, workers: spreadWorkers.get(province.id) ?? 0 }))
        .filter((site) => site.workers > 0)
        .sort((left, right) => right.workers - left.workers || left.province.id - right.province.id)
        .slice(0, MAX_PROVINCES_PER_TERRITORY);
      if (sites.length === 0) return 0;
      const given = new Map(sites.map((site) => [site, 0]));
      let open = [...sites];
      let rest = wanted;
      while (rest > 0 && open.length > 0) {
        const workers = open.reduce((acc, site) => acc + site.workers, 0);
        let spilled = 0;
        for (const site of open) {
          const add = (rest * site.workers) / workers;
          const room = site.capacity - given.get(site);
          given.set(site, given.get(site) + Math.min(add, room));
          spilled += Math.max(0, add - room);
        }
        open = open.filter((site) => given.get(site) < site.capacity);
        if (!(spilled > 0)) break;
        rest = spilled;
      }
      let placed = 0;
      for (const site of sites) {
        const quantity = given.get(site);
        if (!(quantity > 0)) continue;
        addEntry(site.province, hydroDefinition, quantity, undefined, "p5b");
        placed += quantity;
      }
      return placed;
    };
    /**
     * Minimum size (D-148): a tradeable good's territory target below MIN_LEVELS levels
     * goes to the targets of at least that size in the same market, else to those
     * worldwide, in proportion to their quantity; with none, to the largest target.
     */
    const consolidate = (good, targets, entryReport) => {
      if (good.storable === false || good.tradeable === false) return targets;
      const list = [...targets].sort((left, right) => left[0].localeCompare(right[0])).map(([territory, quantity]) => ({ territory, quantity, levels: levelsFor(territory, definitionFor(territory, good.id), quantity) }));
      // A producer the sources name without a figure (A12 self-supply) keeps its own demand when
      // it rounds to at least one level (P7, D-154 item 5d); it receives no other territory's.
      const named = new Set(entryReport.a12?.usesSourcedShares === true ? (entryReport.a12.selfSuppliedTerritories ?? []) : []);
      const keeps = (entry) => named.has(entry.territory) && entry.levels < MIN_LEVELS && entry.levels >= SELF_SUPPLY_MIN_LEVELS;
      const kept = list.filter(keeps);
      const big = list.filter((entry) => !keeps(entry) && entry.levels >= MIN_LEVELS);
      const small = list.filter((entry) => !keeps(entry) && entry.levels < MIN_LEVELS);
      if (kept.length > 0) entryReport.keptSelfSupplied = kept.map((entry) => entry.territory);
      if (small.length === 0) return targets;
      const out = new Map([...kept, ...big].map((entry) => [entry.territory, entry.quantity]));
      if (big.length === 0) {
        const largest = [...small, ...kept].sort((left, right) => right.levels - left.levels || left.territory.localeCompare(right.territory))[0];
        out.set(largest.territory, (out.get(largest.territory) ?? 0) + small.reduce((acc, entry) => acc + entry.quantity, 0));
      } else {
        const marketOfTerritory = (territory) => marketOfProvince.get(territoryProvinces.get(territory)[0].id).key;
        for (const entry of small) {
          const sameMarket = big.filter((candidate) => marketOfTerritory(candidate.territory) === marketOfTerritory(entry.territory));
          const receivers = sameMarket.length > 0 ? sameMarket : big;
          const sum = receivers.reduce((acc, candidate) => acc + candidate.quantity, 0);
          for (const candidate of receivers) out.set(candidate.territory, out.get(candidate.territory) + (entry.quantity * candidate.quantity) / sum);
        }
      }
      entryReport.consolidatedTerritories = small.length;
      return out;
    };

    // 3. P7 close (D-166): the bast-fibre mills at the sourced 1900 spinning (fibre ÷ the mill's
    // fibre per kg of cloth ÷ 365 = cloth a day), at most the market's textile demand.
    const bastClothByMarket = new Map();
    const bastReport = {};
    if (bastDefinition !== undefined) {
      const textilesId = gid("textiles");
      const fibrePerCloth = bastDefinition.inputs.find((input) => input.goodId === gid("bast-fibre")).quantityPerThroughputUnit / bastDefinition.outputs[0].quantityPerThroughputUnit;
      for (const [territory, kgPerYear] of [...bastSpinning].sort((left, right) => left[0].localeCompare(right[0]))) {
        const first = territoryProvinces.get(territory)?.[0];
        if (first === undefined) {
          bastReport[territory] = { sourcedFibreKgPerYear: kgPerYear, placedClothPerDay: 0, reason: "territory not in the 1900 world" };
          continue;
        }
        const market = marketOfProvince.get(first.id);
        const cloth = kgPerYear / fibrePerCloth / 365;
        const wanted = marketDemand.get(market.key)?.get(textilesId) ?? 0;
        // S1 F7a (Q10 b): where the cotton mills' 1900 share is sourced, the bast mills make at most the rest.
        const share = cottonShareByMarket.get(market.key);
        const room = share === undefined ? wanted : (1 - share.s) * wanted;
        const placed = Math.min(cloth, Math.max(0, room - (bastClothByMarket.get(market.key) ?? 0)));
        bastReport[territory] = {
          market: market.key,
          sourcedFibreKgPerYear: kgPerYear,
          sourcedClothPerDay: cloth,
          placedClothPerDay: placed,
          ...(placed < cloth
            ? {
              cutClothPerDay: cloth - placed,
              reason: share === undefined
                ? "the market's textile demand is smaller than the sourced spinning"
                : "the market's cotton mills keep their 1900 share of its textiles (S1 F7a, Q10 b)",
            }
            : {}),
        };
        if (!(placed > 0)) continue;
        placeInTerritory(territory, bastDefinition, placed);
        bastClothByMarket.set(market.key, (bastClothByMarket.get(market.key) ?? 0) + placed);
      }
    }
    report.bastMills = bastReport;

    // 3a. The P2b producers.
    const replacedMills = [];
    for (const producer of oldProducers) {
      const market = marketOfProvince.get(producer.row.provinceId);
      const goodKey = goodById.get(producer.mainGood).key;
      let output = producer.outputs.get(producer.mainGood);
      if (SCALED_P2B_GOODS.has(goodKey)) {
        const before = oldMarketDemand.get(market.key)?.get(producer.mainGood) ?? 0;
        // D-166: the textile mills make the market's textiles less the bast mills' cloth.
        const bastCloth = goodKey === "textiles" ? (bastClothByMarket.get(market.key) ?? 0) : 0;
        const after = Math.max(0, (marketDemand.get(market.key)?.get(producer.mainGood) ?? 0) - bastCloth);
        if (before > 0) output *= after / before;
      } else if (!FIXED_P2B_OUTPUT.has(goodKey)) {
        throw new Error(`P2b producer of ${goodKey} has no placement rule`);
      }
      // D-166: a textile mill whose market the bast mills supply in full is not needed there.
      if (goodKey === "textiles" && !(output > 0)) {
        replacedMills.push({ provinceId: producer.row.provinceId, market: market.key });
        continue;
      }
      const tf = techFactor(countryOf.get(producer.row.provinceId), producer.definition.sector);
      const capacity = Math.max(output, 0) / (producer.definition.outputs[0].quantityPerThroughputUnit * tf);
      next.set(entryKey(producer.row.provinceId, producer.row.definitionKey), {
        key: entryKey(producer.row.provinceId, producer.row.definitionKey), province: producer.province, definition: producer.definition, market, capacityTU: capacity, origin: "p2b", row: producer.row,
      });
    }
    report.textileMillsReplaced = replacedMills;
    // Markets with demand for a scaled P2b good and no producer get the basic producer.
    for (const [goodKey, definitionKey] of Object.entries(BASIC_PRODUCER)) {
      const goodId = gid(goodKey);
      const definition = defByKey.get(definitionKey);
      for (const market of markets) {
        // D-166: a market's bast-fibre mills make part of its textiles.
        const wanted = (marketDemand.get(market.key)?.get(goodId) ?? 0) - (goodKey === "textiles" ? (bastClothByMarket.get(market.key) ?? 0) : 0);
        if (!(wanted > 0)) continue;
        if (oldProducers.some((producer) => producer.mainGood === goodId && marketOfProvince.get(producer.row.provinceId) === market)) continue;
        const ranked = [...demand].filter(([key]) => key.startsWith(`${market.key}|`)).map(([key, row]) => [key.slice(market.key.length + 1), row.get(goodId) ?? 0]).filter(([, quantity]) => quantity > 0).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));
        const territory = ranked[0]?.[0];
        if (territory === undefined) continue;
        const weights = provinceWeights(territory, definition);
        if (weights.length === 0) continue;
        addEntry(weights[0].province, definition, wanted, undefined, "p5b-basic", "-p5b");
      }
    }

    // 3b. Cotton and the new goods.
    const newGoods = goods.filter((good) => good.id === gid("cotton") || good.id >= 8);
    for (const good of newGoods) {
      const total = [...marketDemand.values()].reduce((acc, row) => acc + (row.get(good.id) ?? 0), 0);
      const entryReport = { worldDemandPerDay: total, placedPerDay: 0, unplaced: [] };
      goodReport[good.key] = entryReport;
      if (!(total > 0) || producersOf(good.id).length === 0) {
        if (total > 0) entryReport.unplaced.push({ quantity: total, reason: "no producer placed in 1900" });
        continue;
      }
      const shareKey = SHARE_PROXY[good.key] ?? good.key;
      const shares = sources.outputs1900[shareKey];
      let basis = shares === undefined ? null : `sourced shares${shareKey === good.key ? "" : ` of ${shareKey}`} (${shares.locator})`;
      const targets = new Map();
      /**
       * Each territory makes `scale` x its own demand of the good (territories in `skip`
       * excepted); demand a territory cannot make goes to its market's other territories
       * that can, then worldwide by province weight. Returns the basis text.
       */
      const placeLocally = (scale, skip) => {
        let text = "local demand (no sourced shares)";
        const pooledByMarket = new Map();
        for (const [key, row] of [...demand].sort((left, right) => left[0].localeCompare(right[0]))) {
          const quantity = (row.get(good.id) ?? 0) * scale;
          if (!(quantity > 0)) continue;
          const [marketKey, territory] = key.split("|");
          if (skip.has(territory)) continue;
          if (definitionFor(territory, good.id) !== undefined) targets.set(territory, (targets.get(territory) ?? 0) + quantity);
          else pooledByMarket.set(marketKey, (pooledByMarket.get(marketKey) ?? 0) + quantity);
        }
        let worldPool = 0;
        for (const [marketKey, quantity] of [...pooledByMarket].sort((left, right) => left[0].localeCompare(right[0]))) {
          const market = markets.find((entry) => entry.key === marketKey);
          const local = [...new Set(market.provinceIds.map(territoryOf))].sort().filter((territory) => definitionFor(territory, good.id) !== undefined);
          if (local.length === 0) {
            worldPool += quantity;
            continue;
          }
          const weightOf = (territory) => provinceWeights(territory, definitionFor(territory, good.id)).reduce((acc, entry) => acc + entry.weight, 0);
          const sum = local.reduce((acc, territory) => acc + weightOf(territory), 0);
          for (const territory of local) targets.set(territory, (targets.get(territory) ?? 0) + (quantity * weightOf(territory)) / sum);
        }
        if (worldPool > 0) {
          const able = territories.filter((territory) => definitionFor(territory, good.id) !== undefined);
          const weightOf = (territory) => provinceWeights(territory, definitionFor(territory, good.id)).reduce((acc, entry) => acc + entry.weight, 0);
          const sum = able.reduce((acc, territory) => acc + weightOf(territory), 0);
          if (able.length === 0 || !(sum > 0)) entryReport.unplaced.push({ quantity: worldPool, reason: "no territory can host the producer" });
          else {
            for (const territory of able) targets.set(territory, (targets.get(territory) ?? 0) + (worldPool * weightOf(territory)) / sum);
            entryReport.pooledWorldwidePerDay = worldPool;
            text += "; demand without a local producer placed worldwide by province weight (provisional)";
          }
        }
        return text;
      };
      const crop = a12.get(good.key);
      // A12 crops (D-148 additions, item 9): recorded producers that can host the producer.
      const cropFeasible = crop === undefined ? [] : [...crop.recorded].filter(([territory]) => definitionFor(territory, good.id) !== undefined);
      const cropFeasibleKg = cropFeasible.reduce((acc, [, kg]) => acc + kg, 0);
      const cropCoverage = crop === undefined ? null : cropFeasibleKg / crop.worldKg;
      if (crop !== undefined) {
        const recordedKg = [...crop.recorded.values()].reduce((acc, kg) => acc + kg, 0);
        const batch1Kg = Object.values(crop.crops).reduce((acc, entry) => acc + entry.recordedBatch1Kg, 0);
        entryReport.a12 = {
          worldKgPerYear: crop.worldKg,
          recordedKgPerYear: recordedKg,
          hostableRecordedKgPerYear: cropFeasibleKg,
          coverage: cropCoverage,
          coverageAllRecorded: recordedKg / crop.worldKg,
          coverageBatch1: batch1Kg / crop.worldKg,
          minCoverage: A12_MIN_COVERAGE,
          usesSourcedShares: cropCoverage >= A12_MIN_COVERAGE,
          crops: crop.crops,
        };
        for (const [territory, kg] of crop.recorded) {
          if (definitionFor(territory, good.id) === undefined) entryReport.unplaced.push({ territory, sourcedShare: kg / crop.worldKg, reason: territoryProvinces.has(territory) ? "no province can host the producer (land, crop band or technology)" : "territory not in the 1900 world" });
        }
      }
      if (crop !== undefined && cropCoverage >= A12_MIN_COVERAGE) {
        // 1. Producers the sources name but do not record make their own demand.
        const self = new Set();
        let selfPerDay = 0;
        for (const territory of [...crop.selfSupplied].sort()) {
          if (definitionFor(territory, good.id) === undefined) continue;
          let own = 0;
          for (const [key, row] of demand) if (key.split("|")[1] === territory) own += row.get(good.id) ?? 0;
          self.add(territory);
          if (!(own > 0)) continue;
          targets.set(territory, (targets.get(territory) ?? 0) + own);
          selfPerDay += own;
        }
        // 2. The rest of world demand: recorded kg / world estimate to each recorded producer.
        const rest = total - selfPerDay;
        for (const [territory, kg] of cropFeasible) targets.set(territory, (targets.get(territory) ?? 0) + (rest * kg) / crop.worldKg);
        // 3. The share no recorded producer holds keeps the local-and-pooled rule.
        const residualScale = 1 - cropFeasibleKg / crop.worldKg;
        const residualText = residualScale > 0 ? placeLocally(residualScale, self) : null;
        entryReport.a12.selfSuppliedPerDay = selfPerDay;
        entryReport.a12.selfSuppliedTerritories = [...self];
        entryReport.a12.sharesPerDay = rest - rest * residualScale;
        entryReport.a12.residualPerDay = rest * residualScale;
        basis = `sourced 1900 shares (A12, crops1900): recorded producers hold ${(100 * cropCoverage).toFixed(1)} % of the world estimate (rule: at least ${100 * A12_MIN_COVERAGE} %)${self.size > 0 ? `; ${[...self].join(", ")} make their own demand (no statistics)` : ""}${residualText === null ? "" : `; the remaining ${(100 * residualScale).toFixed(1)} % by ${residualText}`}`;
      } else if (shares !== undefined) {
        const list = [];
        for (const [territory, value] of shares.entries) {
          if (AGGREGATE_KEYS.has(territory) || !(value > 0)) continue;
          if (territory === "central-america") {
            const weight = CENTRAL_AMERICA.reduce((acc, key) => acc + (territoryPopulation.get(key) ?? 0), 0);
            for (const member of CENTRAL_AMERICA) list.push([member, (value * (territoryPopulation.get(member) ?? 0)) / weight]);
          } else list.push([territory, value]);
        }
        const feasible = list.filter(([territory]) => definitionFor(territory, good.id) !== undefined);
        for (const [territory, value] of list) {
          if (!feasible.some(([key]) => key === territory)) entryReport.unplaced.push({ territory, sourcedShare: value, reason: territoryProvinces.has(territory) ? "no province can host the producer (deposit, land or technology)" : "territory not in the 1900 world" });
        }
        const sum = feasible.reduce((acc, [, value]) => acc + value, 0);
        for (const [territory, value] of feasible) targets.set(territory, (targets.get(territory) ?? 0) + (total * value) / sum);
      } else {
        basis = placeLocally(1, new Set());
        if (crop !== undefined) basis += `; A12: recorded producers hold ${(100 * cropCoverage).toFixed(1)} % of the world estimate, below the ${100 * A12_MIN_COVERAGE} % rule, so the sourced shares are not used`;
      }
      entryReport.basis = basis;
      const placedTargets = consolidate(good, targets, entryReport);
      for (const [territory, quantity] of [...placedTargets].sort((left, right) => left[0].localeCompare(right[0]))) {
        const definition = definitionFor(territory, good.id);
        const hydroPlaced = good.id === hydroDefinition?.outputs[0].goodId ? placeHydro(territory, quantity * hydro.shareOfElectricity) : 0;
        if (hydroPlaced > 0) entryReport.hydroPerDay = (entryReport.hydroPerDay ?? 0) + hydroPlaced;
        placeInTerritory(territory, definition, quantity - hydroPlaced);
        entryReport.placedPerDay += quantity;
      }
    }

    // Joint outputs (refinery petrol and fuel oil) are counted as supply of their goods
    // in the report; their level follows the main output.
    let change = 0;
    let scale = 0;
    const keys = new Set([...entries.keys(), ...next.keys()]);
    for (const key of keys) {
      const before = entries.get(key)?.capacityTU ?? 0;
      const after = next.get(key)?.capacityTU ?? 0;
      change = Math.max(change, Math.abs(after - before));
      scale = Math.max(scale, Math.abs(after));
    }
    entries = next;
    report.goods = goodReport;
    report.iterations = iteration + 1;
    if (change <= CONVERGENCE * Math.max(1, scale)) break;
  }
  report.converged = report.iterations < ITERATIONS;

  // 3c. S1 F7a (plan §15, Q64 a, Q72 a): the ranch's joint wool per throughput unit, solved so
  // that the world's ranches make the listed 1900 clip at their placed capacity, fully staffed,
  // with the technology factor: w = clip (kg a year) ÷ 365 ÷ Σ (capacity TU a day × tf). The
  // ranches' capacity follows livestock demand alone (no placement decision uses their wool),
  // so w needs no fixed point; step 4 then re-solves each ranch's level and technique by
  // D-135 A3 from the larger value added, and capacity is unchanged. D-148 item 12's rule.
  const outputOf = (entry, goodId) => {
    const output = entry.definition.outputs.find((item) => item.goodId === goodId);
    return output === undefined ? 0 : entry.capacityTU * output.quantityPerThroughputUnit * techFactor(countryOf.get(entry.province.id), entry.definition.sector);
  };
  if (ranchWool !== undefined) {
    const ranch = defByKey.get("ranch");
    const woolId = gid("wool");
    const before = ranch.outputs.find((output) => output.goodId === woolId)?.quantityPerThroughputUnit;
    if (before === undefined) throw new Error("ranch makes no wool");
    let capacityTimesTf = 0;
    let ranches = 0;
    for (const entry of entries.values()) {
      if (entry.definition !== ranch) continue;
      capacityTimesTf += entry.capacityTU * techFactor(countryOf.get(entry.province.id), entry.definition.sector);
      ranches += 1;
    }
    if (!(capacityTimesTf > 0) || !(ranchWool.clipKgPerYear > 0)) throw new Error("ranch wool: no ranch capacity or no clip");
    const perThroughputUnit = Number((ranchWool.clipKgPerYear / 365 / capacityTimesTf).toPrecision(6));
    // A new outputs array: the output objects are shared with the P5 definitions read from disk.
    ranch.outputs = ranch.outputs.map((output) => (output.goodId === woolId ? { ...output, quantityPerThroughputUnit: perThroughputUnit } : output));
    report.ranchWool = {
      rule: "S1 F7a (Q64 a, Q72 a): wool per throughput unit = listed 1900 clip ÷ 365 ÷ Σ ranch capacity × technology factor (placed, fully staffed)",
      basis: ranchWool.basis,
      clipKgPerYear: ranchWool.clipKgPerYear,
      ranches,
      capacityTimesTechnologyFactorPerDay: capacityTimesTf,
      beforePerThroughputUnit: before,
      perThroughputUnit,
      outputKgPerYear: capacityTimesTf * perThroughputUnit * 365,
    };
  }
  // S1 F7a (Q10 b): the cotton mills' share of the markets where it is sourced (report and test).
  if (cottonShareByMarket.size > 0) {
    const textilesId = gid("textiles");
    const settledDemand = marketTotals(sumRows(newHouseholds, producerDemand(entries)));
    report.cottonShare = {};
    for (const [marketKey, share] of [...cottonShareByMarket].sort((left, right) => left[0].localeCompare(right[0]))) {
      let cottonCloth = 0;
      let bastCloth = 0;
      for (const entry of entries.values()) {
        if (entry.market.key !== marketKey) continue;
        if (entry.definition.key === "textile-mill") cottonCloth += outputOf(entry, textilesId);
        if (entry.definition.key === BAST_MILL) bastCloth += outputOf(entry, textilesId);
      }
      const row = {
        market: marketKey,
        cottonSpunKgPerYear: share.cottonKgPerYear,
        bastSpunKgPerYear: share.bastKgPerYear,
        s: share.s,
        textileDemandPerDay: settledDemand.get(marketKey)?.get(textilesId) ?? 0,
        cottonClothPerDay: cottonCloth,
        bastClothPerDay: bastCloth,
      };
      for (const territory of share.territories) report.cottonShare[territory] = row;
    }
  }

  // 4. Levels and techniques.
  const solved = [];
  for (const entry of [...entries.values()].sort((left, right) => left.province.id - right.province.id || left.key.localeCompare(right.key))) {
    const { definition, province, market } = entry;
    const country = countryOf.get(province.id);
    const tf = techFactor(country, definition.sector);
    const va = vaPerCapacityTU(definition, market, tf);
    if (!(va > 0)) throw new Error(`${entry.key}: non-positive value added per throughput unit in ${market.key}`);
    const target = targetLevelDay(definition, province, market);
    const quality = definition.extracts !== undefined ? entry.deposit.quality : 1;
    const level = Math.max(1, Math.round((entry.capacityTU * va) / target));
    let technique = entry.capacityTU / (quality * level * definition.referenceThroughputPerDayAtLevelOne * prodMod(definition));
    // C-9: an optional input the market does not stock on day 0 (fertiliser where no
    // country of the market can make it) leaves (1 - e) of the output; the technique is
    // divided by that factor so the day-0 output is the solved one. Counted optional
    // demand is stocked on day 0 (local producers or merchant stock, step 7).
    let fertiliserFactor = 1;
    for (const item of definition.optionalInputs ?? []) if (!optionalCounted(market, item.goodId)) fertiliserFactor *= 1 - item.outputElasticity;
    technique /= fertiliserFactor;
    if (!(technique > 0) || !Number.isFinite(technique)) throw new Error(`${entry.key}: invalid technique`);
    solved.push({ ...entry, tf, va, target, quality, level, technique, fertiliserFactor });
  }

  // 4b. Plan §8 residual rule: where P2b coverage was already at least
  // `residualCapCoverage` of GDP, the new sectors are capped at the residual (GDP - value
  // added of the P2b sectors); the overshoot is reported, not reallocated.
  const valueAddedOf = (building) => {
    const capacity = building.quality * building.level * building.definition.referenceThroughputPerDayAtLevelOne * prodMod(building.definition) * building.technique * building.fertiliserFactor;
    return capacity * building.va * 365;
  };
  report.residualCap = {};
  for (const [territory, coverage] of [...territoryCoverage].sort((left, right) => left[0].localeCompare(right[0]))) {
    if (!(coverage.shareBefore >= rows.residualCapCoverage)) continue;
    const inTerritory = solved.filter((building) => building.province.territoryKey === territory);
    const p2bValue = inTerritory.filter((building) => building.origin === "p2b").reduce((acc, building) => acc + valueAddedOf(building), 0);
    const added = inTerritory.filter((building) => building.origin !== "p2b");
    const newValue = added.reduce((acc, building) => acc + valueAddedOf(building), 0);
    const residual = Math.max(0, coverage.gdp - p2bValue);
    if (!(newValue > residual)) continue;
    const factor = residual / newValue;
    const lostByGood = {};
    for (const building of added) {
      const capacity = building.capacityTU * factor;
      const mainGood = goodById.get(building.definition.outputs[0].goodId).key;
      lostByGood[mainGood] = (lostByGood[mainGood] ?? 0) + (building.capacityTU - capacity) * building.definition.outputs[0].quantityPerThroughputUnit * building.tf;
      building.capacityTU = capacity;
      building.level = Math.max(1, Math.round(building.level * factor));
      building.technique = capacity / (building.quality * building.level * building.definition.referenceThroughputPerDayAtLevelOne * prodMod(building.definition) * building.fertiliserFactor);
    }
    report.residualCap[territory] = { shareBefore: coverage.shareBefore, gdp: coverage.gdp, p2bValueAdded: p2bValue, newValueAddedUncapped: newValue, residual, factor, outputLostPerDay: lostByGood };
  }
  // A building capped to nothing is not built.
  for (let index = solved.length - 1; index >= 0; index -= 1) if (!(solved[index].capacityTU > 0)) solved.splice(index, 1);

  // 5. Workforce cap (P2b 11b): solved jobs of a profession above the cap share of the
  // territory workforce raise the technique and lower the level of the territory's
  // buildings employing it; output and value added are unchanged.
  const workforce = new Map();
  for (const pop of pops) {
    const key = `${territoryOf(pop.provinceId)}:${pop.professionKey}`;
    workforce.set(key, (workforce.get(key) ?? 0) + Math.floor(pop.population * workingAgeShare * professionByKey.get(pop.professionKey).participationRate));
  }
  const jobsOf = new Map();
  for (const building of solved) {
    for (const job of building.definition.jobs) {
      const key = `${building.province.territoryKey}:${professionById.get(job.professionId).key}`;
      jobsOf.set(key, (jobsOf.get(key) ?? 0) + job.workersPerThroughputUnit * building.definition.referenceThroughputPerDayAtLevelOne * building.level);
    }
  }
  const capFactor = new Map();
  for (const [key, jobs] of jobsOf) {
    const allowed = rows.maxInitialEmploymentShare * (workforce.get(key) ?? 0);
    if (jobs > allowed) capFactor.set(key, allowed > 0 ? jobs / allowed : Number.POSITIVE_INFINITY);
  }
  const capped = {};
  for (const building of solved) {
    const territory = building.province.territoryKey;
    // R7 (P7, D-154; fixes D2): only professions without a literacy or training gate cap a
    // building; a shortage of gated workers shows as vacancies, not as fewer jobs for all.
    const ungated = building.definition.jobs.filter((job) => !(professionById.get(job.professionId).gates ?? []).some((gate) => gate === "literacy" || gate === "training"));
    const factor = Math.max(1, ...ungated.map((job) => capFactor.get(`${territory}:${professionById.get(job.professionId).key}`) ?? 1));
    if (factor === 1 || !Number.isFinite(factor)) continue;
    const level = Math.max(1, Math.round(building.level / factor));
    building.technique = (building.technique * building.level) / level;
    building.level = level;
    capped[territory] = Math.max(capped[territory] ?? 1, factor);
  }

  // 6. Rows, value added, costs.
  const buildingRows = [];
  const valueAdded = new Map();
  for (const building of solved) {
    const { definition, province, market } = building;
    const capacityTU = building.quality * building.level * definition.referenceThroughputPerDayAtLevelOne * prodMod(definition) * building.technique * building.fertiliserFactor;
    building.capacityOut = capacityTU;
    const wageBill = wageBillLevelDay(definition, province) * building.level;
    const inputCost = definition.inputs.reduce((acc, input) => acc + capacityTU * input.quantityPerThroughputUnit * price(market, input.goodId), 0);
    const upkeep = (definition.dailyUpkeepRUSDAtLevelOne + maintenanceValueLevelDay(definition, market)) * building.level;
    building.vaPerYear = capacityTU * building.va * 365;
    valueAdded.set(building.key, building.vaPerYear);
    const row = {
      key: building.row?.key ?? `${province.key}-${definition.key}${building.key.endsWith("-p5b") ? "-p5b" : ""}`,
      provinceId: province.id,
      definitionKey: definition.key,
      level: building.level,
      ownerProfessionKey: building.row?.ownerProfessionKey ?? ownerOf(province.id),
      operatingCashRUSD: Math.max(1, Math.round(rows.workingCapitalDays * (wageBill + inputCost + upkeep))),
      technique: Number(building.technique.toPrecision(7)),
      ...(building.deposit === undefined ? {} : { depositId: building.deposit.id }),
      status: "provisional",
    };
    building.outRow = row;
    buildingRows.push(row);
  }
  for (const row of warehouses) {
    const definition = defByKey.get(row.definitionKey);
    const market = marketOfProvince.get(row.provinceId);
    const upkeep = (definition.dailyUpkeepRUSDAtLevelOne + maintenanceValueLevelDay(definition, market)) * row.level;
    buildingRows.push({ ...row, operatingCashRUSD: Math.round(rows.workingCapitalDays * upkeep) });
  }
  const keys = new Set();
  for (const row of buildingRows) {
    if (keys.has(row.key)) throw new Error(`duplicate building key ${row.key}`);
    keys.add(row.key);
  }
  buildingRows.sort((left, right) => left.provinceId - right.provinceId || left.definitionKey.localeCompare(right.definitionKey) || left.key.localeCompare(right.key));

  // 7. Output and producer demand by market (final levels), lots and warehouses.
  const outputByMarket = new Map(markets.map((market) => [market.key, new Map()]));
  const inputByMarket = new Map(markets.map((market) => [market.key, new Map()]));
  const add = (map, marketKey, goodId, quantity) => {
    const row = map.get(marketKey);
    row.set(goodId, (row.get(goodId) ?? 0) + quantity);
  };
  for (const building of solved) {
    const marketKey = building.market.key;
    for (const output of building.definition.outputs) add(outputByMarket, marketKey, output.goodId, building.capacityOut * output.quantityPerThroughputUnit * building.tf);
    for (const input of building.definition.inputs) add(inputByMarket, marketKey, input.goodId, building.capacityOut * input.quantityPerThroughputUnit);
    for (const item of building.definition.maintenanceInputs ?? []) add(inputByMarket, marketKey, item.goodId, building.level * item.quantityPerLevelPerDay);
    for (const item of building.definition.optionalInputs ?? []) if (optionalCounted(building.market, item.goodId)) add(inputByMarket, marketKey, item.goodId, building.capacityOut * item.quantityPerThroughputUnit);
  }
  for (const row of warehouses) {
    const definition = defByKey.get(row.definitionKey);
    for (const item of definition.maintenanceInputs ?? []) add(inputByMarket, marketOfProvince.get(row.provinceId).key, item.goodId, row.level * item.quantityPerLevelPerDay);
  }
  // Opening stock (S1 F7b; Q65, Q77 b, Q78 a; replaces and widens D-148's merchant stock).
  // For each storable good, a market's day-0 demand d is its producers' inputs and upkeep
  // plus its households' planned quantities, and its own output is o (both a day, at the
  // generator's balance).
  // - Producers' stock (Q77 b): min(d, o) x opening-stock-days, split among the market's
  //   producers of the good by output (D-136 with households counted). Where o < d the
  //   rest is the import below, so day-0 stock is not counted twice.
  // - Import stock (Q78 a): where d > o, the modelled import (d - o) x the transit days of
  //   the shortest route to a market whose output of the good exceeds its demand (else to
  //   any market that makes it; else opening-stock-days), held by the market's largest
  //   warehouse (the "merchant"). The import is the trade the placement assumes, not a
  //   sourced flow: no 1900 import table by good exists (plan §16.2).
  const householdByMarket = marketTotals(newHouseholds);
  const merchantOf = new Map();
  for (const row of warehouses) {
    const key = marketOfProvince.get(row.provinceId).key;
    const current = merchantOf.get(key);
    if (current === undefined || row.level > current.level || (row.level === current.level && row.key < current.key)) merchantOf.set(key, row);
  }
  const demandOf = (marketKey, goodId) => (inputByMarket.get(marketKey).get(goodId) ?? 0) + (householdByMarket.get(marketKey)?.get(goodId) ?? 0);
  const marketOutput = (marketKey, goodId) => outputByMarket.get(marketKey).get(goodId) ?? 0;
  const routeDays = (route) => Math.max(1, Math.ceil(route.distanceUnits));
  const neighbours = new Map(markets.map((market) => [market.key, []]));
  for (const route of routes) {
    neighbours.get(route.marketAKey)?.push({ key: route.marketBKey, days: routeDays(route), distance: route.distanceUnits });
    neighbours.get(route.marketBKey)?.push({ key: route.marketAKey, days: routeDays(route), distance: route.distanceUnits });
  }
  const closest = (marketKey, accept) => {
    let best;
    for (const next of neighbours.get(marketKey)) {
      if (!accept(next.key)) continue;
      if (best === undefined || next.days < best.days || (next.days === best.days && (next.distance < best.distance || (next.distance === best.distance && next.key < best.key)))) best = next;
    }
    return best;
  };
  const merchantByMarket = new Map(markets.map((market) => [market.key, new Map()]));
  const lotsByMarket = new Map();
  const openingReport = {};
  for (const market of markets) {
    const lots = [];
    const producers = solved.filter((building) => building.market === market);
    const marketReport = {};
    for (const good of goods) {
      if (good.storable === false) continue;
      const total = marketOutput(market.key, good.id);
      const demand = demandOf(market.key, good.id);
      if (!(demand > 0) && !(total > 0)) continue;
      const entry = { demandPerDay: demand, outputPerDay: total, producerStock: 0, producerLots: 0, importPerDay: 0, transitDays: null, fromMarket: null, importStock: 0 };
      const wanted = Math.min(demand, total) * rows.openingStockDays;
      if (wanted > 0) {
        for (const building of producers) {
          const output = building.definition.outputs.find((item) => item.goodId === good.id);
          if (output === undefined) continue;
          const quantity = round((wanted * building.capacityOut * output.quantityPerThroughputUnit * building.tf) / total, 3);
          if (quantity > 0) {
            lots.push({ goodKey: good.key, ownerBuildingKey: building.outRow.key, quantity });
            entry.producerStock += quantity;
            entry.producerLots += 1;
          }
        }
      }
      const imported = demand - total;
      const merchant = merchantOf.get(market.key);
      if (imported > 0 && merchant !== undefined) {
        const source = closest(market.key, (key) => marketOutput(key, good.id) > demandOf(key, good.id)) ?? closest(market.key, (key) => marketOutput(key, good.id) > 0);
        const days = source === undefined ? rows.openingStockDays : Math.max(rows.openingStockDays, source.days);
        const quantity = round(imported * days, 3);
        if (quantity > 0) {
          lots.push({ goodKey: good.key, ownerBuildingKey: merchant.key, quantity });
          merchantByMarket.get(market.key).set(good.id, quantity);
          Object.assign(entry, { importPerDay: imported, transitDays: days, fromMarket: source?.key ?? null, importStock: quantity });
        }
      }
      marketReport[good.key] = entry;
    }
    lots.sort((left, right) => left.ownerBuildingKey.localeCompare(right.ownerBuildingKey) || left.goodKey.localeCompare(right.goodKey));
    lotsByMarket.set(market.key, lots);
    openingReport[market.key] = marketReport;
  }
  report.openingStock = {
    method: "S1 F7b (Q77 b, Q78 a): producers min(demand, output) x opening-stock-days split by output; the largest warehouse (demand - output) x transit days of the shortest route to a surplus market (else to a maker; else opening-stock-days). Demand = producer inputs, upkeep and counted optional inputs + household planned quantities, a day.",
    openingStockDays: rows.openingStockDays,
    byMarket: openingReport,
  };
  // Warehouse capacity per level and good (C-19): the largest, over markets, of
  // storage-headroom-days of the market's output or producer demand, per warehouse level.
  const warehouseLevels = new Map();
  for (const row of warehouses) {
    const key = marketOfProvince.get(row.provinceId).key;
    warehouseLevels.set(key, (warehouseLevels.get(key) ?? 0) + row.level);
  }
  const warehouseCapacity = new Map();
  for (const good of goods) {
    if (good.storable === false) continue;
    let capacity = 0;
    for (const market of markets) {
      const levels = warehouseLevels.get(market.key) ?? 0;
      if (!(levels > 0)) continue;
      const flow = Math.max(outputByMarket.get(market.key).get(good.id) ?? 0, inputByMarket.get(market.key).get(good.id) ?? 0, merchantByMarket.get(market.key).get(good.id) ?? 0);
      capacity = Math.max(capacity, (rows.storageHeadroomDays * flow) / levels);
    }
    warehouseCapacity.set(good.id, capacity);
  }

  // 8. Coverage and balances.
  const coveredByTerritory = new Map();
  const coveredByMarket = new Map();
  const coveredByCountry = new Map();
  for (const building of solved) {
    const territory = building.province.territoryKey;
    coveredByTerritory.set(territory, (coveredByTerritory.get(territory) ?? 0) + building.vaPerYear);
    coveredByMarket.set(building.market.key, (coveredByMarket.get(building.market.key) ?? 0) + building.vaPerYear);
    const tag = countryOf.get(building.province.id).tag;
    coveredByCountry.set(tag, (coveredByCountry.get(tag) ?? 0) + building.vaPerYear);
  }
  const finalDemand = sumRows(newHouseholds, producerDemand(new Map(solved.map((building) => [building.key, { ...building, capacityTU: building.capacityOut }]))));
  const worldDemand = new Map();
  for (const row of finalDemand.values()) for (const [goodId, quantity] of row) worldDemand.set(goodId, (worldDemand.get(goodId) ?? 0) + quantity);
  const worldOutput = new Map();
  for (const row of outputByMarket.values()) for (const [goodId, quantity] of row) worldOutput.set(goodId, (worldOutput.get(goodId) ?? 0) + quantity);
  const balance = {};
  for (const good of goods) {
    const demand = worldDemand.get(good.id) ?? 0;
    const output = worldOutput.get(good.id) ?? 0;
    if (demand > 0 || output > 0) balance[good.key] = { demandPerDay: demand, outputPerDay: output, outputOverDemand: demand > 0 ? output / demand : null };
  }
  report.worldBalance = balance;
  report.provinceShares = spreadReport;
  report.workforceCapFactorByTerritory = capped;
  report.fertiliserMarkets = markets.filter((market) => fertiliserKnownInMarket.get(market.key)).map((market) => market.key).sort();
  report.buildingsByDefinition = {};
  for (const row of buildingRows) {
    const entry = report.buildingsByDefinition[row.definitionKey] ?? { buildings: 0, levels: 0 };
    entry.buildings += 1;
    entry.levels += row.level;
    report.buildingsByDefinition[row.definitionKey] = entry;
  }
  const jobsByTerritory = {};
  for (const building of solved) {
    const territory = building.province.territoryKey;
    const row = jobsByTerritory[territory] ?? {};
    for (const job of building.definition.jobs) {
      const key = professionById.get(job.professionId).key;
      row[key] = (row[key] ?? 0) + job.workersPerThroughputUnit * building.definition.referenceThroughputPerDayAtLevelOne * building.level;
    }
    jobsByTerritory[territory] = row;
  }
  return {
    buildingRows,
    lotsByMarket,
    warehouseCapacity,
    coveredByTerritory,
    coveredByMarket,
    coveredByCountry,
    worldOutput,
    jobsByTerritory,
    workforce,
    report,
  };
}
