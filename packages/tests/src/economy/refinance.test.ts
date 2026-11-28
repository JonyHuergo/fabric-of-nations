/**
 * S1 F8 (plan §35.5, Q135 to Q138): the owner refinances a building that is profitable at
 * today's prices (R ≥ 1) but holds less working capital than `WORKING_CAPITAL_DAYS` of its cost,
 * from its household cash above its reserve, as an owner capital injection.
 *
 * The small M3 economy: one country, one province, every building private and owned by the
 * capitalists' block (3). The commercial farm (building 1, laborers only) is made profitable by
 * a fourfold yield; the workshop (building 6) is the second candidate in one test.
 */

import {
  CASH_RESERVE_DAYS,
  INCOME_SMOOTHING_DAYS,
  WORKING_CAPITAL_DAYS,
  asRusdPerCurrencyUnit,
  buildBuildingCapacityIndex,
  buildLabourWageTable,
  computeBuildingCapacity,
  createEconomyWorld,
  createReserveMeasure,
  designatedCashTotal,
  deserializeWorld,
  hashWorld,
  listAccounts,
  populationTotal,
  postJournalBatch,
  runConstructionPhase,
  runRefinanceMonth,
  serializeWorld,
  tick,
  workingCapitalCostPerDayRUSD,
  type EconomyScenarioDef,
  type TickContext,
  type World,
} from "@century/sim";
import { loadM3SmallEconomy } from "../fixtures/smallWorlds.js";

const SEED = 20_261_023;
const COUNTRY = 0;
const OWNER_BLOCK = 3;
const CLERKS_BLOCK = 2;
const FARM = 1;
const WORKSHOP = 6;

interface Fixture {
  readonly scenario: EconomyScenarioDef;
  readonly world: World;
  readonly context: TickContext;
}

function fixture(ownerSavingsRUSD = 10_000_000, options: { readonly workshopProfitable?: boolean } = {}): Fixture {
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
  // R of the commercial farm is about 0.51 at the opening prices; four times the yield makes it
  // about 2: profitable at today's prices.
  const farm = scenario.definitions.buildings.find((definition) => definition.id === FARM)!;
  for (const output of farm.outputs) output.quantityPerThroughputUnit *= 4;
  if (options.workshopProfitable === true) {
    // The workshop's jobs are its 500 clerks, and its output is worth enough to cover them.
    const workshop = scenario.definitions.buildings.find((definition) => definition.id === WORKSHOP)!;
    workshop.jobs = [{ professionId: 2, workersPerThroughputUnit: 500 }];
    for (const output of workshop.outputs) output.quantityPerThroughputUnit *= 40;
  }
  const owner = scenario.population.popBlocks.find((block) => block.id === OWNER_BLOCK)!;
  owner.initialSavingsRUSD = ownerSavingsRUSD;
  const world = createEconomyWorld(scenario, { seed: SEED });
  const context: TickContext = {
    population: { definitions: scenario.population.definitions },
    economy: { definitions: scenario.definitions },
  };
  return { scenario, world, context };
}

function accountOf(world: World, ownerKind: "building" | "popBlock", ownerId: number, subtype: string) {
  const account = listAccounts(world.finance.accounts).find(
    (entry) => entry.ownerKind === ownerKind && entry.ownerId === ownerId && entry.subtype === subtype,
  );
  if (account === undefined) throw new Error(`missing ${ownerKind} ${String(ownerId)} ${subtype}`);
  return account;
}

const cashOf = (world: World, buildingId: number) => accountOf(world, "building", buildingId, "operating-cash").balanceRUSD;
const ownerCash = (world: World) => accountOf(world, "popBlock", OWNER_BLOCK, "household-cash").balanceRUSD;

/** The owner withdraws all of a building's cash (the two-line owner capital form). */
function emptyBuilding(world: World, buildingId: number): void {
  const amount = cashOf(world, buildingId);
  if (!(amount > 0)) return;
  postJournalBatch(world.finance, world.dayIndex, [
    {
      transactionKind: "owner-capital-injection",
      lines: [
        { accountId: accountOf(world, "building", buildingId, "operating-cash").id, side: "credit", amountRUSD: amount },
        { accountId: accountOf(world, "popBlock", OWNER_BLOCK, "household-cash").id, side: "debit", amountRUSD: amount },
      ],
      sourceEntityId: OWNER_BLOCK,
      targetEntityId: buildingId,
    },
  ]);
}

/** The owner's cash leaves to the clerks' block until `keepRUSD` is left. */
function drainOwner(world: World, keepRUSD: number): void {
  const amount = ownerCash(world) - keepRUSD;
  if (!(amount > 0)) return;
  postJournalBatch(world.finance, world.dayIndex, [
    {
      transactionKind: "migration-transfer",
      lines: [
        { accountId: accountOf(world, "popBlock", CLERKS_BLOCK, "household-cash").id, side: "debit", amountRUSD: amount },
        { accountId: accountOf(world, "popBlock", OWNER_BLOCK, "household-cash").id, side: "credit", amountRUSD: amount },
      ],
      sourceEntityId: OWNER_BLOCK,
      targetEntityId: CLERKS_BLOCK,
    },
  ]);
}

function refinance(f: Fixture) {
  return runRefinanceMonth(f.world, f.scenario.definitions, f.scenario.population.definitions, f.world.dayIndex);
}

function reserveOfOwner(f: Fixture): number {
  return createReserveMeasure(f.world, f.scenario.definitions, f.scenario.population.definitions, f.world.dayIndex)(OWNER_BLOCK)!;
}

/** The farm's target, computed here from its parts. */
function farmTarget(f: Fixture): number {
  const definitions = f.scenario.definitions;
  const definition = definitions.buildings.find((entry) => entry.id === FARM)!;
  const building = f.world.buildings.find((entry) => entry.id === FARM)!;
  const capacity = computeBuildingCapacity(f.world, definitions, FARM, buildBuildingCapacityIndex(f.world, definitions));
  const perDay = workingCapitalCostPerDayRUSD(
    definition,
    building,
    f.world.markets[0]!,
    buildLabourWageTable(f.world, definitions),
    capacity.capacityTU,
    new Map(f.world.employment.filter((row) => row.buildingInstanceId === FARM).map((row) => [row.professionId, row.workers])),
    new Map(definitions.professions.map((profession) => [profession.id, profession])),
    365,
  );
  return WORKING_CAPITAL_DAYS * perDay;
}

describe("S1 F8: who is refinanced", () => {
  test("a profitable building below its target, whose owner has cash above its reserve, is topped up to the target", () => {
    const f = fixture();
    emptyBuilding(f.world, FARM);
    const target = farmTarget(f);
    expect(target).toBeGreaterThan(0);
    // The target is 30 days of the wages of its assigned laborers (it buys no input).
    const laborers = f.world.employment.filter((row) => row.buildingInstanceId === FARM).reduce((sum, row) => sum + row.workers, 0);
    const laborerWage = buildLabourWageTable(f.world, f.scenario.definitions).paid(0, 1, false);
    expect(laborers).toBeGreaterThan(0);
    expect(target).toBeCloseTo((WORKING_CAPITAL_DAYS * laborers * laborerWage) / 365, 3);
    const result = refinance(f);
    expect(result.buildings.map((entry) => entry.buildingId)).toEqual([FARM]);
    expect(result.buildings[0]).toMatchObject({ ownerBlockId: OWNER_BLOCK, cashBeforeRUSD: 0 });
    expect(result.buildings[0]!.paidRUSD).toBeCloseTo(target, 6);
    expect(cashOf(f.world, FARM)).toBeCloseTo(target, 6);
  });

  test("the target counts the wages of the workers assigned, not the building's technique", () => {
    const f = fixture();
    const before = farmTarget(f);
    // Technique scales what the workers make (capacity), not what they are paid.
    f.world.buildings.find((building) => building.id === FARM)!.technique *= 3;
    expect(farmTarget(f)).toBeCloseTo(before, 6);
    emptyBuilding(f.world, FARM);
    expect(refinance(f).buildings[0]!.paidRUSD).toBeCloseTo(before, 6);
  });

  test("R below 1, cash at its target, an owner at its reserve, or a state building: nothing", () => {
    const unprofitable = fixture();
    // The farm's outputs are worth a tenth of their price: R falls below 1.
    for (const goodId of [0, 3]) unprofitable.world.markets[0]!.priceRUSD[goodId]! /= 10;
    emptyBuilding(unprofitable.world, FARM);
    expect(refinance(unprofitable).buildings).toEqual([]);

    const funded = fixture();
    expect(cashOf(funded.world, FARM)).toBeLessThan(farmTarget(funded));
    // Give the farm its target, then nothing more is paid.
    emptyBuilding(funded.world, FARM);
    refinance(funded);
    const second = refinance(funded);
    expect(second.buildings).toEqual([]);
    expect(second.candidates).toBe(0);

    const poor = fixture();
    emptyBuilding(poor.world, FARM);
    drainOwner(poor.world, reserveOfOwner(poor));
    const atReserve = refinance(poor);
    expect(atReserve.candidates).toBe(1);
    expect(atReserve.buildings).toEqual([]);

    const state = fixture();
    emptyBuilding(state.world, FARM);
    const farm = state.world.buildings.find((building) => building.id === FARM)!;
    farm.ownerKind = "state";
    expect(refinance(state).buildings).toEqual([]);
  });
});

describe("S1 F8: the owner's limit", () => {
  test("an owner with less than the need pays what it has above its reserve", () => {
    const probe = fixture();
    emptyBuilding(probe.world, FARM);
    const need = farmTarget(probe);
    const f = fixture();
    emptyBuilding(f.world, FARM);
    drainOwner(f.world, reserveOfOwner(f) + need * 0.4);
    const result = refinance(f);
    expect(result.buildings[0]!.paidRUSD).toBeCloseTo(need * 0.4, 0);
    expect(cashOf(f.world, FARM)).toBeLessThan(need * 0.41);
    expect(ownerCash(f.world)).toBeCloseTo(reserveOfOwner(f), 0);
  });

  test("the owner keeps a month of its planned spending, not of its committed basket (Q139)", () => {
    // Savings well above a month of the owner's planned spending.
    const f = fixture(1e12);
    const owner = f.world.popBlocks.find((block) => block.id === OWNER_BLOCK)!;
    owner.incomeSmoothedRUSDPerCapitaDay = 0;
    const basketOnly = reserveOfOwner(f);
    // An owner with an income plans to spend its basket and a share of the income above it.
    owner.incomeSmoothedRUSDPerCapitaDay = 50;
    const reserve = reserveOfOwner(f);
    const persons = populationTotal(owner);
    expect(basketOnly).toBeGreaterThan(0);
    expect(reserve).toBeGreaterThan(basketOnly * 2);
    // 30 days of: basket + the upper propensity (0.60) × (income − basket).
    const basketPerDay = basketOnly / CASH_RESERVE_DAYS;
    expect(reserve).toBeCloseTo(CASH_RESERVE_DAYS * (basketPerDay + 0.6 * (50 * persons - basketPerDay)), 3);
    // Refinancing stops at that reserve.
    emptyBuilding(f.world, FARM);
    expect(ownerCash(f.world)).toBeGreaterThan(reserve + 1_000);
    drainOwner(f.world, reserve + 1_000);
    expect(refinance(f).paidRUSD).toBeCloseTo(1_000, 3);
    expect(ownerCash(f.world)).toBeGreaterThanOrEqual(reserve - 1e-3);
  });

  // S1 §42 B3 (plan §42.13, Q172 (a)): restated. F8 reserved a live expansion's unpaid cost
  // first (Q107); the owner's running buildings now come before its live expansions.
  test("S1 §42 B3: a live expansion's unpaid cost is not reserved before the owner's running buildings", () => {
    const probe = fixture();
    emptyBuilding(probe.world, FARM);
    const need = farmTarget(probe);
    const f = fixture();
    emptyBuilding(f.world, FARM);
    drainOwner(f.world, reserveOfOwner(f) + need);
    // A live expansion of the workshop that still owes half the need in wages.
    f.world.construction = {
      ...f.world.construction,
      projects: [
        ...f.world.construction.projects,
        {
          id: f.world.construction.nextProjectId,
          kind: "expansion",
          countryId: COUNTRY,
          provinceId: 0,
          definitionId: WORKSHOP,
          status: "active",
          authorizedDay: 0,
          startedDay: 0,
          completedDay: null,
          cancelledDay: null,
          totalCostRUSD: need * 0.5,
          workingCapitalRUSD: 0,
          workingCapitalPaidRUSD: 0,
          spentRUSD: 0,
          materialsSpentRUSD: 0,
          materials: [],
          lastWorkers: 0,
          blockedReason: null,
          buildingId: WORKSHOP,
          lastProgressDay: null,
        },
      ],
      nextProjectId: f.world.construction.nextProjectId + 1,
    };
    expect(refinance(f).buildings[0]!.paidRUSD).toBeCloseTo(need, 0);
    // The owner is then at its reserve, so the expansion's wages wait for funds (H3).
    expect(ownerCash(f.world)).toBeCloseTo(reserveOfOwner(f), 0);
    const phase = runConstructionPhase(f.world, f.scenario.definitions, f.world.dayIndex, undefined, { validateWorld: false });
    expect(phase.expansionSpentRUSD).toBe(0);
    const project = f.world.construction.projects.find((entry) => entry.kind === "expansion" && entry.buildingId === WORKSHOP);
    expect(project?.spentRUSD).toBe(0);
  });

  test("one owner's candidates are served by R, highest first", () => {
    const f = fixture(10_000_000, { workshopProfitable: true });
    emptyBuilding(f.world, FARM);
    emptyBuilding(f.world, WORKSHOP);
    // Enough above the reserve for a small part of the two needs: it goes to the higher R.
    drainOwner(f.world, reserveOfOwner(f) + 1_000);
    const result = refinance(f);
    expect(result.candidates).toBe(2);
    expect(result.buildings).toHaveLength(1);
    expect(result.buildings[0]!.paidRUSD).toBeCloseTo(1_000, 3);
    // The workshop's fortyfold output gives it the higher R.
    expect(result.buildings[0]!.buildingId).toBe(WORKSHOP);
  });
});

describe("S1 F8: the money", () => {
  test("the owner's cash falls and the building's rises by the payment, against equity; designated cash is unchanged", () => {
    const f = fixture();
    emptyBuilding(f.world, FARM);
    const cashBefore = designatedCashTotal(f.world.finance);
    const ownerBefore = ownerCash(f.world);
    const ownerEquityBefore = accountOf(f.world, "popBlock", OWNER_BLOCK, "owner-equity").balanceRUSD;
    const farmEquityBefore = accountOf(f.world, "building", FARM, "owner-equity").balanceRUSD;
    const result = refinance(f);
    const paid = result.paidRUSD;
    expect(paid).toBeGreaterThan(0);
    expect(result.postingIds).toHaveLength(1);
    const posting = f.world.finance.postings.find((entry) => entry.id === result.postingIds[0])!;
    expect(posting.transactionKind).toBe("owner-capital-injection");
    expect(posting.lines).toHaveLength(4);
    expect(ownerCash(f.world)).toBeCloseTo(ownerBefore - paid, 6);
    expect(cashOf(f.world, FARM)).toBeCloseTo(paid, 6);
    expect(accountOf(f.world, "popBlock", OWNER_BLOCK, "owner-equity").balanceRUSD).toBeCloseTo(ownerEquityBefore - paid, 6);
    expect(accountOf(f.world, "building", FARM, "owner-equity").balanceRUSD).toBeCloseTo(farmEquityBefore + paid, 6);
    expect(designatedCashTotal(f.world.finance)).toBeCloseTo(cashBefore, 6);
  });
});

describe("S1 F8: the effect and the month-end", () => {
  test("a refinanced building pays its wages the next day; one whose owner is at its reserve does not", () => {
    const paidNextDay = (keepOwner: "rich" | "reserve") => {
      const f = fixture();
      emptyBuilding(f.world, FARM);
      if (keepOwner === "reserve") drainOwner(f.world, reserveOfOwner(f));
      refinance(f);
      const result = tick(f.world, f.context);
      const row = result.economy!.settlement.producers.find((entry) => entry.buildingId === FARM)!;
      return { paid: row.wagesPaidRUSD, owed: row.wageObligationRUSD };
    };
    const rich = paidNextDay("rich");
    const poor = paidNextDay("reserve");
    expect(rich.owed).toBeGreaterThan(0);
    expect(rich.paid).toBeCloseTo(rich.owed, 6);
    expect(poor.paid).toBeLessThan(rich.paid * 0.99);
  });

  test("the month-end refinances, and the payment does not lower the owner's measured income", () => {
    const f = fixture();
    while (f.world.dayIndex < 30) tick(f.world, f.context);
    emptyBuilding(f.world, FARM);
    const saved = serializeWorld(f.world);
    const rich = deserializeWorld(saved);
    const poor = deserializeWorld(saved);
    drainOwner(poor, 0);
    const richResult = tick(rich, f.context);
    const poorResult = tick(poor, f.context);
    const refinanced = richResult.economy!.refinance!;
    expect(refinanced.ran).toBe(true);
    expect(refinanced.buildings.map((entry) => entry.buildingId)).toEqual([FARM]);
    expect(poorResult.economy!.refinance!.buildings).toEqual([]);
    // Without the add-back, the payment would lower the rich owner's smoothed income by
    // paid ÷ persons ÷ INCOME_SMOOTHING_DAYS; the two owners' incomes differ by far less.
    const block = (world: World) => world.popBlocks.find((entry) => entry.id === OWNER_BLOCK)!;
    const shift = refinanced.paidRUSD / populationTotal(block(rich)) / INCOME_SMOOTHING_DAYS;
    const income = (world: World) => block(world).incomeSmoothedRUSDPerCapitaDay;
    expect(shift).toBeGreaterThan(0);
    expect(Math.abs(income(rich) - income(poor))).toBeLessThan(shift * 0.01);
  });

  test("determinism and the save: two runs through a refinancing month-end agree, and the save round-trips", () => {
    const run = () => {
      const f = fixture();
      while (f.world.dayIndex < 30) tick(f.world, f.context);
      emptyBuilding(f.world, FARM);
      const result = tick(f.world, f.context);
      expect(result.economy!.refinance!.buildings.length).toBe(1);
      tick(f.world, f.context);
      return f.world;
    };
    const first = run();
    const second = run();
    expect(hashWorld(first)).toBe(hashWorld(second));
    expect(hashWorld(deserializeWorld(serializeWorld(first)))).toBe(hashWorld(first));
  });
});
