/**
 * S1 §42 (Q168 (a)): the year probe, promoted from the scratch `cgprobe.mjs` of plan §42.
 *
 * Runs the 1900 world day by day in full detail and records, after each day, what plan §42
 * measures: the capital goods (made, bought as maintenance and as recipe input, taken by
 * construction, stock; price ÷ the market's 1900 price and stock ÷ its cover target in five
 * markets), the capital-goods chain by definition (capacity, executed, wages owed and unpaid,
 * cash, workers, by world and by those five markets), the month-end refinancing and expansion
 * orders, the chain's R and staffing ceilings, why each unpaid chain building was not refinanced,
 * and five general figures (producers' wages unpaid, household purchases ÷ funded by value
 * without dwellings, population, deaths, the hungry: food sufficiency below 0.9).
 *
 * Bench only: it reads the world between ticks and never changes it. `runYearProbe` takes an
 * optional hook that may change the world before the first day; plan §42's instruments use it
 * from scratch scripts. A second optional hook reads the world and the day's result after each
 * day (plan §43's coal probe; it must not change the world). Nothing in this file is an
 * instrument.
 *
 * Usage (from packages/bench, after `pnpm run build:libs` and `pnpm -F @century/bench build`):
 *
 *   node --max-old-space-size=6144 dist/yearProbe.js --days 365 --out out/year [--every 7] [--seed 20261023]
 *
 * Outputs: `<out>.jsonl` (a row a day), `<out>.txt` (the log) and `<out>.md` (the tables of
 * plan §42.2, written when the run ends). One year took 1,443 s on a 4-core Linux container.
 */

import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { loadM11World } from "@century/data";
import {
  buildBuildingCapacityIndex,
  buildFinanceIndex,
  buildLabourWageTable,
  buildProvinceOwnerMap,
  buildingProfitability,
  ceilingMap,
  computeBuildingCapacity,
  constructionMaterialRemaining,
  constructionProjectIsTerminal,
  createEconomyWorld,
  createReserveMeasure,
  dayIndexToCivilDate,
  daysInYear,
  populationTotal,
  tickPhaseMode,
  WORKING_CAPITAL_DAYS,
  workingCapitalCostPerDayRUSD,
  type TickContext,
  type World,
} from "@century/sim";

type Scenario = ReturnType<typeof loadM11World>;

/** The chain's goods and definitions (plan §42, Q167). */
export const PROBE_GOODS = ["machinery", "steel", "iron-ore", "coal", "copper-ore", "copper", "construction-materials", "electrical-equipment"] as const;
export const PROBE_DEFINITIONS = [
  "machine-works",
  "steel-works",
  "iron-mine",
  "copper-mine",
  "coal-mine",
  "copper-smelter",
  "cement-and-brick-works",
  "electrical-works",
] as const;
/** The markets whose prices and covers are recorded: each country's home market. */
export const PROBE_MARKETS = ["USA", "GBR", "DEU", "FRA", "RUS"] as const;
/** A chain building is "unpaid" for the month-end breakdown above this share of the day's wages. */
const UNPAID_SHARE = 0.2;

export interface GoodRow {
  prod: number;
  used: number;
  hh: number;
  stock: number;
  offtake: number;
  constr: number;
  maintDes: number;
  maintFund: number;
  recipeDes: number;
  recipeFund: number;
}

export interface BuildingGroupRow {
  n: number;
  cap: number;
  exec: number;
  u: number;
  uMargin: number;
  uCover: number;
  obligation: number;
  unpaid: number;
  cash: number;
  noCash: number;
  workers: number;
}

export interface ProbeRow {
  readonly day: number;
  readonly date: string;
  readonly ms: number;
  readonly general: {
    readonly unpaid: number;
    readonly obligation: number;
    readonly hhFund: number;
    readonly hhFill: number;
    readonly pop: number;
    readonly deaths: number | null;
    readonly births: number | null;
    readonly hungry: number;
    readonly food: number | null;
  };
  readonly goods: Record<string, GoodRow>;
  readonly prices: Record<string, Record<string, { readonly p: number; readonly ps: number; readonly cover: number | null }>>;
  readonly bdef: Record<string, BuildingGroupRow>;
  readonly refinance?: { candidates: number; refinanced: number; paid: number; chainRefinanced: number; chainPaid: number };
  readonly investment?: { ordered: number; cost: number; runs: number; candidates: number; byDef: Record<string, number> };
  readonly r?: Record<string, { n: number; rGe1: number; rSum: number; ceil: number }>;
  readonly why?: Record<string, { n: number; workers: number; unpaid: number }>;
}

export interface YearProbeOptions {
  readonly days: number;
  readonly out: string;
  readonly every: number;
  readonly seed: number;
  /** Label of the refinancing rule in force, for the log only. */
  readonly label?: string;
}

/** A change made to the world before the first day (plan §42's instruments). Returns log lines. */
export type BeforeFirstDay = (world: World, scenario: Scenario, context: TickContext) => readonly string[];

/** A reader called after each day with the day's result (plan §43). It must not change the world. */
export type AfterDay = (world: World, result: ReturnType<typeof tickPhaseMode>, day: number) => void;

const finite = (x: number): number => (Number.isFinite(x) ? x : 0);

/** Run the probe (see the module comment). */
export function runYearProbe(options: YearProbeOptions, beforeFirstDay?: BeforeFirstDay, afterDay?: AfterDay): void {
  const { days, out, every, seed } = options;
  const scenario = loadM11World();
  const defs = scenario.definitions;
  const world = createEconomyWorld(scenario, { seed });
  const ctx: TickContext = { population: { definitions: scenario.population.definitions }, economy: { definitions: defs }, detail: "full" };
  writeFileSync(`${out}.jsonl`, "");
  writeFileSync(`${out}.txt`, "");
  const log = (line: string): void => {
    console.log(line);
    appendFileSync(`${out}.txt`, `${line}\n`);
  };
  log(`year probe: ${String(days)} days, seed ${String(seed)}${options.label === undefined ? "" : `, ${options.label}`}`);
  for (const line of beforeFirstDay?.(world, scenario, ctx) ?? []) log(line);

  const goodId = (key: string): number => {
    const good = defs.goods.find((entry) => entry.key === key);
    if (good === undefined) throw new RangeError(`no good ${key}`);
    return good.id;
  };
  const G = new Map<string, number>(PROBE_GOODS.map((key) => [key, goodId(key)]));
  const keyOfGood = new Map<number, string>([...G].map(([key, id]) => [id, key]));
  const dwelling = defs.goods.find((good) => good.key === "dwelling")?.id ?? -1;
  const defById = new Map(defs.buildings.map((definition) => [definition.id, definition]));
  const chainIds = new Set(PROBE_DEFINITIONS.map((key) => defs.buildings.find((definition) => definition.key === key)?.id).filter((id): id is number => id !== undefined));
  for (const id of chainIds) {
    // R below is read without land, which only land-using definitions need.
    if (defById.get(id)?.landUse !== undefined) throw new RangeError(`chain definition ${String(id)} uses land; the probe's R would be wrong`);
  }
  const professionById = new Map(defs.professions.map((profession) => [profession.id, profession]));
  const owners = buildProvinceOwnerMap(world);
  const tagOfCountry = new Map(world.countries.map((country) => [country.id, country.tag]));
  const marketOfProvince = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const tagOfBuilding = (provinceId: number): string | undefined => {
    const country = owners.get(provinceId);
    return country === undefined ? undefined : tagOfCountry.get(country);
  };
  // A country's home market: the lowest-id market among its provinces (D-174 item 3).
  const homeMarket = new Map<string, number>();
  for (const province of world.provinceEconomies) {
    const tag = tagOfBuilding(province.id);
    if (tag === undefined || province.marketId === null) continue;
    const current = homeMarket.get(tag);
    if (current === undefined || province.marketId < current) homeMarket.set(tag, province.marketId);
  }
  const basePrices = new Map(world.priceIndex.basePrices.map((entry) => [entry.marketId, entry.prices]));
  const base1900 = (marketId: number, good: number): number => basePrices.get(marketId)?.[good] ?? defs.goods[good]?.basePrice1900RUSD ?? 1;
  const scopesOf = (provinceId: number): string[] => {
    const tag = tagOfBuilding(provinceId);
    return tag !== undefined && (PROBE_MARKETS as readonly string[]).includes(tag) ? ["WORLD", tag] : ["WORLD"];
  };
  const emptyGroup = (): BuildingGroupRow => ({ n: 0, cap: 0, exec: 0, u: 0, uMargin: 0, uCover: 0, obligation: 0, unpaid: 0, cash: 0, noCash: 0, workers: 0 });

  const t0 = performance.now();
  for (let step = 0; step < days; step += 1) {
    const tDay = performance.now();
    const result = tickPhaseMode(world, ctx);
    const economy = result.economy;
    if (economy === undefined) throw new RangeError("the probe needs an economic world");
    const day = result.dayProcessed ?? world.dayIndex - 1;
    const date = dayIndexToCivilDate(day);
    // The world's market objects are replaced by phases that stage them (construction does
    // whenever projects are live), so they are looked up again after every day.
    const marketById = new Map(world.markets.map((market) => [market.id, market]));
    const watched = PROBE_MARKETS.flatMap((tag) => {
      const id = homeMarket.get(tag);
      const market = id === undefined ? undefined : marketById.get(id);
      return market === undefined ? [] : [[tag, market] as const];
    });
    const dateText = `${String(date.year)}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;

    const goods: Record<string, GoodRow> = {};
    for (const key of PROBE_GOODS) goods[key] = { prod: 0, used: 0, hh: 0, stock: 0, offtake: 0, constr: 0, maintDes: 0, maintFund: 0, recipeDes: 0, recipeFund: 0 };
    for (const market of economy.markets) {
      for (const flow of market.inventory) {
        const row = goods[keyOfGood.get(flow.goodId) ?? ""];
        if (row === undefined) continue;
        row.prod += flow.production;
        row.used += flow.usedAsInput;
        row.hh += flow.householdConsumption;
        row.stock += flow.closingStock;
      }
    }
    for (const market of world.markets) for (const [key, id] of G) (goods[key] as GoodRow).offtake += market.offtakeSmoothed[id] ?? 0;
    for (const taking of economy.construction.materialsTaken) {
      const row = goods[keyOfGood.get(taking.goodId) ?? ""];
      if (row !== undefined) row.constr += taking.quantity;
    }
    const buildingById = new Map(world.buildings.map((building) => [building.id, building]));
    for (const demand of economy.productionDemands) {
      const row = goods[keyOfGood.get(demand.goodId) ?? ""];
      if (row === undefined) continue;
      const definition = defById.get(buildingById.get(demand.buyerBuildingId)?.definitionId ?? -1);
      const maintenance =
        (definition?.maintenanceInputs ?? []).some((item) => item.goodId === demand.goodId) &&
        !(definition?.inputs ?? []).some((item) => item.goodId === demand.goodId);
      if (maintenance) {
        row.maintDes += demand.desiredQuantity;
        row.maintFund += demand.fundedQuantity;
      } else {
        row.recipeDes += demand.desiredQuantity;
        row.recipeFund += demand.fundedQuantity;
      }
    }

    const prices: ProbeRow["prices"] = {};
    for (const [tag, market] of watched) {
      const stock = new Float64Array(defs.goods.length);
      const lots = market.stockLots;
      for (let index = 0; index < lots.count; index += 1) stock[lots.good[index] ?? 0] = (stock[lots.good[index] ?? 0] ?? 0) + (lots.quantity[index] ?? 0);
      const byGood: Record<string, { p: number; ps: number; cover: number | null }> = {};
      for (const [key, id] of G) {
        const target = (defs.goods[id]?.stockCoverTargetDays ?? 0) * (market.offtakeSmoothed[id] ?? 0);
        const price = market.priceRUSD[id] ?? 0;
        byGood[key] = {
          p: price / base1900(market.id, id),
          ps: (market.priceSmoothedRUSD[id] ?? price) / base1900(market.id, id),
          cover: target > 0 ? (stock[id] ?? 0) / target : null,
        };
      }
      prices[tag] = byGood;
    }

    // The chain's buildings by definition, world and the probe's markets.
    const productionById = new Map<number, { capacityTU: number; executedTU: number }>();
    for (const market of economy.markets) for (const building of market.production.buildings) productionById.set(building.buildingId, building);
    const settleById = new Map(economy.settlement.producers.map((producer) => [producer.buildingId, producer]));
    const finance = buildFinanceIndex(world.finance);
    const bdef: Record<string, BuildingGroupRow> = {};
    for (const building of world.buildings) {
      if (!chainIds.has(building.definitionId)) continue;
      const key = defById.get(building.definitionId)?.key ?? "?";
      const production = productionById.get(building.id);
      const settlement = settleById.get(building.id);
      const u = economy.supply.utilisation[building.id] ?? 1;
      const cause = economy.supply.cause[building.id] ?? 0;
      const cash = finance.get("building", building.id, "operating-cash").balanceRUSD;
      for (const scope of scopesOf(building.provinceId)) {
        const row = (bdef[`${key}@${scope}`] ??= emptyGroup());
        row.n += 1;
        if (production !== undefined) {
          row.cap += production.capacityTU;
          row.exec += production.executedTU;
        }
        row.u += u;
        if (cause === 1) row.uMargin += 1;
        if (cause === 2) row.uCover += 1;
        if (settlement !== undefined) {
          row.obligation += settlement.wageObligationRUSD;
          row.unpaid += settlement.unpaidWagesRUSD;
        }
        row.cash += cash;
        if (cash < 1) row.noCash += 1;
      }
    }
    const workersByBuilding = new Map<number, Map<number, number>>();
    for (const assignment of world.employment) {
      let byProfession = workersByBuilding.get(assignment.buildingInstanceId);
      if (byProfession === undefined) {
        byProfession = new Map();
        workersByBuilding.set(assignment.buildingInstanceId, byProfession);
      }
      byProfession.set(assignment.professionId, (byProfession.get(assignment.professionId) ?? 0) + assignment.workers);
      const building = buildingById.get(assignment.buildingInstanceId);
      if (building === undefined || !chainIds.has(building.definitionId)) continue;
      const key = defById.get(building.definitionId)?.key ?? "?";
      for (const scope of scopesOf(building.provinceId)) {
        const row = bdef[`${key}@${scope}`];
        if (row !== undefined) row.workers += assignment.workers;
      }
    }

    // General figures.
    const totals = economy.settlement.totals;
    let hhFund = 0;
    let hhFill = 0;
    for (const market of economy.markets) {
      for (const demand of market.householdDemands) {
        if (demand.goodId === dwelling) continue;
        const price = market.openingPrices[demand.goodId] ?? 0;
        hhFund += demand.fundedQuantity * price;
        hhFill += demand.fulfilledQuantity * price;
      }
    }
    let pop = 0;
    let hungry = 0;
    let foodWeighted = 0;
    const sufficiency = world.population.foodSufficiency;
    world.popBlocks.forEach((block, position) => {
      const persons = populationTotal(block);
      const food = sufficiency[position] ?? 1;
      pop += persons;
      foodWeighted += persons * food;
      if (food < 0.9) hungry += persons;
    });
    const general = {
      unpaid: totals.unpaidWagesRUSD,
      obligation: totals.wageObligationRUSD,
      hhFund,
      hhFill,
      pop,
      deaths: result.population?.deaths ?? null,
      births: result.population?.births ?? null,
      hungry,
      food: pop > 0 ? foodWeighted / pop : null,
    };

    // Month-end: refinancing, orders, R and ceilings, and why unpaid chain buildings were not refinanced.
    let refinance: ProbeRow["refinance"];
    let investment: ProbeRow["investment"];
    let rTable: ProbeRow["r"];
    let why: ProbeRow["why"];
    if (economy.refinance !== null) {
      const chainBuildings = economy.refinance.buildings.filter((entry) => chainIds.has(buildingById.get(entry.buildingId)?.definitionId ?? -1));
      refinance = {
        candidates: economy.refinance.candidates,
        refinanced: economy.refinance.buildings.length,
        paid: economy.refinance.paidRUSD,
        chainRefinanced: chainBuildings.length,
        chainPaid: chainBuildings.reduce((sum, entry) => sum + entry.paidRUSD, 0),
      };
    }
    if (economy.investment !== null) {
      const byDef: Record<string, number> = {};
      const projectById = new Map(world.construction.projects.map((project) => [project.id, project]));
      for (const id of economy.investment.orderedProjectIds) {
        const key = defById.get(projectById.get(id)?.definitionId ?? -1)?.key;
        if (key !== undefined) byDef[key] = (byDef[key] ?? 0) + 1;
      }
      investment = {
        ordered: economy.investment.ordered,
        cost: economy.investment.orderedCostRUSD,
        runs: economy.investment.runsOfAYear,
        candidates: economy.investment.candidates,
        byDef,
      };
    }
    if (economy.refinance !== null || economy.investment !== null || date.day === 1) {
      const wages = buildLabourWageTable(world, defs);
      const ceilings = ceilingMap(world);
      // R reads land only for land-using definitions; no definition of the chain uses land.
      const landPerLevel = new Map<number, number>();
      const yearDays = daysInYear(date.year);
      const capacityIndex = buildBuildingCapacityIndex(world, defs);
      rTable = {};
      const rOf = new Map<number, number | null>();
      for (const building of world.buildings) {
        if (!chainIds.has(building.definitionId) || !building.operational) continue;
        const definition = defById.get(building.definitionId);
        const marketId = marketOfProvince.get(building.provinceId);
        if (definition === undefined || marketId === undefined || marketId === null) continue;
        const r = buildingProfitability(world, defs, wages, building, definition, {
          market: marketById.get(marketId),
          landPerLevel,
          ceiling: ceilings.get(building.id) ?? 1,
          yearDays,
          professionById,
        });
        rOf.set(building.id, r);
        for (const scope of scopesOf(building.provinceId)) {
          const row = (rTable[`${definition.key}@${scope}`] ??= { n: 0, rGe1: 0, rSum: 0, ceil: 0 });
          row.n += 1;
          if (r !== null && r >= 1) row.rGe1 += 1;
          if (r !== null) row.rSum += r;
          row.ceil += ceilings.get(building.id) ?? 1;
        }
      }
      if (economy.refinance !== null) {
        why = {};
        const refinanced = new Set(economy.refinance.buildings.map((entry) => entry.buildingId));
        const reserves = createReserveMeasure(world, defs, scenario.population.definitions, day);
        const committed = new Map<number, number>();
        for (const project of world.construction.projects) {
          if (project.kind !== "expansion" || constructionProjectIsTerminal(project.status)) continue;
          const building = buildingById.get(project.buildingId ?? -1);
          if (building === undefined) continue;
          const market = marketById.get(marketOfProvince.get(project.provinceId) ?? -1);
          let unpaid = Math.max(0, project.totalCostRUSD - project.spentRUSD);
          for (const material of project.materials) unpaid += constructionMaterialRemaining(material) * (market?.priceRUSD[material.goodId] ?? 0);
          committed.set(building.ownerAccountId, (committed.get(building.ownerAccountId) ?? 0) + unpaid);
        }
        const stockByMarket = new Map<number, Float64Array>();
        const stockOf = (market: World["markets"][number]): Float64Array => {
          let stock = stockByMarket.get(market.id);
          if (stock === undefined) {
            stock = new Float64Array(defs.goods.length);
            const lots = market.stockLots;
            for (let index = 0; index < lots.count; index += 1) stock[lots.good[index] ?? 0] = (stock[lots.good[index] ?? 0] ?? 0) + (lots.quantity[index] ?? 0);
            stockByMarket.set(market.id, stock);
          }
          return stock;
        };
        for (const building of world.buildings) {
          if (!chainIds.has(building.definitionId) || building.ownerKind !== "private" || !building.operational) continue;
          const settlement = settleById.get(building.id);
          if (settlement === undefined || !(settlement.wageObligationRUSD > 0)) continue;
          if (settlement.unpaidWagesRUSD / settlement.wageObligationRUSD <= UNPAID_SHARE) continue;
          const definition = defById.get(building.definitionId);
          const market = marketById.get(marketOfProvince.get(building.provinceId) ?? -1);
          if (definition === undefined || market === undefined) continue;
          let main = -1;
          let mainValue = -1;
          for (const output of definition.outputs) {
            const value = output.quantityPerThroughputUnit * (market.priceRUSD[output.goodId] ?? 0);
            if (value > mainValue) {
              mainValue = value;
              main = output.goodId;
            }
          }
          const coverDays = defs.goods[main]?.stockCoverTargetDays;
          const target = coverDays === undefined ? null : coverDays * (market.offtakeSmoothed[main] ?? 0);
          const stock = stockOf(market)[main] ?? 0;
          const state = target === null ? "" : stock > target ? " [glut]" : stock < target ? " [short]" : "";
          const r = rOf.get(building.id) ?? null;
          let reason: string;
          if (refinanced.has(building.id)) reason = "refinanced";
          else if (r === null) reason = "no hired jobs";
          else if (!(r >= 1)) reason = "R below 1 (smoothed prices)";
          else {
            const capacity = computeBuildingCapacity(world, defs, building.id, capacityIndex);
            const capacityTU = capacity.isProductionBuilding && capacity.capacityTU > 0 ? capacity.capacityTU : 0;
            const targetCash =
              WORKING_CAPITAL_DAYS *
              workingCapitalCostPerDayRUSD(definition, building, market, wages, capacityTU, workersByBuilding.get(building.id) ?? new Map(), professionById, yearDays);
            const cash = finance.get("building", building.id, "operating-cash").balanceRUSD;
            const account = finance.byId.get(building.ownerAccountId);
            if (!(cash < targetCash)) reason = "cash at its target";
            else if (account === undefined || account.ownerKind !== "popBlock" || account.ownerId === null) reason = "owner not a block";
            else {
              const reserve = reserves(account.ownerId);
              const above = reserve === null ? -1 : account.balanceRUSD - reserve;
              if (!(above > 0)) reason = "owner below its reserve";
              else if (!(above - (committed.get(building.ownerAccountId) ?? 0) > 0)) reason = "owner's cash committed to expansions";
              else reason = "other";
            }
          }
          let workers = 0;
          for (const count of (workersByBuilding.get(building.id) ?? new Map<number, number>()).values()) workers += count;
          const row = (why[`${definition.key}: ${reason}${state}`] ??= { n: 0, workers: 0, unpaid: 0 });
          row.n += 1;
          row.workers += workers;
          row.unpaid += settlement.unpaidWagesRUSD;
        }
      }
    }

    const row: ProbeRow = {
      day,
      date: dateText,
      ms: Math.round(performance.now() - tDay),
      general,
      goods,
      prices,
      bdef,
      ...(refinance === undefined ? {} : { refinance }),
      ...(investment === undefined ? {} : { investment }),
      ...(rTable === undefined ? {} : { r: rTable }),
      ...(why === undefined ? {} : { why }),
    };
    appendFileSync(`${out}.jsonl`, `${JSON.stringify(row)}\n`);
    afterDay?.(world, result, day);
    if (step % every === 0 || refinance !== undefined || investment !== undefined) {
      const machinery = goods["machinery"] as GoodRow;
      const us = prices["USA"];
      const share = (group: BuildingGroupRow | undefined, a: "exec" | "unpaid"): string =>
        group === undefined ? "–" : (a === "exec" ? group.exec / Math.max(1e-9, group.cap) : group.unpaid / Math.max(1e-9, group.obligation)).toFixed(2);
      log(
        `${dateText} d${String(day)} ${String(row.ms)}ms | unpaid ${(100 * finite(general.unpaid / general.obligation)).toFixed(2)}% ` +
          `food ${(general.food ?? 0).toFixed(3)} hungry ${(general.hungry / 1e6).toFixed(1)}M pop ${(general.pop / 1e6).toFixed(1)}M | ` +
          `machinery made ${machinery.prod.toFixed(0)} maintenance ${machinery.maintFund.toFixed(0)} construction ${machinery.constr.toFixed(0)} stock ${machinery.stock.toFixed(0)} | ` +
          `US machinery ${us?.["machinery"]?.p.toFixed(2) ?? "–"} cover ${us?.["machinery"]?.cover?.toFixed(2) ?? "–"} | ` +
          `world machine works ${share(bdef["machine-works@WORLD"], "exec")}/${share(bdef["machine-works@WORLD"], "unpaid")} ` +
          `steel works ${share(bdef["steel-works@WORLD"], "exec")}/${share(bdef["steel-works@WORLD"], "unpaid")}` +
          (refinance === undefined ? "" : ` | refinanced ${String(refinance.refinanced)} ${(refinance.paid / 1e9).toFixed(2)} bn`) +
          (investment === undefined ? "" : ` | ordered ${String(investment.ordered)} ${(investment.cost / 1e9).toFixed(2)} bn`),
      );
    }
  }
  log(`done ${String(days)} days in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  writeFileSync(`${out}.md`, renderYearProbe(readYearProbe(`${out}.jsonl`)));
}

/** Read a probe's `.jsonl`. */
export function readYearProbe(file: string): ProbeRow[] {
  return readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as ProbeRow);
}

/** The tables of plan §42.2: chosen days (default the month-ends), then every month-end. */
export function renderYearProbe(rows: readonly ProbeRow[], wanted?: readonly number[]): string {
  const monthEnds = rows.filter((row) => row.refinance !== undefined).map((row) => row.day);
  const days = wanted ?? [0, ...monthEnds.filter((_, index) => index % 2 === 0 || index === monthEnds.length - 1)];
  const at = (day: number): ProbeRow | undefined => rows.find((row) => row.day === day);
  const shown = days.map(at).filter((row): row is ProbeRow => row !== undefined);
  const f = (x: number | null | undefined, digits = 2): string => (x === null || x === undefined || !Number.isFinite(x) ? "–" : x.toFixed(digits));
  const ratio = (a: number | undefined, b: number | undefined): number => (a !== undefined && b !== undefined && b > 0 ? a / b : Number.NaN);
  const unpaid30 = (day: number): number => {
    let unpaid = 0;
    let owed = 0;
    for (const row of rows) {
      if (row.day > day - 30 && row.day <= day) {
        unpaid += row.general.unpaid;
        owed += row.general.obligation;
      }
    }
    return ratio(unpaid, owed);
  };
  const lines: string[] = [];
  const line = (name: string, value: (row: ProbeRow) => string): void => {
    lines.push(`| ${name} | ${shown.map(value).join(" | ")} |`);
  };
  lines.push(`| Day | ${shown.map((row) => String(row.day)).join(" | ")} |`, `|---|${shown.map(() => "---:").join("|")}|`);
  line("Machinery made, k a day", (row) => f((row.goods["machinery"]?.prod ?? 0) / 1e3, 1));
  line("… bought as maintenance, k a day", (row) => f((row.goods["machinery"]?.maintFund ?? 0) / 1e3, 1));
  line("… taken by construction, k a day", (row) => f((row.goods["machinery"]?.constr ?? 0) / 1e3, 1));
  line("… world stock, M", (row) => f((row.goods["machinery"]?.stock ?? 0) / 1e6, 2));
  line("Construction materials made ÷ (used + taken)", (row) => {
    const good = row.goods["construction-materials"];
    return good === undefined ? "–" : f(ratio(good.prod, good.used + good.hh + good.constr));
  });
  for (const tag of ["USA", "GBR", "DEU"]) {
    line(`${tag} machinery price ÷ 1900; stock ÷ target`, (row) => `${f(row.prices[tag]?.["machinery"]?.p)}; ${f(row.prices[tag]?.["machinery"]?.cover)}`);
  }
  line("USA steel stock ÷ target", (row) => f(row.prices["USA"]?.["steel"]?.cover, 1));
  line("USA construction materials price ÷ 1900", (row) => f(row.prices["USA"]?.["construction-materials"]?.p));
  const groups: [string, string][] = [
    ["machine-works@WORLD", "World machine works"],
    ["steel-works@WORLD", "World steel works"],
    ["iron-mine@WORLD", "World iron mines"],
    ["copper-mine@WORLD", "World copper mines"],
    ["cement-and-brick-works@WORLD", "World cement and brick works"],
    ["steel-works@USA", "US steel works"],
  ];
  for (const [key, label] of groups) {
    line(`${label}: executed ÷ capacity`, (row) => f(ratio(row.bdef[key]?.exec, row.bdef[key]?.cap)));
    line(`… wages unpaid that day`, (row) => f(ratio(row.bdef[key]?.unpaid, row.bdef[key]?.obligation)));
    line(`… workers, k`, (row) => f((row.bdef[key]?.workers ?? 0) / 1e3, 0));
  }
  line("Producers' wages unpaid, last 30 days", (row) => `${f(100 * unpaid30(row.day))} %`);
  line("Household purchases ÷ funded, by value, without dwellings", (row) => `${f(100 * ratio(row.general.hhFill, row.general.hhFund), 1)} %`);
  line("Food (population-weighted)", (row) => f(row.general.food, 3));
  line("Hungry (food below 0.9), M", (row) => f(row.general.hungry / 1e6, 1));
  line("Population, M", (row) => f(row.general.pop / 1e6, 1));
  line("Deaths, ‰ a year (that day)", (row) => f(row.general.deaths === null ? null : (1000 * 365 * row.general.deaths) / row.general.pop, 1));
  lines.push("", "| Month-end (day) | Refinanced | Paid, bn RUSD | Chain refinanced | Orders | Cost, bn RUSD | Steel works R ≥ 1 | Mean ceiling |", "|---|---:|---:|---:|---:|---:|---:|---:|");
  for (const row of rows) {
    if (row.refinance === undefined && row.investment === undefined) continue;
    const steel = row.r?.["steel-works@WORLD"];
    lines.push(
      `| ${row.date} (${String(row.day)}) | ${String(row.refinance?.refinanced ?? "–")} | ${f((row.refinance?.paid ?? 0) / 1e9)} | ${String(row.refinance?.chainRefinanced ?? "–")} | ${String(row.investment?.ordered ?? "–")} | ${f((row.investment?.cost ?? 0) / 1e9)} | ${steel === undefined ? "–" : `${String(steel.rGe1)} of ${String(steel.n)}`} | ${steel === undefined ? "–" : f(steel.ceil / steel.n)} |`,
    );
  }
  lines.push("", "Why unpaid chain buildings were not refinanced (buildings; workers, k; unpaid that day, M RUSD):", "");
  for (const row of rows) {
    if (row.why === undefined) continue;
    const entries = Object.entries(row.why).sort((a, b) => b[1].workers - a[1].workers);
    if (entries.length === 0) continue;
    lines.push(`- ${row.date}: ${entries.map(([key, value]) => `${key} ${String(value.n)}; ${f(value.workers / 1e3, 1)}; ${f(value.unpaid / 1e6)}`).join(" · ")}`);
  }
  return `${lines.join("\n")}\n`;
}

function parseOptions(argv: readonly string[]): YearProbeOptions {
  const value = (name: string): string | undefined => {
    const at = argv.indexOf(name);
    return at >= 0 ? argv[at + 1] : undefined;
  };
  const days = Number(value("--days") ?? "365");
  const every = Number(value("--every") ?? "7");
  const seed = Number(value("--seed") ?? "20261023");
  const out = value("--out");
  if (!Number.isInteger(days) || days < 1 || days > 36_600) throw new RangeError("--days must be 1..36600");
  if (!Number.isInteger(every) || every < 1) throw new RangeError("--every must be a positive integer");
  if (!Number.isInteger(seed)) throw new RangeError("--seed must be an integer");
  if (out === undefined) throw new RangeError("--out <path prefix> is required");
  return { days, every, seed, out };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) runYearProbe(parseOptions(process.argv.slice(2)));
