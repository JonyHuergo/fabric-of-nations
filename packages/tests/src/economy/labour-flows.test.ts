/**
 * S1 F5 (plan §13): labour flows to jobs.
 *
 * Rule 1 (Q55): room for arrivals = vacancies + max(0, u_f × labour force − unemployed), for
 * mobility and migration alike, u_f = FRICTIONAL_UNEMPLOYMENT_RATE. People arrive ahead of jobs
 * only while a profession's unemployment is below the frictional rate.
 */

import {
  arrivalRoomWorkers,
  createEconomyWorld,
  FRICTIONAL_UNEMPLOYMENT_RATE,
  hashWorld,
  populationTotal,
  runLabourMonthPhase,
  type EconomyScenarioDef,
  type World,
} from "@century/sim";

import { totalCash } from "../fixtures/m3e.js";
import { M5_FOOD_PLANT, M5_LABORERS, M5_REGION_A1, M5_REGION_A2 } from "../fixtures/m5.js";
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
