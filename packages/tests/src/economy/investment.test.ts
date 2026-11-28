/**
 * S1 F4 (plan §30, Q105 to Q112): private investment. An owner whose building has been
 * profitable for a year, is staffed to its ceiling and sells what it makes orders one more
 * level through the construction system, paid from the owner's household cash above its
 * reserve; the project buys materials and pays wages from that cash; on completion the
 * building's level rises by one.
 *
 * The small M3 economy: one country, one province, every building private and owned by the
 * capitalists' block (3). The workshop (building 6) is made fully staffed by its 500 clerks.
 */

import {
  EXPANSION_ABANDON_DAYS,
  EXPANSION_BUILD_DAYS,
  EXPANSION_PROFITABLE_MONTHS,
  applyCountryAction,
  asRusdPerCurrencyUnit,
  buildProvinceOwnerMap,
  constructionIdleWorkersAll,
  constructionMaterialsReady,
  createEconomyWorld,
  createReserveMeasure,
  designatedCashTotal,
  deserializeWorld,
  expansionCostRUSD,
  hashWorld,
  listAccounts,
  openingProfitRuns,
  orderExpansions,
  postJournalBatch,
  runConstructionPhase,
  runOpeningInvestment,
  serializeWorld,
  tick,
  updateProfitRuns,
  validateCountryAction,
  type ConstructionProject,
  type EconomyScenarioDef,
  type ProfitDistributionResult,
  type TickContext,
  type World,
} from "@century/sim";
import { buildSimulationSnapshot } from "@century/sim-worker/snapshot";
import { loadM3SmallEconomy, loadM5Sample } from "../fixtures/smallWorlds.js";

const SEED = 20_261_023;
const COUNTRY = 0;
const OWNER_BLOCK = 3;
const WORKSHOP = 6;
const MILL = 5;
const CLERKS = 2;

interface Fixture {
  readonly scenario: EconomyScenarioDef;
  readonly world: World;
  readonly context: TickContext;
}

function fixture(ownerSavingsRUSD = 1_000_000): Fixture {
  const scenario = loadM3SmallEconomy();
  scenario.countries = [
    {
      id: COUNTRY,
      tag: "TST",
      name: "Test Country",
      monetary: { kind: "own", currencyId: 0 },
      provinceIds: [0],
      treasuryAccountId: 1000,
      initialTreasuryCashRUSD: 100_000,
      fiscal: { incomeTaxRate: 0.1, welfareBudgetRUSDPerYear: 0 },
    },
  ];
  scenario.currencies = [{ id: 0, key: "tst", name: "Test Currency", issuer: { kind: "country", countryId: COUNTRY } }];
  scenario.currencyValuations = [
    { currencyId: 0, status: "specified", rusdPerUnit: asRusdPerCurrencyUnit(1), setOnDay: 0, source: "scenario" },
  ];
  scenario.profitDistribution = { enabled: true, privatePayoutRate: 0.5, stateRemittanceRate: 1 };
  scenario.playerCountryId = COUNTRY;
  // The workshop's jobs are the 500 clerks the fixture employs there, so it is fully staffed.
  const workshop = scenario.definitions.buildings.find((definition) => definition.id === WORKSHOP)!;
  workshop.jobs = [{ professionId: CLERKS, workersPerThroughputUnit: 500 }];
  // The textile mill has no jobs, so it is "fully staffed" too (a second candidate).
  const mill = scenario.definitions.buildings.find((definition) => definition.id === MILL)!;
  mill.jobs = [];
  const owner = scenario.population.popBlocks.find((block) => block.id === OWNER_BLOCK)!;
  owner.initialSavingsRUSD = ownerSavingsRUSD;
  const world = createEconomyWorld(scenario, { seed: SEED });
  const context: TickContext = {
    population: { definitions: scenario.population.definitions },
    economy: { definitions: scenario.definitions },
  };
  return { scenario, world, context };
}

function balance(world: World, ownerKind: "country" | "building" | "popBlock", ownerId: number, subtype: string): number {
  const account = listAccounts(world.finance.accounts).find(
    (entry) => entry.ownerKind === ownerKind && entry.ownerId === ownerId && entry.subtype === subtype,
  );
  if (account === undefined) throw new Error(`missing ${ownerKind} ${String(ownerId)} ${subtype}`);
  return account.balanceRUSD;
}

/** A run of `months` profitable months worth `monthlyNet` each, for each building given. */
function giveRuns(world: World, entries: readonly (readonly [number, number, number])[]): void {
  world.construction = {
    ...world.construction,
    profitRuns: entries
      .map(([buildingId, months, monthlyNet]) => ({ buildingId, months, netSumRUSD: months * monthlyNet }))
      .sort((left, right) => left.buildingId - right.buildingId),
  };
}

/** The owner block's reserve on day 0 (savings do not move it: it is 30 days of its planned spending, Q139). */
function reserveOfOwner(f: Fixture): number {
  return createReserveMeasure(f.world, f.scenario.definitions, f.scenario.population.definitions, f.world.dayIndex)(OWNER_BLOCK)!;
}

function order(f: Fixture) {
  return orderExpansions(f.world, f.scenario.definitions, f.scenario.population.definitions, f.world.dayIndex);
}

function expansions(world: World): ConstructionProject[] {
  return world.construction.projects.filter((project) => project.kind === "expansion");
}

function profitResult(rows: readonly { buildingId: number; ownerKind: "private" | "state"; net: number }[]): ProfitDistributionResult {
  return {
    applied: true,
    dayIndex: 30,
    periodEndDay: 30,
    buildings: rows.map((row) => ({
      buildingId: row.buildingId,
      ownerKind: row.ownerKind,
      ownerId: OWNER_BLOCK,
      periodNetRUSD: row.net,
      retainedProfitBeforeRUSD: 0,
      retainedProfitAfterRUSD: 0,
      distributableRUSD: 0,
      distributedRUSD: 0,
      retainedRUSD: 0,
    })),
    totalPrivateDistributionRUSD: 0,
    totalStateRemittanceRUSD: 0,
    totalRetainedRUSD: 0,
    postingIds: [],
  };
}

describe("S1 F4: the run of profitable months (rule 1)", () => {
  test("a positive month adds one month and its net; a month at a loss ends the run; state buildings keep none", () => {
    const { world } = fixture();
    updateProfitRuns(world, profitResult([
      { buildingId: 1, ownerKind: "private", net: 10 },
      { buildingId: 2, ownerKind: "private", net: -5 },
      { buildingId: 3, ownerKind: "state", net: 7 },
    ]));
    expect(world.construction.profitRuns).toEqual([{ buildingId: 1, months: 1, netSumRUSD: 10 }]);
    for (let month = 0; month < 11; month += 1) {
      updateProfitRuns(world, profitResult([{ buildingId: 1, ownerKind: "private", net: 20 }]));
    }
    expect(world.construction.profitRuns).toEqual([{ buildingId: 1, months: 12, netSumRUSD: 230 }]);
    updateProfitRuns(world, profitResult([{ buildingId: 1, ownerKind: "private", net: 0 }]));
    expect(world.construction.profitRuns).toEqual([]);
  });
});

describe("S1 F4: the order (rule 2)", () => {
  test("a building profitable for a year, fully staffed, at full output, whose owner can pay, orders one level", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, EXPANSION_PROFITABLE_MONTHS, 100]]);
    const result = order(f);
    expect(result.ordered).toBe(1);
    const [project] = expansions(f.world);
    const definition = f.scenario.definitions.buildings.find((entry) => entry.id === WORKSHOP)!;
    expect(project).toMatchObject({
      kind: "expansion",
      buildingId: WORKSHOP,
      countryId: COUNTRY,
      status: "authorized",
      totalCostRUSD: definition.constructionCostRUSD,
      workingCapitalRUSD: 0,
      spentRUSD: 0,
      lastProgressDay: null,
    });
    expect(project?.materials.map((material) => [material.goodId, material.requiredQuantity])).toEqual(
      definition.constructionMaterials.map((material) => [material.goodId, material.quantity]),
    );
    expect(result.orderedCostRUSD).toBeCloseTo(expansionCostRUSD(definition, f.world.markets[0]!)!, 9);
  });

  test("a run a month short, a month well below full output, a ceiling below 1, a low return or a live expansion: no order", () => {
    const cases: ((f: Fixture) => void)[] = [
      (f) => giveRuns(f.world, [[WORKSHOP, EXPANSION_PROFITABLE_MONTHS - 1, 100]]),
      (f) => {
        giveRuns(f.world, [[WORKSHOP, 12, 100]]);
        // ū = 1 − 9 ÷ 30 = 0.7, below EXPANSION_MIN_UTILISATION (0.8): the stock cover held it back.
        f.world.labourMarket.utilisationDays = 30;
        f.world.labourMarket.utilisationShortfall = [{ buildingId: WORKSHOP, shortfall: 9 }];
      },
      (f) => {
        giveRuns(f.world, [[WORKSHOP, 12, 100]]);
        f.world.labourMarket.staffingCeilings = [{ buildingId: WORKSHOP, ceiling: 0.5 }];
      },
      (f) => {
        // 12 × 10 RUSD a year on a level costing about 3,500: under 5 %.
        giveRuns(f.world, [[WORKSHOP, 12, 10]]);
      },
      (f) => {
        giveRuns(f.world, [[WORKSHOP, 12, 100]]);
        order(f);
      },
    ];
    for (const [caseIndex, arrange] of cases.entries()) {
      const f = fixture();
      arrange(f);
      const before = expansions(f.world).length;
      const result = order(f);
      expect({ caseIndex, ordered: result.ordered }).toEqual({ caseIndex, ordered: 0 });
      expect(expansions(f.world).length).toBe(before);
    }
  });

  test("an owner whose cash above its reserve is short of the cost, or of the cost plus its unpaid expansions, orders nothing", () => {
    const probe = fixture();
    const reserve = reserveOfOwner(probe);
    const definition = (id: number) => probe.scenario.definitions.buildings.find((entry) => entry.id === id)!;
    const millCost = expansionCostRUSD(definition(MILL), probe.world.markets[0]!)!;
    const workshopCost = expansionCostRUSD(definition(WORKSHOP), probe.world.markets[0]!)!;
    const poor = fixture(reserve + workshopCost * 0.9);
    giveRuns(poor.world, [[WORKSHOP, 12, 100]]);
    expect(order(poor).ordered).toBe(0);
    const enough = fixture(reserve + workshopCost * 1.1);
    giveRuns(enough.world, [[WORKSHOP, 12, 100]]);
    expect(order(enough).ordered).toBe(1);

    // Enough for one level, not two: the mill's live expansion leaves too little for the workshop.
    const f = fixture(reserve + Math.max(millCost, workshopCost) * 1.5);
    giveRuns(f.world, [[MILL, 12, 1_000]]);
    expect(order(f).ordered).toBe(1);
    giveRuns(f.world, [[WORKSHOP, 12, 1_000]]);
    expect(order(f).ordered).toBe(0);
  });

  test("one owner's candidates are taken by expected return, highest first", () => {
    const probe = fixture();
    const definitions = probe.scenario.definitions.buildings;
    const cost = (id: number) => expansionCostRUSD(definitions.find((entry) => entry.id === id)!, probe.world.markets[0]!)!;
    // Cash for one of the two; the mill earns more per RUSD of cost.
    const f = fixture(reserveOfOwner(probe) + Math.max(cost(MILL), cost(WORKSHOP)) * 1.5);
    giveRuns(f.world, [
      [WORKSHOP, 12, cost(WORKSHOP) * 0.01],
      [MILL, 12, cost(MILL) * 0.02],
    ]);
    expect(order(f).ordered).toBe(1);
    expect(expansions(f.world).map((project) => project.buildingId)).toEqual([MILL]);
  });
});

describe("S1 F4: the expansion's money and its completion", () => {
  test("the owner pays exactly the wages and materials, designated cash is unchanged, the level rises by one", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const [ordered] = expansions(f.world);
    const projectId = ordered!.id;
    const levelBefore = f.world.buildings.find((building) => building.id === WORKSHOP)!.level;
    const accounts = listAccounts(f.world.finance.accounts);
    const ownerCashId = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === OWNER_BLOCK && entry.subtype === "household-cash")!.id;
    const ownerEquityId = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === OWNER_BLOCK && entry.subtype === "owner-equity")!.id;
    const cashBefore = designatedCashTotal(f.world.finance);
    let completedOn: number | null = null;
    // S1 §42 B1: the opening's orders of day 0 add the owner's other expansions, so the day's totals
    // are checked against what every live expansion paid (the workshop's among them).
    const paidSoFar = () => new Map(expansions(f.world).map((project) => [project.id, project.spentRUSD + project.materialsSpentRUSD]));
    for (let day = 0; day < EXPANSION_BUILD_DAYS + 40 && completedOn === null; day += 1) {
      const before = f.world.construction.projects.find((project) => project.id === projectId)!;
      const spentBeforeAll = paidSoFar();
      const result = tick(f.world, f.context);
      const construction = result.economy?.construction;
      const after = f.world.construction.projects.find((project) => project.id === projectId);
      if (after === undefined) throw new Error("the expansion was compacted before completing");
      let paid = 0;
      for (const [id, total] of paidSoFar()) paid += total - (spentBeforeAll.get(id) ?? 0);
      expect(construction?.expansionSpentRUSD ?? 0).toBeCloseTo(paid, 6);
      expect(construction?.investedByBlock.get(OWNER_BLOCK) ?? 0).toBeCloseTo(paid, 6);
      // The day's expansion postings take exactly that from the owner's cash, against its equity.
      const ids = new Set(construction?.postingIds ?? []);
      let fromOwnerCash = 0;
      let againstEquity = 0;
      for (const posting of f.world.finance.postings) {
        if (!ids.has(posting.id)) continue;
        if (posting.transactionKind !== "expansion-wage" && posting.transactionKind !== "expansion-material-purchase") continue;
        for (const line of posting.lines) {
          if (line.accountId === ownerCashId && line.side === "credit") fromOwnerCash += line.amountRUSD;
          if (line.accountId === ownerEquityId && line.side === "debit") againstEquity += line.amountRUSD;
        }
      }
      expect(fromOwnerCash).toBeCloseTo(paid, 6);
      expect(againstEquity).toBeCloseTo(paid, 6);
      expect(designatedCashTotal(f.world.finance)).toBeCloseTo(cashBefore, 4);
      // A day's wages are at most the labour cost ÷ the build days.
      expect(after.spentRUSD - before.spentRUSD).toBeLessThanOrEqual(after.totalCostRUSD / EXPANSION_BUILD_DAYS + 1e-9);
      if (after.status === "completed") completedOn = f.world.dayIndex;
    }
    const project = f.world.construction.projects.find((entry) => entry.id === projectId)!;
    expect(project.status).toBe("completed");
    // About a year: 365 days of wages from the first project day, the materials arriving with them (Q114).
    expect(completedOn).toBeGreaterThanOrEqual(EXPANSION_BUILD_DAYS);
    expect(completedOn).toBeLessThanOrEqual(EXPANSION_BUILD_DAYS + 5);
    expect(f.world.buildings.find((building) => building.id === WORKSHOP)!.level).toBe(levelBefore + 1);
    expect(project.spentRUSD).toBe(project.totalCostRUSD);
    expect(project.materialsSpentRUSD).toBeGreaterThan(0);
    // The run of the expanded building ended at completion (it may have restarted since).
    const run = f.world.construction.profitRuns.find((entry) => entry.buildingId === WORKSHOP);
    expect(run === undefined || run.months <= 2).toBe(true);
  });

  test("with idle labour to spare, a day's wages are the labour cost ÷ the build days", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const projectId = expansions(f.world)[0]!.id;
    const project = () => f.world.construction.projects.find((entry) => entry.id === projectId)!;
    // Day 1 buys the materials (and pays the first wages once they are in).
    for (let day = 0; day < 3; day += 1) tick(f.world, f.context);
    const before = project().spentRUSD;
    tick(f.world, f.context);
    expect(project().spentRUSD - before).toBeCloseTo(project().totalCostRUSD / EXPANSION_BUILD_DAYS, 9);
    expect(project().lastWorkers).toBeGreaterThan(0);
  });

  test("an expansion whose owner cannot pay waits, and after the abandonment period ends with nothing written off", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const projectId = expansions(f.world)[0]!.id;
    // The owner's cash leaves (a migration transfer to the clerks' block), so nothing can be paid.
    const accounts = listAccounts(f.world.finance.accounts);
    const ownerCash = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === OWNER_BLOCK && entry.subtype === "household-cash")!;
    const clerksCash = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === CLERKS && entry.subtype === "household-cash")!;
    postJournalBatch(f.world.finance, f.world.dayIndex, [
      {
        transactionKind: "migration-transfer",
        lines: [
          { accountId: clerksCash.id, side: "debit", amountRUSD: ownerCash.balanceRUSD },
          { accountId: ownerCash.id, side: "credit", amountRUSD: ownerCash.balanceRUSD },
        ],
        sourceEntityId: OWNER_BLOCK,
        targetEntityId: CLERKS,
      },
    ]);
    const writtenOff = () => balance(f.world, "country", COUNTRY, "owner-equity");
    const equityBefore = writtenOff();
    const phase = (day: number) => {
      f.world.dayIndex = day;
      return runConstructionPhase(f.world, f.scenario.definitions, day, undefined, { validateWorld: false });
    };
    const authorized = expansions(f.world)[0]!.authorizedDay;
    const waiting = phase(authorized + 1).projects.find((entry) => entry.projectId === projectId);
    expect(waiting).toMatchObject({ status: "waiting", blockedReason: "funds" });
    expect(phase(authorized + EXPANSION_ABANDON_DAYS - 1).projects.find((entry) => entry.projectId === projectId)?.status).toBe("waiting");
    expect(phase(authorized + EXPANSION_ABANDON_DAYS).projects.find((entry) => entry.projectId === projectId)?.status).toBe("cancelled");
    expect(writtenOff()).toBe(equityBefore);
  });

  test("S1 §41 (H3): an expansion pays only from its owner's cash above the owner's reserve", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const projectId = expansions(f.world)[0]!.id;
    // The owner keeps its reserve and nothing more: the rest leaves (a migration transfer to the
    // clerks' block).
    const accounts = listAccounts(f.world.finance.accounts);
    const ownerCash = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === OWNER_BLOCK && entry.subtype === "household-cash")!;
    const clerksCash = accounts.find((entry) => entry.ownerKind === "popBlock" && entry.ownerId === CLERKS && entry.subtype === "household-cash")!;
    const reserve = reserveOfOwner(f);
    const excess = ownerCash.balanceRUSD - reserve;
    expect(reserve).toBeGreaterThan(0);
    expect(excess).toBeGreaterThan(0);
    postJournalBatch(f.world.finance, f.world.dayIndex, [
      {
        transactionKind: "migration-transfer",
        lines: [
          { accountId: clerksCash.id, side: "debit", amountRUSD: excess },
          { accountId: ownerCash.id, side: "credit", amountRUSD: excess },
        ],
        sourceEntityId: OWNER_BLOCK,
        targetEntityId: CLERKS,
      },
    ]);
    const phase = (day: number, population: boolean) => {
      f.world.dayIndex = day;
      return runConstructionPhase(f.world, f.scenario.definitions, day, undefined, {
        validateWorld: false,
        ...(population ? { population: f.scenario.population.definitions } : {}),
      });
    };
    const cash = () => balance(f.world, "popBlock", OWNER_BLOCK, "household-cash");
    const kept = cash();
    const authorized = expansions(f.world)[0]!.authorizedDay;
    // With the owners' reserves (the integrated day): nothing is paid, the project waits for funds.
    const waiting = phase(authorized + 1, true).projects.find((entry) => entry.projectId === projectId);
    expect(waiting).toMatchObject({ status: "waiting", blockedReason: "funds" });
    expect(cash()).toBe(kept);
    // The mechanics alone (no population definitions): the same project pays from the reserve.
    phase(authorized + 2, false);
    expect(cash()).toBeLessThan(kept);
  });
});

describe("S1 F4 (Q114, E23): an expansion buys its materials at the pace of its wages", () => {
  /** One ordered expansion of the workshop, and a reader of its live record. */
  function ordered(f: Fixture) {
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const projectId = expansions(f.world)[0]!.id;
    return () => f.world.construction.projects.find((entry) => entry.id === projectId)!;
  }

  test("a day's purchase of each material is at most its quantity ÷ the build days", () => {
    const f = fixture();
    const project = ordered(f);
    for (let day = 0; day < 20; day += 1) {
      const before = new Map(project().materials.map((material) => [material.goodId, material.deliveredQuantity]));
      tick(f.world, f.context);
      for (const material of project().materials) {
        const bought = material.deliveredQuantity - before.get(material.goodId)!;
        expect(bought).toBeLessThanOrEqual((material.requiredQuantity / EXPANSION_BUILD_DAYS) * (1 + 1e-12));
      }
    }
    // Twenty days in, each material is part-delivered: it was bought, and not all at once.
    for (const material of project().materials) {
      expect(material.deliveredQuantity).toBeGreaterThan(0);
      expect(material.deliveredQuantity).toBeLessThan(material.requiredQuantity * (21 / EXPANSION_BUILD_DAYS));
    }
  });

  test("it pays wages on a day when its materials are not yet complete", () => {
    const f = fixture();
    const project = ordered(f);
    // The order day runs no project; the next day is its first.
    for (let day = 0; day < 3 && project().startedDay === null; day += 1) tick(f.world, f.context);
    const first = project();
    expect(first.startedDay).not.toBeNull();
    expect(constructionMaterialsReady(first)).toBe(false);
    expect(first.status).toBe("active");
    expect(first.blockedReason).toBeNull();
    expect(first.lastWorkers).toBeGreaterThan(0);
    expect(first.spentRUSD).toBeCloseTo(first.totalCostRUSD / EXPANSION_BUILD_DAYS, 9);
    for (const material of first.materials) {
      expect(material.deliveredQuantity).toBeCloseTo(material.requiredQuantity / EXPANSION_BUILD_DAYS, 12);
    }
  });

  test("over the build year its materials complete and it finishes in about the build days", () => {
    const f = fixture();
    const project = ordered(f);
    let completedOn: number | null = null;
    let lastIncompleteDay: number | null = null;
    for (let day = 0; day < EXPANSION_BUILD_DAYS + 40 && completedOn === null; day += 1) {
      tick(f.world, f.context);
      if (!constructionMaterialsReady(project())) lastIncompleteDay = f.world.dayIndex;
      if (project().status === "completed") completedOn = f.world.dayIndex;
    }
    const done = project();
    expect(done.status).toBe("completed");
    expect(constructionMaterialsReady(done)).toBe(true);
    expect(done.spentRUSD).toBe(done.totalCostRUSD);
    // The materials were still arriving in the build year's last weeks, not bought at the start.
    expect(lastIncompleteDay).toBeGreaterThanOrEqual(EXPANSION_BUILD_DAYS - 2);
    expect(completedOn).toBeGreaterThanOrEqual(EXPANSION_BUILD_DAYS);
    expect(completedOn).toBeLessThanOrEqual(EXPANSION_BUILD_DAYS + 3);
  });

  test("a public project in the same phase still buys all its materials first", () => {
    const f = fixture();
    const expansion = ordered(f);
    const action = {
      kind: "start-construction",
      countryId: COUNTRY,
      dayIndex: f.world.dayIndex,
      source: "player",
      provinceId: 0,
      definitionId: 0,
    } as const;
    const validation = validateCountryAction(f.world, action, f.scenario.definitions);
    if (!validation.valid) throw new Error(validation.errors.join("; "));
    const publicId = applyCountryAction(f.world, action, f.scenario.definitions).constructionProject!.id;
    const publicProject = () => f.world.construction.projects.find((entry) => entry.id === publicId)!;
    expect(publicProject().kind).toBe("public");
    expect(publicProject().materials.length).toBeGreaterThan(0);
    for (let day = 0; day < 3 && publicProject().startedDay === null; day += 1) tick(f.world, f.context);
    // The public project's first day bought every material before it paid a wage.
    expect(constructionMaterialsReady(publicProject())).toBe(true);
    expect(publicProject().spentRUSD).toBeGreaterThan(0);
    // The expansion processed before it (lower id) bought only its day's share.
    expect(expansion().id).toBeLessThan(publicId);
    for (const material of expansion().materials) {
      expect(material.deliveredQuantity).toBeLessThanOrEqual((material.requiredQuantity / EXPANSION_BUILD_DAYS) * (1 + 1e-12));
    }
  });
});

describe("S1 F4 (Q115): an expansion's work keeps step with its materials", () => {
  /** One ordered expansion of the workshop, and a reader of its live record. */
  function ordered(f: Fixture) {
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const projectId = expansions(f.world)[0]!.id;
    return () => f.world.construction.projects.find((entry) => entry.id === projectId)!;
  }

  /** The construction phase alone on `day` (no production refills the markets). */
  function phase(f: Fixture, day: number) {
    f.world.dayIndex = day;
    return runConstructionPhase(f.world, f.scenario.definitions, day, undefined, { validateWorld: false });
  }

  /** The delivered share of the project's scarcest material (1 with none). */
  function materialsShare(project: ConstructionProject): number {
    let share = 1;
    for (const material of project.materials) {
      share = Math.min(share, Math.min(1, material.deliveredQuantity / material.requiredQuantity));
    }
    return share;
  }

  /** Empties every market's lots of the goods given; returns what restores the markets' lots. */
  function starve(world: World, goodIds: readonly number[]): () => void {
    const saved = world.markets.map((market) => ({
      id: market.id,
      lots: {
        count: market.stockLots.count,
        good: market.stockLots.good.slice(),
        owner: market.stockLots.owner.slice(),
        quantity: market.stockLots.quantity.slice(),
      },
    }));
    for (const market of world.markets) {
      const lots = market.stockLots;
      for (let lot = 0; lot < lots.count; lot += 1) {
        if (goodIds.includes(lots.good[lot]!)) lots.quantity[lot] = 0;
      }
    }
    return () => {
      for (const entry of saved) world.markets.find((market) => market.id === entry.id)!.stockLots = entry.lots;
    };
  }

  test("a day without a material slows the work: the wages run at most one day's share ahead", () => {
    const f = fixture();
    const project = ordered(f);
    const authorized = project().authorizedDay;
    for (let day = 1; day <= 10; day += 1) phase(f, authorized + day);
    expect(project().status).toBe("active");
    starve(f.world, [project().materials[0]!.goodId]);
    for (let day = 11; day <= 20; day += 1) {
      phase(f, authorized + day);
      const current = project();
      expect(current.spentRUSD / current.totalCostRUSD).toBeLessThanOrEqual(
        materialsShare(current) + 1 / EXPANSION_BUILD_DAYS + 1e-12,
      );
    }
    const stalled = project();
    expect(stalled).toMatchObject({ status: "waiting", blockedReason: "materials", lastWorkers: 0 });
    // The wages stopped one day's share past the missing material's ten days.
    expect(Math.abs(stalled.spentRUSD - stalled.totalCostRUSD * (11 / EXPANSION_BUILD_DAYS))).toBeLessThanOrEqual(
      1e-9 * stalled.totalCostRUSD,
    );
  });

  test("when the material returns, the work resumes at its pace", () => {
    const f = fixture();
    const project = ordered(f);
    const authorized = project().authorizedDay;
    for (let day = 1; day <= 10; day += 1) phase(f, authorized + day);
    const restore = starve(f.world, [project().materials[0]!.goodId]);
    for (let day = 11; day <= 15; day += 1) phase(f, authorized + day);
    expect(project().status).toBe("waiting");
    const spentStalled = project().spentRUSD;
    restore();
    phase(f, authorized + 16);
    const resumed = project();
    expect(resumed).toMatchObject({ status: "active", blockedReason: null });
    expect(resumed.lastWorkers).toBeGreaterThan(0);
    expect(resumed.spentRUSD - spentStalled).toBeCloseTo(resumed.totalCostRUSD / EXPANSION_BUILD_DAYS, 9);
  });

  test("an expansion that cannot progress for want of materials is abandoned after the abandonment period", () => {
    const f = fixture();
    const project = ordered(f);
    const authorized = project().authorizedDay;
    starve(f.world, project().materials.map((material) => material.goodId));
    // The first day's wages are the one day's share the work may run ahead; then it waits.
    phase(f, authorized + 1);
    expect(project().status).toBe("active");
    phase(f, authorized + 2);
    expect(project()).toMatchObject({ status: "waiting", blockedReason: "materials", lastWorkers: 0 });
    expect(project().lastProgressDay).toBe(authorized + 1);
    phase(f, authorized + 1 + EXPANSION_ABANDON_DAYS - 1);
    expect(project().status).toBe("waiting");
    phase(f, authorized + 1 + EXPANSION_ABANDON_DAYS);
    expect(project().status).toBe("cancelled");
  });

  test("one whose wages are paid and materials are not waits for them, and completes the day they are in", () => {
    const f = fixture();
    const project = ordered(f);
    const authorized = project().authorizedDay;
    const levelBefore = f.world.buildings.find((building) => building.id === WORKSHOP)!.level;
    // The state the old rule left 226 expansions in (plan §30.10): every wage paid, two days'
    // share of each material still owed.
    const live = project();
    live.spentRUSD = live.totalCostRUSD;
    for (const material of live.materials) {
      material.deliveredQuantity = material.requiredQuantity * (1 - 2 / EXPANSION_BUILD_DAYS);
    }
    phase(f, authorized + 1);
    expect(project()).toMatchObject({ status: "waiting", blockedReason: "materials", lastWorkers: 0 });
    expect(project().lastProgressDay).toBe(authorized + 1);
    phase(f, authorized + 2);
    expect(project().status).toBe("completed");
    expect(constructionMaterialsReady(project())).toBe(true);
    expect(f.world.buildings.find((building) => building.id === WORKSHOP)!.level).toBe(levelBefore + 1);
  });

  test("in that state with no materials to buy, it is abandoned after the abandonment period", () => {
    const f = fixture();
    const project = ordered(f);
    const authorized = project().authorizedDay;
    const live = project();
    live.spentRUSD = live.totalCostRUSD;
    for (const material of live.materials) material.deliveredQuantity = material.requiredQuantity * 0.6;
    starve(f.world, live.materials.map((material) => material.goodId));
    phase(f, authorized + 1);
    expect(project()).toMatchObject({ status: "waiting", blockedReason: "materials", lastWorkers: 0 });
    phase(f, authorized + EXPANSION_ABANDON_DAYS - 1);
    expect(project().status).toBe("waiting");
    phase(f, authorized + EXPANSION_ABANDON_DAYS);
    expect(project().status).toBe("cancelled");
  });
});

describe("S1 F4: who pays and whom the project hires", () => {
  test("the payer is the building's owner at each payment: a new owner block pays from then on", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    for (let day = 0; day < 3; day += 1) tick(f.world, f.context);
    // What reclassify.ts does when the owner block retires: its buildings move to the recipient.
    const clerksCash = listAccounts(f.world.finance.accounts).find(
      (entry) => entry.ownerKind === "popBlock" && entry.ownerId === CLERKS && entry.subtype === "household-cash",
    )!;
    f.world.buildings.find((building) => building.id === WORKSHOP)!.ownerAccountId = clerksCash.id;
    // S1 §41 (H3): an owner pays from its cash above its reserve, so the new owner takes over the
    // old owner's savings too (the clerks' own cash is below their reserve).
    const ownerCash = listAccounts(f.world.finance.accounts).find(
      (entry) => entry.ownerKind === "popBlock" && entry.ownerId === OWNER_BLOCK && entry.subtype === "household-cash",
    )!;
    postJournalBatch(f.world.finance, f.world.dayIndex, [
      {
        transactionKind: "migration-transfer",
        lines: [
          { accountId: clerksCash.id, side: "debit", amountRUSD: ownerCash.balanceRUSD },
          { accountId: ownerCash.id, side: "credit", amountRUSD: ownerCash.balanceRUSD },
        ],
        sourceEntityId: OWNER_BLOCK,
        targetEntityId: CLERKS,
      },
    ]);
    const result = tick(f.world, f.context);
    const invested = result.economy?.construction.investedByBlock;
    expect(invested?.get(CLERKS) ?? 0).toBeGreaterThan(0);
    expect(invested?.has(OWNER_BLOCK)).toBe(false);
  });

  test("an owner's payments are saving spent: the day's measured income is the same as without the expansion", () => {
    const withExpansion = fixture();
    const without = fixture();
    giveRuns(withExpansion.world, [[WORKSHOP, 12, 100]]);
    giveRuns(without.world, [[WORKSHOP, 12, 100]]);
    order(withExpansion);
    // The order day itself runs no project; the next day buys the materials from the owner's cash.
    tick(withExpansion.world, withExpansion.context);
    tick(without.world, without.context);
    const result = tick(withExpansion.world, withExpansion.context);
    tick(without.world, without.context);
    expect(result.economy?.construction.investedByBlock.get(OWNER_BLOCK) ?? 0).toBeGreaterThan(0);
    const income = (world: World) => world.popBlocks.find((block) => block.id === OWNER_BLOCK)!.incomeSmoothedRUSDPerCapitaDay;
    expect(income(withExpansion.world)).toBeCloseTo(income(without.world), 12);
  });

  test("an expansion hires in its own province first, then in the rest of its country (Q109)", () => {
    const scenario = loadM5Sample();
    const world = createEconomyWorld(scenario, { seed: SEED });
    const context: TickContext = {
      population: { definitions: scenario.population.definitions },
      economy: { definitions: scenario.definitions },
    };
    tick(world, context);
    const definitions = scenario.definitions;
    const idle = constructionIdleWorkersAll(world, definitions);
    const owners = buildProvinceOwnerMap(world);
    const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
    const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
    const wageOf = (block: World["popBlocks"][number]) =>
      (provinceById.get(block.provinceId)?.wageRUSDPerYearByProfession?.[block.professionId] ??
        professionById.get(block.professionId)!.baseWage1900RUSDPerYear) / 365;
    // A private building whose province does not hold its country's first block with idle
    // workers, and whose province's idle workers can earn a day's target on their own.
    const blocks = [...world.popBlocks].sort((left, right) => left.id - right.id);
    const firstIdleProvince = new Map<number, number>();
    for (const block of blocks) {
      const country = owners.get(block.provinceId);
      if (country === undefined || (idle.get(block.id) ?? 0) <= 0 || firstIdleProvince.has(country)) continue;
      firstIdleProvince.set(country, block.provinceId);
    }
    const definitionById = new Map(definitions.buildings.map((definition) => [definition.id, definition]));
    const building = world.buildings.find((candidate) => {
      const country = owners.get(candidate.provinceId);
      const definition = definitionById.get(candidate.definitionId);
      if (candidate.ownerKind !== "private" || country === undefined || definition === undefined) return false;
      if (!(definition.constructionCostRUSD > 0) || firstIdleProvince.get(country) === candidate.provinceId) return false;
      const capacity = blocks
        .filter((block) => block.provinceId === candidate.provinceId)
        .reduce((total, block) => total + (idle.get(block.id) ?? 0) * wageOf(block), 0);
      return capacity > (2 * definition.constructionCostRUSD) / EXPANSION_BUILD_DAYS;
    });
    if (building === undefined) throw new Error("the M5 sample has no building for this test");
    // S1 §42 B1: the test measures one expansion, so the opening's orders of day 0 are set aside.
    world.construction = { ...world.construction, projects: world.construction.projects.filter((entry) => entry.kind !== "expansion") };
    const definition = definitionById.get(building.definitionId)!;
    const country = owners.get(building.provinceId)!;
    const project: ConstructionProject = {
      id: world.construction.nextProjectId,
      kind: "expansion",
      countryId: country,
      provinceId: building.provinceId,
      definitionId: definition.id,
      status: "authorized",
      authorizedDay: world.dayIndex - 1,
      startedDay: null,
      completedDay: null,
      cancelledDay: null,
      totalCostRUSD: definition.constructionCostRUSD,
      workingCapitalRUSD: 0,
      workingCapitalPaidRUSD: 0,
      spentRUSD: 0,
      materialsSpentRUSD: 0,
      // Delivered already, so the day pays wages.
      materials: definition.constructionMaterials.map((material) => ({ goodId: material.goodId, requiredQuantity: material.quantity, deliveredQuantity: material.quantity })),
      lastWorkers: 0,
      blockedReason: null,
      buildingId: building.id,
      lastProgressDay: null,
    };
    world.construction = {
      ...world.construction,
      projects: [...world.construction.projects, project],
      nextProjectId: project.id + 1,
    };
    const wageIncome = () => new Map(
      listAccounts(world.finance.accounts)
        .filter((entry) => entry.ownerKind === "popBlock" && entry.subtype === "wage-income")
        .map((entry) => [entry.ownerId, entry.balanceRUSD] as const),
    );
    const before = wageIncome();
    const result = runConstructionPhase(world, definitions, world.dayIndex, undefined, { validateWorld: false });
    expect(result.expansionSpentRUSD).toBeCloseTo(definition.constructionCostRUSD / EXPANSION_BUILD_DAYS, 6);
    const after = wageIncome();
    const blockProvince = new Map(world.popBlocks.map((block) => [block.id, block.provinceId]));
    let inProvince = 0;
    let elsewhere = 0;
    for (const [blockId, value] of after) {
      const paid = value - (before.get(blockId) ?? 0);
      if (!(paid > 0)) continue;
      if (blockProvince.get(blockId ?? -1) === building.provinceId) inProvince += paid;
      else elsewhere += paid;
    }
    expect(inProvince).toBeCloseTo(result.expansionSpentRUSD, 6);
    expect(elsewhere).toBe(0);
  });
});

describe("S1 F4: what the player sees and may do", () => {
  test("the player cannot cancel or pause an owner's expansion, and the snapshot lists only public projects", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const project = expansions(f.world)[0]!;
    for (const action of [
      { kind: "cancel-construction", countryId: COUNTRY, dayIndex: f.world.dayIndex, source: "player", projectId: project.id },
      { kind: "set-construction-paused", countryId: COUNTRY, dayIndex: f.world.dayIndex, source: "player", projectId: project.id, paused: true },
    ] as const) {
      const validation = validateCountryAction(f.world, action, f.scenario.definitions);
      expect(validation.valid).toBe(false);
      expect(() => applyCountryAction(f.world, action, f.scenario.definitions)).toThrow();
    }
    const snapshot = buildSimulationSnapshot(
      f.world,
      f.scenario.definitions,
      { sequence: 1, running: false, speedDaysPerSecond: 1, achievedDaysPerSecond: 0 },
      f.scenario.population.definitions,
    );
    for (const country of snapshot.countries) expect(country.constructionProjects).toEqual([]);
  });
});

describe("S1 F4: determinism and the save", () => {
  test("a world with a live expansion and profit runs round-trips to an equal hash, and two runs agree", () => {
    const build = () => {
      const f = fixture();
      // The mill's run is a month short of the order (S1 §41 D3b: EXPANSION_PROFITABLE_MONTHS is 2).
      giveRuns(f.world, [[WORKSHOP, 12, 100], [MILL, EXPANSION_PROFITABLE_MONTHS - 1, 50]]);
      order(f);
      for (let day = 0; day < 40; day += 1) tick(f.world, f.context);
      return f;
    };
    const first = build();
    const second = build();
    expect(hashWorld(first.world)).toBe(hashWorld(second.world));
    // S1 §42 B1: the opening's orders of day 0 come beside the workshop's.
    expect(expansions(first.world).map((project) => project.buildingId)).toContain(WORKSHOP);
    expect(expansions(first.world).length).toBe(expansions(second.world).length);
    const restored = deserializeWorld(serializeWorld(first.world));
    expect(hashWorld(restored)).toBe(hashWorld(first.world));
    expect(restored.construction.profitRuns).toEqual(first.world.construction.profitRuns);
  });

  test("a save with an invalid profit run or an expansion without its building is rejected", () => {
    const f = fixture();
    giveRuns(f.world, [[WORKSHOP, 12, 100]]);
    order(f);
    const text = serializeWorld(f.world);
    const tamper = (edit: (payload: Record<string, unknown>) => void) => {
      const envelope = JSON.parse(text) as { payload: Record<string, unknown> };
      edit(envelope.payload);
      return JSON.stringify(envelope);
    };
    const construction = (payload: Record<string, unknown>) => payload.construction as {
      profitRuns: [number, number, number][];
      projects: { buildingId: number | null; kind: string }[];
    };
    for (const bad of [
      tamper((payload) => { construction(payload).profitRuns = [[999_999, 12, 1]]; }),
      tamper((payload) => { construction(payload).profitRuns = [[WORKSHOP, 0, 1]]; }),
      tamper((payload) => { construction(payload).profitRuns = [[WORKSHOP, 12, Number.NaN]]; }),
      tamper((payload) => { construction(payload).projects[0]!.buildingId = null; }),
      tamper((payload) => { construction(payload).projects[0]!.kind = "grant"; }),
    ]) {
      expect(() => deserializeWorld(bad)).toThrow();
    }
  });
});

/**
 * S1 §42 B1 (plan §42.4 I1, Q165 (a), Q170 (a)): the opening's orders. On a world's first day the
 * investment rule runs once with each private building's opening books as its profitable months.
 */
describe("S1 §42 O2: the opening's orders (B1)", () => {
  /**
   * The workshop's opening books made profitable or loss-making through its recipe input's price
   * (its output is a household good, so pricing the output would move its owner's reserve).
   */
  function priced(f: Fixture, books: "profit" | "loss"): void {
    const definition = f.scenario.definitions.buildings.find((entry) => entry.id === WORKSHOP)!;
    const market = f.world.markets[0]!;
    const factor = books === "profit" ? 1e-3 : 1e3;
    for (const input of definition.inputs) market.priceRUSD[input.goodId] = (market.priceRUSD[input.goodId] ?? 0) * factor;
  }
  const opening = (f: Fixture) =>
    runOpeningInvestment(f.world, f.scenario.definitions, f.scenario.population.definitions, f.world.dayIndex);

  test("a building whose opening books show a profit gets the opening runs; one at a loss gets none", () => {
    const dear = fixture();
    priced(dear, "profit");
    const run = openingProfitRuns(dear.world, dear.scenario.definitions).find((entry) => entry.buildingId === WORKSHOP);
    expect(run?.months).toBe(EXPANSION_PROFITABLE_MONTHS);
    expect(run?.netSumRUSD).toBeGreaterThan(0);
    const cheap = fixture();
    priced(cheap, "loss");
    expect(openingProfitRuns(cheap.world, cheap.scenario.definitions).some((entry) => entry.buildingId === WORKSHOP)).toBe(false);
  });

  test("on the first day a profitable, staffed building whose owner can pay orders one level; the runs are not kept", () => {
    const f = fixture();
    priced(f, "profit");
    const cashBefore = designatedCashTotal(f.world.finance);
    const result = opening(f);
    expect(result.ran).toBe(true);
    expect(expansions(f.world).map((project) => project.buildingId)).toContain(WORKSHOP);
    expect(result.ordered).toBe(expansions(f.world).length);
    // The order takes no money; the opening runs count for no month.
    expect(designatedCashTotal(f.world.finance)).toBeCloseTo(cashBefore, 6);
    expect(f.world.construction.profitRuns).toEqual([]);
  });

  test("a building at a loss, or an owner without cash above its reserve, orders nothing", () => {
    const loss = fixture();
    priced(loss, "loss");
    opening(loss);
    expect(expansions(loss.world).some((project) => project.buildingId === WORKSHOP)).toBe(false);
    const probe = fixture();
    const poor = fixture(reserveOfOwner(probe) * 0.5);
    priced(poor, "profit");
    expect(opening(poor).ordered).toBe(0);
    expect(expansions(poor.world)).toEqual([]);
  });

  test("the opening orders come once: on any later day the step does nothing", () => {
    const f = fixture();
    priced(f, "profit");
    tick(f.world, f.context);
    const projects = expansions(f.world).length;
    expect(projects).toBeGreaterThan(0);
    expect(f.world.construction.profitRuns).toEqual([]);
    const later = opening(f);
    expect(later.ran).toBe(false);
    expect(expansions(f.world).length).toBe(projects);
  });

  test("the first day's orders are deterministic and round-trip through a save", () => {
    const build = () => {
      const f = fixture();
      priced(f, "profit");
      for (let day = 0; day < 3; day += 1) tick(f.world, f.context);
      return f;
    };
    const first = build();
    const second = build();
    expect(hashWorld(first.world)).toBe(hashWorld(second.world));
    expect(expansions(first.world).map((project) => [project.id, project.buildingId])).toEqual(
      expansions(second.world).map((project) => [project.id, project.buildingId]),
    );
    const restored = deserializeWorld(serializeWorld(first.world));
    expect(hashWorld(restored)).toBe(hashWorld(first.world));
  });
});

