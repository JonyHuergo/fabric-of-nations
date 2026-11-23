/**
 * S1 (brief, method step 2): the monthly flow of funds. Bench only: it reads the world
 * after a month's close and never changes it; nothing here is part of a simulation result.
 *
 * For each holder class it reports opening and closing designated cash, income by source
 * (the month's revenue accounts of the class, from the close's pre-close trial balance),
 * spending by use (the month's expense accounts) and the rest of the cash movement
 * (`otherRUSD`: closing − opening − income + spending, the movements that pass through
 * equity, capital or debt accounts: profit payouts, dwelling purchases, construction,
 * borrowing). The closing cash of all classes together must equal their opening cash plus
 * any cash the money system itself created; `cashCheck` reports it.
 *
 * Holder classes: households by stratum (blocks retired by mobility kept apart); buildings'
 * operating cash by owner (private or state) and sector; treasuries; every other country
 * account; every system account by subtype (suppliers, the mint, foreign accounts, sinks).
 *
 * It also reports, per month: the lower stratum's income by source and the share of
 * lower-stratum persons in blocks with no wage income in the month; labour force,
 * employment and vacancies by profession; staffing ceilings below 1 by sector; the net
 * people gained per profession by mobility and migration; the stock cover of each good in
 * days; the market × good pairs at a price bound.
 *
 * S1 F3: per institution its appropriations, its staff at the month's end and the posts the
 * next refresh will offer (sized to the means of the month just closed); the countries' means
 * shares; and the income-tax rates the countries have set.
 */

import {
  ACCOUNT_OWNER_KINDS,
  ACCOUNT_SUBTYPES,
  buildLabourWageTable,
  casualSupplyByMarket,
  CASH_SUBTYPES,
  INSTITUTION_KINDS,
  institutionFundingRUSDPerYear,
  institutionMeansShares,
  institutionStaff,
  measureLabourMarket,
  planInstitutionSlots,
  M3_PRICE_MAX_RATIO,
  M3_PRICE_MIN_RATIO,
  populationTotal,
  type EconomyDefinitions,
  type World,
} from "@century/sim";

export interface ClassFlows {
  openingCashRUSD: number;
  closingCashRUSD: number;
  incomeRUSD: Record<string, number>;
  spendingRUSD: Record<string, number>;
  otherRUSD: number;
}

export interface FlowOfFundsMonth {
  readonly periodEndDay: number;
  readonly classes: Record<string, ClassFlows>;
  /** Σ closing − Σ opening over every class; 0 when the money system created nothing. */
  readonly cashCheck: { readonly openingRUSD: number; readonly closingRUSD: number; readonly changeRUSD: number };
  readonly lowerStratum: {
    readonly persons: number;
    readonly incomeBySourceRUSD: Record<string, number>;
    readonly personsInBlocksWithoutWage: number;
  };
  readonly labour: readonly {
    readonly profession: string;
    readonly persons: number;
    /** Labour force, workers employed and jobs offered (the labour market's own measure). */
    readonly eligible: number;
    readonly employed: number;
    readonly offered: number;
    readonly netGainedByMobility: number;
  }[];
  /** S1 F3: per institution, RUSD a year and persons. */
  readonly institutions: Record<string, { readonly appropriatedRUSDPerYear: number; readonly staff: number; readonly postsNext: number }>;
  /** S1 F3: the countries' means shares (plan §12.3), from the month just closed. */
  readonly means: {
    readonly countries: number;
    readonly countriesBelowOne: number;
    /** Σ s × A ÷ Σ A over countries with appropriations. */
    readonly appropriationWeightedShare: number;
    readonly revenueRUSDPerYear: number;
    readonly drawdownRUSDPerYear: number;
    readonly committedRUSDPerYear: number;
    readonly appropriationsRUSDPerYear: number;
  };
  /** S1 F3 (Q49): the income-tax rates set, across countries. */
  readonly incomeTaxRate: { readonly mean: number; readonly max: number; readonly atLeast20Percent: number };
  readonly staffingCeilingsBySector: Record<string, { readonly buildings: number; readonly meanCeiling: number }>;
  readonly stockCoverDays: Record<string, number | null>;
  readonly pairsAtPriceBound: { readonly lower: number; readonly upper: number; readonly goods: Record<string, number> };
  /**
   * S1 F4: the owners' expansions at the month's end. Cumulative counts and spending (RUSD)
   * include the compacted history; a month's spending is the difference of two months.
   */
  readonly investment: {
    readonly live: number;
    readonly waitingByReason: Record<string, number>;
    readonly completed: number;
    readonly abandoned: number;
    readonly spentRUSD: number;
    readonly buildingLevels: number;
    readonly runsOfAYear: number;
  };
  /**
   * S1 F6b (plan §32.4, Q130): persons in casual work at the month's end (the idle town workers
   * of the lower stratum's wage professions, still counted as unemployed) and the markets they
   * work in. Their takings are the households' `casual-income` in `classes`.
   */
  readonly casualWork: { readonly workers: number; readonly markets: number };
}

/** The class of an account, or null for an account that holds no designated cash and no flow. */
function classOf(
  world: World,
  defs: EconomyDefinitions,
  ownerKind: string,
  ownerId: number,
  subtype: string,
  lookups: Lookups,
): string {
  switch (ownerKind) {
    case "popBlock": {
      const stratum = lookups.stratumOfBlock.get(ownerId);
      return stratum === undefined ? "households.retired-blocks" : `households.${stratum}`;
    }
    case "building": {
      const building = lookups.buildingById.get(ownerId);
      if (building === undefined) return "buildings.unknown";
      const sector = defs.buildings[building.definitionId]?.sector ?? "unknown";
      return `buildings.${building.ownerKind}.${sector}`;
    }
    case "country":
      return subtype === "treasury-cash" || subtype.endsWith("-revenue") || subtype.endsWith("-expense")
        ? "treasuries"
        : `countries.${subtype}`;
    default:
      void world;
      return `system.${subtype}`;
  }
}

interface Lookups {
  readonly stratumOfBlock: Map<number, string>;
  readonly buildingById: Map<number, { readonly definitionId: number; readonly ownerKind: string }>;
}

function lookupsOf(world: World, defs: EconomyDefinitions): Lookups {
  const stratumOfProfession = new Map(defs.professions.map((p) => [p.id, p.stratum]));
  return {
    stratumOfBlock: new Map(world.popBlocks.map((b) => [b.id, stratumOfProfession.get(b.professionId) ?? "unknown"])),
    buildingById: new Map(world.buildings.map((b) => [b.id, { definitionId: b.definitionId, ownerKind: b.ownerKind }])),
  };
}

const CASH = new Set<string>(CASH_SUBTYPES);

/** Designated cash by holder class now. */
export function cashByClass(world: World, defs: EconomyDefinitions): Record<string, number> {
  const lookups = lookupsOf(world, defs);
  const table = world.finance.accounts;
  const out: Record<string, number> = {};
  for (let i = 0; i < table.count; i += 1) {
    const subtype = ACCOUNT_SUBTYPES[table.subtype[i] ?? 0] ?? "unknown";
    if (!CASH.has(subtype)) continue;
    const ownerKind = ACCOUNT_OWNER_KINDS[table.ownerKind[i] ?? 0] ?? "system";
    const key = classOf(world, defs, ownerKind, table.ownerId[i] ?? 0, subtype, lookups);
    out[key] = (out[key] ?? 0) + (table.balance[i] ?? 0);
  }
  return out;
}

/**
 * One month's flow of funds, read right after the month's close. `openingCash` is
 * `cashByClass` taken after the previous close (or before the first day).
 */
export function flowOfFundsMonth(
  world: World,
  defs: EconomyDefinitions,
  openingCash: Record<string, number>,
): FlowOfFundsMonth {
  const summary = world.finance.periodSummaries.at(-1);
  if (summary === undefined) throw new RangeError("no closed period");
  const lookups = lookupsOf(world, defs);
  const table = world.finance.accounts;
  const classes: Record<string, ClassFlows> = {};
  const entry = (key: string): ClassFlows => {
    let flows = classes[key];
    if (flows === undefined) {
      flows = { openingCashRUSD: openingCash[key] ?? 0, closingCashRUSD: 0, incomeRUSD: {}, spendingRUSD: {}, otherRUSD: 0 };
      classes[key] = flows;
    }
    return flows;
  };
  for (const key of Object.keys(openingCash)) entry(key);

  const lowerIncome: Record<string, number> = {};
  const lowerWage = new Map<number, number>();
  for (let i = 0; i < table.count; i += 1) {
    const subtype = ACCOUNT_SUBTYPES[table.subtype[i] ?? 0] ?? "unknown";
    const ownerKind = ACCOUNT_OWNER_KINDS[table.ownerKind[i] ?? 0] ?? "system";
    const ownerId = table.ownerId[i] ?? 0;
    const key = classOf(world, defs, ownerKind, ownerId, subtype, lookups);
    if (CASH.has(subtype)) {
      entry(key).closingCashRUSD += table.balance[i] ?? 0;
      continue;
    }
    const isIncome = subtype.endsWith("-income") || subtype.endsWith("-revenue");
    const isSpending = subtype.endsWith("-expense");
    if (!isIncome && !isSpending) continue;
    const amount = summary.accountTotals[table.id[i] ?? 0] ?? 0;
    if (amount === 0) continue;
    const flows = entry(key);
    const bucket = isIncome ? flows.incomeRUSD : flows.spendingRUSD;
    bucket[subtype] = (bucket[subtype] ?? 0) + amount;
    if (key === "households.lower" && isIncome) {
      lowerIncome[subtype] = (lowerIncome[subtype] ?? 0) + amount;
      if (subtype === "wage-income") lowerWage.set(ownerId, (lowerWage.get(ownerId) ?? 0) + amount);
    }
  }
  let opening = 0;
  let closing = 0;
  for (const flows of Object.values(classes)) {
    const income = Object.values(flows.incomeRUSD).reduce((a, b) => a + b, 0);
    const spending = Object.values(flows.spendingRUSD).reduce((a, b) => a + b, 0);
    flows.otherRUSD = flows.closingCashRUSD - flows.openingCashRUSD - income + spending;
    opening += flows.openingCashRUSD;
    closing += flows.closingCashRUSD;
  }

  let lowerPersons = 0;
  let withoutWage = 0;
  const personsByProfession = new Map<number, number>();
  for (const block of world.popBlocks) {
    const persons = populationTotal(block);
    personsByProfession.set(block.professionId, (personsByProfession.get(block.professionId) ?? 0) + persons);
    if (lookups.stratumOfBlock.get(block.id) !== "lower") continue;
    lowerPersons += persons;
    if (!((lowerWage.get(block.id) ?? 0) > 0)) withoutWage += persons;
  }
  const lastMobility = world.labourMarket.history.at(-1);
  const meansByCountry = institutionMeansShares(world, defs);
  const plan = planInstitutionSlots(world, defs, buildLabourWageTable(world, defs), world.dayIndex, meansByCountry);
  const measured = measureLabourMarket(world, defs, plan);
  const eligible = new Float64Array(measured.professionCount);
  const employed = new Float64Array(measured.professionCount);
  const offered = new Float64Array(measured.professionCount);
  for (const counts of measured.byMarket.values()) {
    for (let id = 0; id < measured.professionCount; id += 1) {
      eligible[id] = (eligible[id] ?? 0) + (counts.eligible[id] ?? 0);
      employed[id] = (employed[id] ?? 0) + (counts.employed[id] ?? 0);
      offered[id] = (offered[id] ?? 0) + (counts.offered[id] ?? 0);
    }
  }
  const labour = defs.professions.map((p) => ({
    profession: p.key,
    persons: personsByProfession.get(p.id) ?? 0,
    eligible: eligible[p.id] ?? 0,
    employed: employed[p.id] ?? 0,
    offered: offered[p.id] ?? 0,
    netGainedByMobility: lastMobility?.netByProfession[p.id] ?? 0,
  }));
  const institutions: Record<string, { appropriatedRUSDPerYear: number; staff: number; postsNext: number }> = {};
  for (const kind of INSTITUTION_KINDS) {
    let appropriated = 0;
    let staff = 0;
    let posts = 0;
    for (const country of world.countries) {
      appropriated += institutionFundingRUSDPerYear(world, defs, country, kind);
      staff += institutionStaff(world, country.id, kind);
      posts += plan.byCountry.get(country.id)?.get(kind)?.slots ?? 0;
    }
    institutions[kind] = { appropriatedRUSDPerYear: appropriated, staff, postsNext: posts };
  }
  let countries = 0;
  let below = 0;
  let weighted = 0;
  let revenue = 0;
  let drawdown = 0;
  let committed = 0;
  let appropriations = 0;
  for (const means of meansByCountry.values()) {
    if (!(means.appropriationsRUSDPerYear > 0)) continue;
    countries += 1;
    if (means.share < 1) below += 1;
    weighted += means.share * means.appropriationsRUSDPerYear;
    revenue += means.revenueRUSDPerYear ?? 0;
    drawdown += means.drawdownRUSDPerYear;
    committed += means.committedRUSDPerYear;
    appropriations += means.appropriationsRUSDPerYear;
  }
  const rates = world.countries.map((country) => country.fiscal.incomeTaxRate);

  const ceilings: Record<string, { buildings: number; sum: number }> = {};
  for (const ceiling of world.labourMarket.staffingCeilings) {
    const building = lookups.buildingById.get(ceiling.buildingId);
    const sector = building === undefined ? "unknown" : (defs.buildings[building.definitionId]?.sector ?? "unknown");
    const e = ceilings[sector] ?? { buildings: 0, sum: 0 };
    e.buildings += 1;
    e.sum += ceiling.ceiling;
    ceilings[sector] = e;
  }
  const staffingCeilingsBySector: Record<string, { buildings: number; meanCeiling: number }> = {};
  for (const [sector, e] of Object.entries(ceilings)) {
    staffingCeilingsBySector[sector] = { buildings: e.buildings, meanCeiling: e.buildings > 0 ? e.sum / e.buildings : 1 };
  }

  return {
    periodEndDay: summary.periodEndDay,
    classes,
    cashCheck: { openingRUSD: opening, closingRUSD: closing, changeRUSD: closing - opening },
    lowerStratum: { persons: lowerPersons, incomeBySourceRUSD: lowerIncome, personsInBlocksWithoutWage: withoutWage },
    labour,
    institutions,
    means: {
      countries,
      countriesBelowOne: below,
      appropriationWeightedShare: appropriations > 0 ? weighted / appropriations : 1,
      revenueRUSDPerYear: revenue,
      drawdownRUSDPerYear: drawdown,
      committedRUSDPerYear: committed,
      appropriationsRUSDPerYear: appropriations,
    },
    incomeTaxRate: {
      mean: rates.length > 0 ? rates.reduce((a, b) => a + b, 0) / rates.length : 0,
      max: rates.length > 0 ? Math.max(...rates) : 0,
      atLeast20Percent: rates.filter((rate) => rate >= 0.2).length,
    },
    staffingCeilingsBySector,
    stockCoverDays: {},
    pairsAtPriceBound: pairsAtBound(world, defs),
    investment: investmentOf(world),
    casualWork: casualWorkOf(world, defs),
  };
}

/** S1 F6b: the persons in casual work and their markets (bench only). */
function casualWorkOf(world: World, defs: EconomyDefinitions): FlowOfFundsMonth["casualWork"] {
  const goods = ["commerce", "transport-services"].map((key) => defs.goods.find((good) => good.key === key)?.id ?? -1).filter((id) => id >= 0);
  const supply = casualSupplyByMarket(world, defs, goods);
  let workers = 0;
  for (const entry of supply.values()) for (const share of entry.workers) workers += share;
  return { workers, markets: supply.size };
}

/** S1 F4: the expansions' state (bench only). */
function investmentOf(world: World): FlowOfFundsMonth["investment"] {
  let live = 0;
  let completed = 0;
  let abandoned = 0;
  let spent = 0;
  const waitingByReason: Record<string, number> = {};
  for (const aggregate of world.construction.history) {
    completed += aggregate.expansionsCompleted;
    abandoned += aggregate.expansionsAbandoned;
    spent += aggregate.expansionSpentRUSD;
  }
  for (const project of world.construction.projects) {
    if (project.kind !== "expansion") continue;
    spent += project.spentRUSD + project.materialsSpentRUSD;
    if (project.status === "completed") completed += 1;
    else if (project.status === "cancelled") abandoned += 1;
    else {
      live += 1;
      if (project.status === "waiting") {
        const reason = project.blockedReason ?? "none";
        waitingByReason[reason] = (waitingByReason[reason] ?? 0) + 1;
      }
    }
  }
  let levels = 0;
  for (const building of world.buildings) levels += building.level;
  const runsOfAYear = world.construction.profitRuns.filter((run) => run.months >= 12).length;
  return { live, waitingByReason, completed, abandoned, spentRUSD: spent, buildingLevels: levels, runsOfAYear };
}

function pairsAtBound(world: World, defs: EconomyDefinitions): FlowOfFundsMonth["pairsAtPriceBound"] {
  let lower = 0;
  let upper = 0;
  const goods: Record<string, number> = {};
  for (const market of world.markets) {
    for (const good of defs.goods) {
      const price = market.priceRUSD[good.id] ?? 0;
      const atLower = price <= good.basePrice1900RUSD * M3_PRICE_MIN_RATIO * (1 + 1e-9);
      const atUpper = price >= good.basePrice1900RUSD * M3_PRICE_MAX_RATIO * (1 - 1e-9);
      if (atLower) lower += 1;
      if (atUpper) upper += 1;
      if (atLower || atUpper) goods[good.key] = (goods[good.key] ?? 0) + 1;
    }
  }
  return { lower, upper, goods };
}

/**
 * Stock cover in days: the world stock of each good at the close divided by its mean daily
 * use (household purchases and use as an input) over the month. `use` is summed by the
 * caller from the month's market inventory flows.
 */
export function stockCoverDays(
  world: World,
  defs: EconomyDefinitions,
  useByGood: Float64Array,
  days: number,
): Record<string, number | null> {
  const stock = new Float64Array(defs.goods.length);
  for (const market of world.markets) {
    const lots = market.stockLots;
    for (let i = 0; i < lots.count; i += 1) {
      const g = lots.good[i] ?? 0;
      stock[g] = (stock[g] ?? 0) + (lots.quantity[i] ?? 0);
    }
  }
  const out: Record<string, number | null> = {};
  for (const good of defs.goods) {
    const use = (useByGood[good.id] ?? 0) / Math.max(1, days);
    out[good.key] = use > 0 ? (stock[good.id] ?? 0) / use : null;
  }
  return out;
}

/**
 * Cash moved by each phase of the day, per holder class (bench only). Called through the
 * tick context's `phaseObserver`, which names a phase as it begins: the change of every
 * class's cash between two calls is the cash the earlier phase moved. Entries in kind
 * (peasants' own consumption, booked as revenue and as a wage without cash) move no cash
 * and do not appear. `take()` returns the month's totals and starts a new month.
 */
export interface PhaseCashTracker {
  readonly observe: (phase: string) => void;
  readonly take: () => Record<string, Record<string, number>>;
}

export function createPhaseCashTracker(world: World, defs: EconomyDefinitions): PhaseCashTracker {
  let accountCount = -1;
  let blockCount = -1;
  let positions = new Int32Array(0);
  let classOfPosition = new Int32Array(0);
  const classNames: string[] = [];
  const classIndex = new Map<string, number>();
  let last: Float64Array = new Float64Array(0);
  let byPhase = new Map<string, Float64Array>();
  let phase = "start";

  const indexOf = (name: string): number => {
    let i = classIndex.get(name);
    if (i === undefined) {
      i = classNames.length;
      classNames.push(name);
      classIndex.set(name, i);
    }
    return i;
  };
  const rebuild = (): void => {
    const table = world.finance.accounts;
    const lookups = lookupsOf(world, defs);
    const list: number[] = [];
    const classes: number[] = [];
    for (let p = 0; p < table.count; p += 1) {
      const subtype = ACCOUNT_SUBTYPES[table.subtype[p] ?? 0] ?? "unknown";
      if (!CASH.has(subtype)) continue;
      const ownerKind = ACCOUNT_OWNER_KINDS[table.ownerKind[p] ?? 0] ?? "system";
      list.push(p);
      classes.push(indexOf(classOf(world, defs, ownerKind, table.ownerId[p] ?? 0, subtype, lookups)));
    }
    positions = Int32Array.from(list);
    classOfPosition = Int32Array.from(classes);
    accountCount = table.count;
    blockCount = world.popBlocks.length;
  };
  const sums = (): Float64Array => {
    const table = world.finance.accounts;
    if (table.count !== accountCount || world.popBlocks.length !== blockCount) rebuild();
    const out = new Float64Array(classNames.length);
    for (let k = 0; k < positions.length; k += 1) {
      const c = classOfPosition[k] ?? 0;
      out[c] = (out[c] ?? 0) + (table.balance[positions[k] ?? 0] ?? 0);
    }
    return out;
  };
  last = sums();
  return {
    observe: (next: string): void => {
      const now = sums();
      let acc = byPhase.get(phase);
      if (acc === undefined || acc.length < now.length) {
        const grown = new Float64Array(now.length);
        if (acc !== undefined) grown.set(acc);
        acc = grown;
        byPhase.set(phase, acc);
      }
      for (let c = 0; c < now.length; c += 1) acc[c] = (acc[c] ?? 0) + (now[c] ?? 0) - (last[c] ?? 0);
      last = now;
      phase = next;
    },
    take: (): Record<string, Record<string, number>> => {
      const out: Record<string, Record<string, number>> = {};
      for (const [name, acc] of byPhase) {
        for (let c = 0; c < acc.length; c += 1) {
          const amount = acc[c] ?? 0;
          if (Math.abs(amount) < 0.005) continue;
          const key = classNames[c] ?? String(c);
          const row = out[key] ?? {};
          row[name] = amount;
          out[key] = row;
        }
      }
      byPhase = new Map();
      return out;
    },
  };
}
