/**
 * S1 F5 (plan §13): labour flows to jobs.
 *
 * Rule 1 (Q55): room for arrivals = vacancies + max(0, u_f × labour force − unemployed), for
 * mobility and migration alike, u_f = FRICTIONAL_UNEMPLOYMENT_RATE. People arrive ahead of jobs
 * only while a profession's unemployment is below the frictional rate.
 *
 * Rule 2 (Q56): a household move compares income per person, ln((E_b·e_b) ÷ (E_a·e_a)) − θ,
 * e the household's earners per person in each profession; a literate individual's move
 * compares per worker.
 *
 * Rule 3 (Q57 (b)): the wage professions' floor is what a worker earns on the land, the value
 * added of the province's family farms ÷ (the subsistence blocks' eligible workers + the hired
 * workers on those farms), opened on day 0 and smoothed at each labour month.
 *
 * S1 §41 O1: the family farms take in whom their food can feed. Room for arrivals into the
 * subsistence profession adds max(0, family food ÷ 1,950 kcal − the subsistence persons), the
 * family food being the family farms' kcal a day at capacity × the family's share of their workers.
 */

import {
  arrivalRoomWorkers,
  computeBuildingCapacity,
  createEconomyWorld,
  FRICTIONAL_UNEMPLOYMENT_RATE,
  hashWorld,
  labourEligibleWorkforce,
  measureFamilyFoodRoom,
  measureLandIncome,
  MOBILITY_THRESHOLD,
  movePressure,
  PEASANT_ALTERNATIVE_MONTHLY_WEIGHT,
  populationTotal,
  runLabourMonthPhase,
  updateLabourMarketMonth,
  type EconomyScenarioDef,
  type World,
} from "@century/sim";

import { totalCash } from "../fixtures/m3e.js";
import { M5_FARM, M5_FOOD_PLANT, M5_GRAIN, M5_LABORERS, M5_PEASANTS, M5_REGION_A1, M5_REGION_A2, M5_REGION_B1, m5Scenario } from "../fixtures/m5.js";
import { P7_CLERKS, p7Scenario } from "../fixtures/p7.js";

const FIRST_OF_FEBRUARY = 31;

function people(world: World): number {
  return world.popBlocks.reduce((sum, block) => sum + populationTotal(block), 0);
}

function personsOf(world: World, professionId: number): number {
  return world.popBlocks.filter((block) => block.professionId === professionId).reduce((sum, block) => sum + populationTotal(block), 0);
}

function clerkWorld(clerkJobsPerThroughputUnit: number): { world: World; scenario: EconomyScenarioDef } {
  const scenario = p7Scenario({ clerkJobsPerThroughputUnit });
  const world = createEconomyWorld(scenario);
  world.dayIndex = FIRST_OF_FEBRUARY;
  return { world, scenario };
}

describe("S1 F5 rule 1: room for arrivals (Q55)", () => {
  test("the frictional rate is a documented fraction", () => {
    expect(FRICTIONAL_UNEMPLOYMENT_RATE).toBeGreaterThan(0);
    expect(FRICTIONAL_UNEMPLOYMENT_RATE).toBeLessThan(1);
  });

  test("room is the vacancies, plus the frictional pool only while unemployment is below it", () => {
    const u = FRICTIONAL_UNEMPLOYMENT_RATE;
    // No unemployment, no vacancy: the whole pool.
    expect(arrivalRoomWorkers(1_000, 1_000, 1_000)).toBeCloseTo(u * 1_000, 9);
    // Unemployment below the rate: the rest of the pool, plus the vacancies.
    expect(arrivalRoomWorkers(1_000, 990, 1_005)).toBeCloseTo(15 + (u * 1_000 - 10), 9);
    // Unemployment above the rate and no vacancy: nobody.
    expect(arrivalRoomWorkers(1_000, 900, 900)).toBe(0);
    // Above the rate with vacancies (a mismatch): only the vacancies.
    expect(arrivalRoomWorkers(1_000, 900, 950)).toBe(50);
    // An empty profession with jobs: the jobs.
    expect(arrivalRoomWorkers(0, 0, 40)).toBe(40);
  });

  test("a profession above the frictional rate with no vacancy gains nobody; with vacancies it gains", () => {
    // Few clerk jobs: the clerks' block is mostly unemployed and no post is vacant.
    const few = clerkWorld(100);
    const beforeFew = personsOf(few.world, P7_CLERKS);
    const totalFew = people(few.world);
    const cashFew = totalCash(few.world);
    runLabourMonthPhase(few.world, few.scenario.definitions, FIRST_OF_FEBRUARY);
    expect(personsOf(few.world, P7_CLERKS)).toBeLessThanOrEqual(beforeFew);
    expect(people(few.world)).toBe(totalFew);
    expect(totalCash(few.world)).toBeCloseTo(cashFew, 4);
    // Many clerk jobs (the one cause changed): vacancies draw movers.
    const many = clerkWorld(3_000);
    const beforeMany = personsOf(many.world, P7_CLERKS);
    runLabourMonthPhase(many.world, many.scenario.definitions, FIRST_OF_FEBRUARY);
    expect(personsOf(many.world, P7_CLERKS)).toBeGreaterThan(beforeMany);
  });

  test("migration into a block that exists obeys the same room", () => {
    // Region A2's laborers have no employer, so they look to the food plant in A1. With the
    // plant's laborer jobs below A1's laborers (unemployment above u_f, no vacancy) nobody may
    // arrive; with twelve times the jobs (the one cause changed) the vacancies draw migrants.
    const run = (jobsPerThroughputUnit: number): { migrants: number; a1Before: number; a1After: number } => {
      const scenario = p7Scenario({ clerkJobsPerThroughputUnit: 0 });
      scenario.definitions = {
        ...scenario.definitions,
        buildings: scenario.definitions.buildings.map((building) =>
          building.id === M5_FOOD_PLANT
            ? { ...building, jobs: building.jobs.map((job) => (job.professionId === M5_LABORERS ? { ...job, workersPerThroughputUnit: jobsPerThroughputUnit } : job)) }
            : building,
        ),
      };
      const world = createEconomyWorld(scenario);
      world.dayIndex = FIRST_OF_FEBRUARY;
      const a1 = (): number =>
        world.popBlocks.filter((block) => block.provinceId === M5_REGION_A1 && block.professionId === M5_LABORERS).reduce((sum, block) => sum + populationTotal(block), 0);
      const a2Laborers = world.popBlocks.filter((block) => block.provinceId === M5_REGION_A2 && block.professionId === M5_LABORERS);
      expect(a2Laborers.length).toBe(1);
      const a1Before = a1();
      const result = runLabourMonthPhase(world, scenario.definitions, FIRST_OF_FEBRUARY);
      return { migrants: result.migrationPeople, a1Before, a1After: a1() };
    };
    const few = run(500);
    expect(few.migrants).toBe(0);
    const many = run(6_000);
    expect(many.migrants).toBeGreaterThan(0);
    expect(many.a1After).toBeGreaterThan(many.a1Before);
  });

  test("a month with the room rule is deterministic", () => {
    const a = clerkWorld(3_000);
    const b = clerkWorld(3_000);
    runLabourMonthPhase(a.world, a.scenario.definitions, FIRST_OF_FEBRUARY);
    runLabourMonthPhase(b.world, b.scenario.definitions, FIRST_OF_FEBRUARY);
    expect(hashWorld(a.world)).toBe(hashWorld(b.world));
  });
});

describe("S1 F5 rule 2: one basis (Q56)", () => {
  test("equal incomes per worker: a household that would lose earners does not move; an individual compares per worker", () => {
    // A worker earns the same in both professions; the household goes from 0.6 to 0.4 earners a person.
    const household = movePressure(1_000, 0.6, 1_000, 0.4, MOBILITY_THRESHOLD);
    expect(household).toBeCloseTo(Math.log(0.4 / 0.6) - MOBILITY_THRESHOLD, 12);
    expect(household).toBeLessThan(0);
    // A literate individual's move: per worker (the same earners on both sides).
    expect(movePressure(1_000, 1, 1_500, 1, MOBILITY_THRESHOLD)).toBeCloseTo(Math.log(1.5) - MOBILITY_THRESHOLD, 12);
    // The same 1.5 times the wage does not pay a household that loses a third of its earners.
    expect(movePressure(1_000, 0.6, 1_500, 0.4, MOBILITY_THRESHOLD)).toBeCloseTo(Math.log(1) - MOBILITY_THRESHOLD, 12);
    // No earners: no household move.
    expect(movePressure(1_000, 0, 1_500, 0.4, MOBILITY_THRESHOLD)).toBe(Number.NEGATIVE_INFINITY);
    expect(movePressure(1_000, 0.6, 1_500, 0, MOBILITY_THRESHOLD)).toBe(Number.NEGATIVE_INFINITY);
  });

  test("households weigh their earners: with laborers' participation near zero no peasant household leaves", () => {
    // Plenty of laborer jobs in A1, so a laborer's expected income is the wage either way; the
    // one cause changed is the share of a household that would earn it.
    const run = (laborerParticipation: number): number => {
      const scenario = p7Scenario({ clerkJobsPerThroughputUnit: 0 });
      scenario.definitions = {
        ...scenario.definitions,
        professions: scenario.definitions.professions.map((profession) =>
          profession.id === M5_LABORERS ? { ...profession, participationRate: laborerParticipation } : profession,
        ),
        buildings: scenario.definitions.buildings.map((building) =>
          building.id === M5_FOOD_PLANT
            ? { ...building, jobs: building.jobs.map((job) => (job.professionId === M5_LABORERS ? { ...job, workersPerThroughputUnit: 6_000 } : job)) }
            : building,
        ),
      };
      const world = createEconomyWorld(scenario);
      world.dayIndex = FIRST_OF_FEBRUARY;
      const peasants = (): number =>
        world.popBlocks.filter((block) => block.provinceId === M5_REGION_A1 && block.professionId === M5_PEASANTS).reduce((sum, block) => sum + populationTotal(block), 0);
      const before = peasants();
      const total = people(world);
      runLabourMonthPhase(world, scenario.definitions, FIRST_OF_FEBRUARY);
      expect(people(world)).toBe(total);
      return before - peasants();
    };
    const normal = run(0.4);
    expect(normal).toBeGreaterThan(0);
    // Near zero, no peasant leaves; laborer households, nearly without earners, go to the land.
    expect(run(0.01)).toBeLessThanOrEqual(0);
  });
});

describe("S1 F5 rule 3: the floor is what a worker earns on the land (Q57 b)", () => {
  // Region B1 has one farm, owned and worked by its peasant block (id 4): 1 throughput unit a
  // day at full staff, 10,000 kg of grain a unit, no inputs, grain at 0.05 RUSD on day 0.
  const B1_PEASANT_BLOCK = 4;
  const b1Farm = (world: World): number => {
    const farm = world.buildings.find((building) => building.provinceId === M5_REGION_B1 && building.definitionId === M5_FARM);
    if (farm === undefined) throw new Error("no farm in B1");
    return farm.id;
  };
  const b1Eligible = (world: World, scenario: EconomyScenarioDef): number => {
    const block = world.popBlocks.find((entry) => entry.id === B1_PEASANT_BLOCK);
    const profession = scenario.definitions.professions.find((entry) => entry.id === M5_PEASANTS);
    if (block === undefined || profession === undefined) throw new Error("no B1 peasants");
    return labourEligibleWorkforce(block, profession);
  };
  const floorOf = (world: World, provinceId: number): number =>
    world.labourMarket.provinces.find((province) => province.provinceId === provinceId)?.peasantAlternativeIncomeRUSDPerYear ?? Number.NaN;

  test("worked by hand: the farm's value added a year over the peasants' eligible workers, and the world opens at it", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    expect(computeBuildingCapacity(world, scenario.definitions, b1Farm(world)).capacityTU).toBeCloseTo(1, 12);
    const eligible = b1Eligible(world, scenario);
    expect(eligible).toBeGreaterThan(0);
    // 1 TU × 10,000 kg × 0.05 RUSD × 365 days (1900) = 182,500 RUSD a year.
    const expected = 182_500 / eligible;
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1)).toBeCloseTo(expected, 9);
    expect(floorOf(world, M5_REGION_B1)).toBeCloseTo(expected, 9);
  });

  test("hired workers on the farm share its value added", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    const before = measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1) ?? 0;
    const eligible = b1Eligible(world, scenario);
    // 500 laborers hired on the farm (the one cause changed); the farm's staffing is unchanged.
    world.employment.push({ id: 9_999, popBlockId: 3, buildingInstanceId: b1Farm(world), professionId: M5_LABORERS, workers: 500 });
    const after = measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1) ?? 0;
    expect(after).toBeCloseTo((before * eligible) / (eligible + 500), 9);
  });

  test("profit paid out does not enter it; utilisation and prices do", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    const base = measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1) ?? 0;
    // The owners' income (profit paid out, transfers) changes; the measure does not.
    for (const block of world.popBlocks) block.incomeSmoothedRUSDPerCapitaDay *= 10;
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1)).toBeCloseTo(base, 9);
    // The farm at half its capacity over the month: half the value added.
    const half = new Map([[b1Farm(world), 0.5]]);
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, half).get(M5_REGION_B1)).toBeCloseTo(base / 2, 9);
    // Grain worth nothing: nothing earned on the land, and never below zero.
    const marketId = world.provinceEconomies.find((province) => province.id === M5_REGION_B1)?.marketId;
    const market = world.markets.find((entry) => entry.id === marketId);
    if (market === undefined) throw new Error("no B1 market");
    market.priceRUSD[M5_GRAIN] = 0;
    market.priceSmoothedRUSD[M5_GRAIN] = 0;
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_B1)).toBe(0);
  });

  test("a building its owner block does not work is not a family farm", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    // A1's food plant belongs to A1's peasants but laborers staff it: it is not counted.
    const plant = world.buildings.find((building) => building.definitionId === M5_FOOD_PLANT);
    expect(plant?.provinceId).toBe(M5_REGION_A1);
    const withPlant = measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_A1) ?? 0;
    world.employment = world.employment.filter((assignment) => assignment.buildingInstanceId !== plant?.id);
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, null).get(M5_REGION_A1)).toBeCloseTo(withPlant, 9);
    // B1's farm with its own workers gone is no longer a family farm: no floor measured.
    const farm = b1Farm(world);
    world.employment = world.employment.filter((assignment) => assignment.buildingInstanceId !== farm);
    expect(measureLandIncome(world, scenario.definitions, world.dayIndex, null).has(M5_REGION_B1)).toBe(false);
  });

  test("the labour month moves the floor a twelfth of the way to the measure; without a measure, toward none", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    for (const province of world.labourMarket.provinces) province.peasantAlternativeIncomeRUSDPerYear = 100;
    updateLabourMarketMonth(world, scenario.definitions, FIRST_OF_FEBRUARY, new Map([[M5_REGION_B1, 340]]));
    expect(floorOf(world, M5_REGION_B1)).toBeCloseTo(100 + PEASANT_ALTERNATIVE_MONTHLY_WEIGHT * 240, 9);
    expect(floorOf(world, M5_REGION_A2)).toBeCloseTo(100 * (1 - PEASANT_ALTERNATIVE_MONTHLY_WEIGHT), 9);
    // No measure passed: the floor is left as it is.
    updateLabourMarketMonth(world, scenario.definitions, FIRST_OF_FEBRUARY + 28);
    expect(floorOf(world, M5_REGION_B1)).toBeCloseTo(100 + PEASANT_ALTERNATIVE_MONTHLY_WEIGHT * 240, 9);
  });

  test("a labour month with the floor conserves people and money and is deterministic", () => {
    const one = (): World => {
      const scenario = m5Scenario();
      const world = createEconomyWorld(scenario);
      world.dayIndex = FIRST_OF_FEBRUARY;
      const total = people(world);
      const cash = totalCash(world);
      runLabourMonthPhase(world, scenario.definitions, FIRST_OF_FEBRUARY);
      expect(people(world)).toBe(total);
      expect(totalCash(world)).toBeCloseTo(cash, 4);
      for (const province of world.labourMarket.provinces) expect(Number.isFinite(province.peasantAlternativeIncomeRUSDPerYear)).toBe(true);
      return world;
    };
    expect(hashWorld(one())).toBe(hashWorld(one()));
  });
});

describe("S1 §41 O1: family farms take in whom their food can feed", () => {
  // The fixture's farms: 1 throughput unit a day, 10,000 kg of grain a unit.
  const KCAL = 1950;
  const grainKcal = (kcal: number): Float64Array => {
    const table = new Float64Array(3);
    table[M5_GRAIN] = kcal;
    return table;
  };
  const farmIn = (world: World, provinceId: number): number => {
    const farm = world.buildings.find((building) => building.provinceId === provinceId && building.definitionId === M5_FARM);
    if (farm === undefined) throw new Error("no farm");
    return farm.id;
  };
  const personsIn = (world: World, provinceId: number, professionId: number): number =>
    world.popBlocks.filter((block) => block.provinceId === provinceId && block.professionId === professionId).reduce((sum, block) => sum + populationTotal(block), 0);

  test("room = the family farms' kcal at capacity ÷ the requirement − the subsistence persons; hired hands take their share", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    expect(computeBuildingCapacity(world, scenario.definitions, farmIn(world, M5_REGION_B1)).capacityTU).toBeCloseTo(1, 12);
    const room = measureFamilyFoodRoom(world, scenario.definitions, grainKcal(3_400), KCAL);
    // B1: 34,000,000 kcal a day ÷ 1,950 − its peasants.
    expect(room.get(M5_REGION_B1)).toBeCloseTo(34_000_000 / KCAL - personsIn(world, M5_REGION_B1, M5_PEASANTS), 6);
    // 500 laborers hired on the B1 farm (the one cause changed): the family keeps its share.
    const farm = farmIn(world, M5_REGION_B1);
    const own = world.employment.filter((assignment) => assignment.buildingInstanceId === farm).reduce((sum, assignment) => sum + assignment.workers, 0);
    expect(own).toBeGreaterThan(0);
    world.employment.push({ id: 9_999, popBlockId: 3, buildingInstanceId: farm, professionId: M5_LABORERS, workers: 500 });
    const hired = measureFamilyFoodRoom(world, scenario.definitions, grainKcal(3_400), KCAL);
    expect(hired.get(M5_REGION_B1)).toBeCloseTo((34_000_000 * own) / (own + 500) / KCAL - personsIn(world, M5_REGION_B1, M5_PEASANTS), 6);
    // Farms that cannot feed more than their households give no room.
    expect(measureFamilyFoodRoom(world, scenario.definitions, grainKcal(100), KCAL).size).toBe(0);
    expect(() => measureFamilyFoodRoom(world, scenario.definitions, grainKcal(3_400), 0)).toThrow(RangeError);
  });

  test("a building its owner block does not work is not a family farm", () => {
    const scenario = m5Scenario();
    const world = createEconomyWorld(scenario);
    const farm = farmIn(world, M5_REGION_B1);
    world.employment = world.employment.filter((assignment) => assignment.buildingInstanceId !== farm);
    expect(measureFamilyFoodRoom(world, scenario.definitions, grainKcal(3_400), KCAL).has(M5_REGION_B1)).toBe(false);
  });

  test("A2's jobless laborers join its peasant households only where the farm can feed them; people and money are conserved", () => {
    const run = (kcal: number | undefined): { world: World; peasants0: number; laborers0: number } => {
      // 100 peasant jobs a unit on the farms: the peasants' unemployment is far above the
      // frictional rate, so without the family food room nobody may join them.
      const scenario = m5Scenario();
      scenario.definitions = {
        ...scenario.definitions,
        buildings: scenario.definitions.buildings.map((building) =>
          building.id === M5_FARM ? { ...building, jobs: building.jobs.map((job) => ({ ...job, workersPerThroughputUnit: 100 })) } : building,
        ),
      };
      const world = createEconomyWorld(scenario);
      world.dayIndex = FIRST_OF_FEBRUARY;
      const total = people(world);
      const cash = totalCash(world);
      const peasants0 = personsIn(world, M5_REGION_A2, M5_PEASANTS);
      const laborers0 = personsIn(world, M5_REGION_A2, M5_LABORERS);
      runLabourMonthPhase(world, scenario.definitions, FIRST_OF_FEBRUARY, kcal === undefined ? undefined : grainKcal(kcal));
      expect(people(world)).toBe(total);
      expect(totalCash(world)).toBeCloseTo(cash, 4);
      return { world, peasants0, laborers0 };
    };
    const gain = (r: { world: World; peasants0: number }): number => personsIn(r.world, M5_REGION_A2, M5_PEASANTS) - r.peasants0;
    // Without food energy the work-sharers count as employed, so the frictional pool admits
    // movers whatever the farm can feed (the rule before O1, kept for worlds without food energy).
    const none = run(undefined);
    expect(gain(none)).toBeGreaterThan(0);
    // With it the farm feeds 17,436 persons against its 8,000: the jobless laborers join.
    const fed = run(3_400);
    expect(gain(fed)).toBeGreaterThan(0);
    expect(personsIn(fed.world, M5_REGION_A2, M5_LABORERS)).toBeLessThan(fed.laborers0);
    // A farm that feeds fewer than its household (100 kcal a kg; the one cause changed) takes nobody:
    // its jobs are filled and its food has no room.
    expect(gain(run(100))).toBe(0);
    // Deterministic.
    expect(hashWorld(run(3_400).world)).toBe(hashWorld(fed.world));
  });
});
