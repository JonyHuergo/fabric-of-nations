/**
 * S1 F3 (plan §12): the state lives within its means. At each employment refresh a
 * country's institution posts are sized to what its treasury can pay:
 *
 *   s = clamp((R + max(0, C − Z) ÷ H − X) ÷ A, 0, 1), funded_i = s × appropriation_i
 *
 * R the last closed period's revenue a year, X welfare budget + interest a year (met first,
 * Q48), C treasury cash, Z its reserve target, H = TREASURY_DRAWDOWN_YEARS (Q47), A the five
 * institutions' appropriations. No closed period yet (day 0), or no appropriations: s = 1.
 * Also Q49 (b): the AI's solvency test counts the institutions' payroll.
 */

import {
  buildCountryAIObservation,
  buildLabourWageTable,
  createEconomyWorld,
  deserializeWorld,
  governmentPeriodTotals,
  hashWorld,
  INSTITUTION_KINDS,
  institutionFundingRUSDPerYear,
  institutionMeansShare,
  institutionMeansShares,
  institutionProfession,
  institutionStaff,
  labourEligibleWorkforce,
  measureLabourMarket,
  planCountryActions,
  planInstitutionSlots,
  refreshEmployment,
  serializeWorld,
  tick,
  TREASURY_DRAWDOWN_YEARS,
  type CountryAIObservation,
  type EconomyScenarioDef,
  type World,
} from "@century/sim";

import { accountBalance, economyTickContext, totalCash } from "../fixtures/m3e.js";
import { M5_COUNTRY_A } from "../fixtures/m5.js";
import { p7InstitutionScenario } from "../fixtures/p7.js";

const FIRST_OF_FEBRUARY = 31;
const MONEY_TOLERANCE = 1e-6;

function countryA(world: World): World["countries"][number] {
  const country = world.countries.find((entry) => entry.id === M5_COUNTRY_A);
  if (country === undefined) throw new Error("no country A");
  return country;
}

function treasury(world: World): number {
  return accountBalance(world, countryA(world).treasuryAccountId);
}

function appropriations(world: World, scenario: EconomyScenarioDef): number {
  const country = countryA(world);
  return INSTITUTION_KINDS.reduce((sum, kind) => sum + institutionFundingRUSDPerYear(world, scenario.definitions, country, kind), 0);
}

/**
 * The fixture run to 1 February, so January is a closed period. `modest` first sets country A's
 * appropriations near its revenue (administration and health 2,000, schools and research 4,000,
 * training 0 RUSD a year), so that its treasury still holds cash on 1 February; the fixture's own
 * training budget (200,000 a year against a revenue of about 4,700) empties it in January.
 */
function februaryWorld(options: { readonly modest?: boolean } = {}): { world: World; scenario: EconomyScenarioDef } {
  const scenario = p7InstitutionScenario();
  const world = createEconomyWorld(scenario);
  if (options.modest === true) {
    const country = countryA(world);
    country.institutions = { ...country.institutions, fundedAnnualRUSD: 2_000 };
    country.education = { ...country.education, fundedAnnualRUSD: 4_000 };
    country.labor = { ...country.labor, trainingBudgetRUSDPerYear: 0 };
    refreshEmployment(world, scenario.definitions, world.dayIndex, { force: true });
  }
  const context = economyTickContext(scenario);
  while (world.dayIndex < FIRST_OF_FEBRUARY) tick(world, context);
  expect(world.finance.periodSummaries.length).toBeGreaterThan(0);
  return { world, scenario };
}

/** January's revenue of country A, RUSD a year (income tax + business tax + customs duty). */
function januaryRevenue(world: World): number {
  const summary = world.finance.periodSummaries.at(-1);
  if (summary === undefined) throw new Error("no closed period");
  const totals = governmentPeriodTotals(world.finance, summary).find((entry) => entry.countryId === M5_COUNTRY_A);
  if (totals === undefined) throw new Error("no totals for country A");
  const days = summary.periodEndDay - summary.periodStartDay + 1;
  return ((totals.incomeTaxRevenueRUSD + totals.businessTaxRevenueRUSD + (totals.customsDutyRevenueRUSD ?? 0)) * 365) / days;
}

/** The factor that makes country A's appropriations `multiple` times its means (R + D − X). */
function overspendFactor(world: World, scenario: EconomyScenarioDef, multiple: number): number {
  const means = institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A);
  if (means === undefined || means.revenueRUSDPerYear === null) throw new Error("no means");
  const available = means.revenueRUSDPerYear + means.drawdownRUSDPerYear - means.committedRUSDPerYear;
  return (multiple * available) / means.appropriationsRUSDPerYear;
}

/** Scale every appropriation of country A by `factor` (the policy values, as an action would). */
function scaleAppropriations(world: World, factor: number): void {
  const country = countryA(world);
  country.institutions = { ...country.institutions, fundedAnnualRUSD: country.institutions.fundedAnnualRUSD * factor };
  country.education = { ...country.education, fundedAnnualRUSD: country.education.fundedAnnualRUSD * factor };
  country.labor = { ...country.labor, trainingBudgetRUSDPerYear: country.labor.trainingBudgetRUSDPerYear * factor };
}

function staffOf(world: World): number {
  return INSTITUTION_KINDS.reduce((sum, kind) => sum + institutionStaff(world, M5_COUNTRY_A, kind), 0);
}

describe("S1 F3 the means share (plan §12.3)", () => {
  const base = { committedRUSDPerYear: 0, cashRUSD: 0, reserveRUSD: 0, appropriationsRUSDPerYear: 1_000 };

  test("revenue that covers the appropriations gives 1, whatever the cash", () => {
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 1_000 })).toBe(1);
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 5_000, cashRUSD: 0 })).toBe(1);
  });

  test("half the revenue and no cash above the reserve gives one half", () => {
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 500, cashRUSD: 300, reserveRUSD: 300 })).toBeCloseTo(0.5, 12);
  });

  test("cash above the reserve adds (C − Z) ÷ H a year", () => {
    const share = institutionMeansShare({ ...base, revenueRUSDPerYear: 500, cashRUSD: 400, reserveRUSD: 100 });
    expect(share).toBeCloseTo((500 + 300 / TREASURY_DRAWDOWN_YEARS) / 1_000, 12);
    expect(TREASURY_DRAWDOWN_YEARS).toBe(1);
    // Cash below the reserve adds nothing (it does not subtract either).
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 500, cashRUSD: 50, reserveRUSD: 100 })).toBeCloseTo(0.5, 12);
  });

  test("welfare and interest are met first (Q48), down to nothing", () => {
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 800, committedRUSDPerYear: 300 })).toBeCloseTo(0.5, 12);
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 200, committedRUSDPerYear: 300 })).toBe(0);
  });

  test("no closed period yet, or no appropriations, gives 1", () => {
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: null })).toBe(1);
    expect(institutionMeansShare({ ...base, revenueRUSDPerYear: 0, appropriationsRUSDPerYear: 0 })).toBe(1);
  });

  test("the share has no memory: recovering means raise it again (the lesson of Q38)", () => {
    const low = institutionMeansShare({ ...base, revenueRUSDPerYear: 100 });
    const recovered = institutionMeansShare({ ...base, revenueRUSDPerYear: 900 });
    expect(low).toBeCloseTo(0.1, 12);
    expect(recovered).toBeCloseTo(0.9, 12);
  });

  test("invalid inputs are rejected", () => {
    expect(() => institutionMeansShare({ ...base, revenueRUSDPerYear: Number.NaN })).toThrow(RangeError);
    expect(() => institutionMeansShare({ ...base, revenueRUSDPerYear: 1, cashRUSD: Number.POSITIVE_INFINITY })).toThrow(RangeError);
    expect(() => institutionMeansShare({ ...base, revenueRUSDPerYear: 1, appropriationsRUSDPerYear: -1 })).toThrow(RangeError);
    expect(() => institutionMeansShare({ ...base, revenueRUSDPerYear: 1, committedRUSDPerYear: -1 })).toThrow(RangeError);
  });
});

describe("S1 F3 posts sized to the means (plan §12.3, §12.7)", () => {
  test("day 0 has no closed period: the share is 1 and posts are appropriation ÷ wage", () => {
    const scenario = p7InstitutionScenario();
    const world = createEconomyWorld(scenario);
    const means = institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A);
    expect(means?.share).toBe(1);
    const wages = buildLabourWageTable(world, scenario.definitions);
    const plan = planInstitutionSlots(world, scenario.definitions, wages, world.dayIndex);
    const admin = plan.byCountry.get(M5_COUNTRY_A)?.get("administration");
    const funding = institutionFundingRUSDPerYear(world, scenario.definitions, countryA(world), "administration");
    expect(admin?.slots).toBe(Math.floor(funding / (admin?.wageRUSDPerYear ?? 1)));
  });

  test("the share is read from the last closed period, the treasury and the policy", () => {
    const { world, scenario } = februaryWorld();
    scaleAppropriations(world, 1e4); // far beyond any revenue
    const means = institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A);
    if (means === undefined) throw new Error("no means for country A");
    const country = countryA(world);
    const revenue = januaryRevenue(world);
    expect(means.revenueRUSDPerYear).toBeCloseTo(revenue, 6);
    expect(means.appropriationsRUSDPerYear).toBeCloseTo(appropriations(world, scenario), 6);
    expect(means.committedRUSDPerYear).toBeCloseTo(country.fiscal.welfareBudgetRUSDPerYear, 6);
    const drawdown = Math.max(0, treasury(world) - country.fiscal.reserveTargetRUSD) / TREASURY_DRAWDOWN_YEARS;
    expect(means.share).toBeCloseTo((revenue + drawdown - means.committedRUSDPerYear) / means.appropriationsRUSDPerYear, 12);
    expect(means.share).toBeGreaterThan(0);
    expect(means.share).toBeLessThan(1);
  });

  test("posts are floor(s × appropriation ÷ wage) for every institution", () => {
    const { world, scenario } = februaryWorld({ modest: true });
    scaleAppropriations(world, overspendFactor(world, scenario, 3));
    const share = institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A)?.share ?? Number.NaN;
    const wages = buildLabourWageTable(world, scenario.definitions);
    const plan = planInstitutionSlots(world, scenario.definitions, wages, world.dayIndex);
    let checked = 0;
    for (const kind of INSTITUTION_KINDS) {
      const entry = plan.byCountry.get(M5_COUNTRY_A)?.get(kind);
      if (entry === undefined) continue;
      const appropriation = institutionFundingRUSDPerYear(world, scenario.definitions, countryA(world), kind);
      expect(entry.slots).toBe(Math.floor((share * appropriation) / entry.wageRUSDPerYear));
      expect(entry.slots).toBeLessThan(Math.floor(appropriation / entry.wageRUSDPerYear));
      checked += 1;
    }
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(1);
    expect(checked).toBeGreaterThan(0);
  });

  test("a state with no means releases its staff, who stay in their blocks as unemployed; posts return with the means", () => {
    const { world, scenario } = februaryWorld();
    const staffBefore = staffOf(world);
    expect(staffBefore).toBeGreaterThan(0);
    const cash = totalCash(world);
    const country = countryA(world);
    // Welfare is met first (Q48): a welfare budget above every means leaves the posts nothing.
    const welfare = country.fiscal.welfareBudgetRUSDPerYear;
    country.fiscal = { ...country.fiscal, welfareBudgetRUSDPerYear: 10 * (januaryRevenue(world) + treasury(world)) + 1 };
    expect(institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A)?.share).toBe(0);
    refreshEmployment(world, scenario.definitions, world.dayIndex, { force: true });
    expect(staffOf(world)).toBe(0);
    expect(totalCash(world)).toBeCloseTo(cash, 6);
    // Every eligible worker of an institution profession is employed or unemployed, never lost.
    const wages = buildLabourWageTable(world, scenario.definitions);
    const measured = measureLabourMarket(world, scenario.definitions, planInstitutionSlots(world, scenario.definitions, wages, world.dayIndex));
    for (const kind of ["administration", "education"] as const) {
      const profession = institutionProfession(scenario.definitions, kind);
      if (profession === undefined) throw new Error("no profession");
      const eligible = world.popBlocks
        .filter((block) => block.professionId === profession.id)
        .reduce((sum, block) => sum + labourEligibleWorkforce(block, profession), 0);
      let measuredEligible = 0;
      for (const counts of measured.byProvince.values()) measuredEligible += counts.eligible[profession.id] ?? 0;
      expect(measuredEligible).toBe(eligible);
      expect(eligible).toBeGreaterThan(0);
    }
    // The means recover: the posts and the staff come back at the next refresh.
    country.fiscal = { ...country.fiscal, welfareBudgetRUSDPerYear: welfare };
    refreshEmployment(world, scenario.definitions, world.dayIndex, { force: true });
    expect(staffOf(world)).toBeGreaterThan(0);
  });

  test("cash above the reserve buys posts; at the reserve only revenue does", () => {
    const { world, scenario } = februaryWorld({ modest: true });
    scaleAppropriations(world, overspendFactor(world, scenario, 3));
    expect(treasury(world)).toBeGreaterThan(0);
    const country = countryA(world);
    const wages = buildLabourWageTable(world, scenario.definitions);
    const slots = (): number => planInstitutionSlots(world, scenario.definitions, wages, world.dayIndex).byCountry.get(M5_COUNTRY_A)?.get("administration")?.slots ?? 0;
    const richer = slots();
    country.fiscal = { ...country.fiscal, reserveTargetRUSD: treasury(world) };
    const atReserve = slots();
    expect(atReserve).toBeLessThan(richer);
    expect(institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A)?.drawdownRUSDPerYear).toBe(0);
  });
});

describe("S1 F3 within its means over time (plan §12.7 items 2, 4 to 6)", () => {
  /** From 1 February with appropriations six times the means, 60 more days. */
  function overspendingRun(): { world: World; scenario: EconomyScenarioDef; days: { cash: number; adminShortfall: number; educationShortfall: number; educationPaid: number; totalCash: number }[] } {
    const { world, scenario } = februaryWorld({ modest: true });
    expect(treasury(world)).toBeGreaterThan(0);
    // Half the treasury's cash is its reserve; the state may draw on the other half.
    const country = countryA(world);
    country.fiscal = { ...country.fiscal, reserveTargetRUSD: treasury(world) / 2 };
    scaleAppropriations(world, overspendFactor(world, scenario, 6));
    refreshEmployment(world, scenario.definitions, world.dayIndex, { force: true });
    const context = economyTickContext(scenario);
    const days: { cash: number; adminShortfall: number; educationShortfall: number; educationPaid: number; totalCash: number }[] = [];
    for (let day = 0; day < 60; day += 1) {
      const result = tick(world, context);
      const fiscal = result.economy?.fiscal.countries.find((entry) => entry.countryId === M5_COUNTRY_A);
      const education = result.economy?.education.countries.find((entry) => entry.countryId === M5_COUNTRY_A);
      days.push({
        cash: treasury(world),
        adminShortfall: fiscal?.administrationShortfallRUSD ?? 0,
        educationShortfall: education?.shortfallRUSD ?? 0,
        educationPaid: education?.paidRUSD ?? 0,
        totalCash: totalCash(world),
      });
    }
    return { world, scenario, days };
  }

  test("the treasury never goes below its reserve, nobody is left unpaid, and the schools are paid", () => {
    const { world, days } = overspendingRun();
    const reserve = countryA(world).fiscal.reserveTargetRUSD;
    for (const day of days) {
      expect(day.cash).toBeGreaterThanOrEqual(reserve - MONEY_TOLERANCE);
      expect(day.adminShortfall).toBeLessThanOrEqual(MONEY_TOLERANCE);
      expect(day.educationShortfall).toBeLessThanOrEqual(MONEY_TOLERANCE);
    }
    expect(days.some((day) => day.educationPaid > 0)).toBe(true);
    // The cash falls towards the reserve: the state draws on it, it does not hoard it.
    expect((days.at(-1)?.cash ?? 0)).toBeLessThan(days[0]?.cash ?? 0);
  });

  test("designated cash is conserved every day", () => {
    const { days } = overspendingRun();
    for (const day of days) expect(day.totalCash).toBeCloseTo(days[0]?.totalCash ?? 0, 4);
  });

  test("determinism: two runs give the same hash", () => {
    expect(hashWorld(overspendingRun().world)).toBe(hashWorld(overspendingRun().world));
  });

  test("save round trip: no new state; the shares are recomputed equal after load", () => {
    const { world, scenario } = overspendingRun();
    const before = institutionMeansShares(world, scenario.definitions).get(M5_COUNTRY_A);
    const loaded = deserializeWorld(serializeWorld(world));
    expect(hashWorld(loaded)).toBe(hashWorld(world));
    expect(institutionMeansShares(loaded, scenario.definitions).get(M5_COUNTRY_A)).toEqual(before);
    expect(before?.share).toBeLessThan(1);
  });
});

describe("S1 F3 the AI sees its payroll (Q49 b)", () => {
  function observation(payrollRUSD: number): CountryAIObservation {
    return {
      countryId: M5_COUNTRY_A,
      dayIndex: 40,
      fiscal: {
        incomeTaxRate: 0.1,
        incomeTaxAllowanceRUSDPerYear: 0,
        welfareBudgetRUSDPerYear: 0,
        welfareMaxWealthLevel: 99,
        businessProfitTaxRate: 0,
        reserveTargetRUSD: 0,
      },
      treasuryCashRUSD: 1_000_000,
      provinceIds: [0],
      population: 1_000,
      blocks: [
        { popBlockId: 0, provinceId: 0, population: 1_000, literacy: 0.2, wealthLevel: 40, militancy: 0.05, unmetSubsistenceDays: 0, unmetBasicDays: 0, comfortFulfilledDays: 10 },
      ],
      lastClosedPeriod: { periodStartDay: 0, periodEndDay: 29, incomeTaxRUSD: 100_000, welfarePaidRUSD: 0, interestExpenseRUSD: 0, institutionPayrollRUSD: payrollRUSD },
      debt: { enabled: false, outstandingPrincipalRUSD: 0 },
    };
  }

  test("payroll above revenue is a deficit: the AI restores solvency", () => {
    expect(planCountryActions(observation(0)).goalId).toBe("maintain");
    const decision = planCountryActions(observation(200_000));
    expect(decision.goalId).toBe("restore-solvency");
  });

  test("the observation reports the institutions' payroll of the last closed period", () => {
    const { world } = februaryWorld();
    const summary = world.finance.periodSummaries.at(-1);
    if (summary === undefined) throw new Error("no closed period");
    const totals = governmentPeriodTotals(world.finance, summary).find((entry) => entry.countryId === M5_COUNTRY_A);
    const expected = (totals?.administrationExpenseRUSD ?? 0) + (totals?.educationExpenseRUSD ?? 0) + (totals?.trainingExpenseRUSD ?? 0);
    expect(expected).toBeGreaterThan(0);
    const observed = buildCountryAIObservation(world, M5_COUNTRY_A, world.dayIndex);
    expect(observed.lastClosedPeriod?.institutionPayrollRUSD).toBeCloseTo(expected, 6);
  });
});
