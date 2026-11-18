/**
 * S1 F3 (plan §12.3): one country's revenue and interest in a closed finance period, for the
 * institutions' means share. Its own module, importing only the finance index and types, so
 * that the labour market can read it without the runtime cycle through `period.ts`
 * (period → validation → politics → labourMarket).
 */

import type { Id, MoneyRUSD } from "../types.js";
import { financeIndexOfTable } from "./accounts.js";
import type { FinancePeriodSummary, FinanceState } from "./types.js";

/** One country's revenue and interest in one closed period, RUSD (S1 F3, plan §12.3). */
export interface CountryPeriodMeansTotals {
  /** Income tax + business tax + customs duty. */
  readonly revenueRUSD: MoneyRUSD;
  readonly interestExpenseRUSD: MoneyRUSD;
}

/**
 * The revenue and interest of one country in a period, equal to the corresponding fields of
 * `governmentPeriodTotals` but read from the country's own accounts through the cached finance
 * index, not by scanning every account of the summary (that scan costs about 50 ms on the
 * 1900 world, and the means share runs several times on a labour month's day). Null when the
 * country has no accounts or totals in the period (a country created after it closed).
 */
export function countryPeriodMeansTotals(
  finance: FinanceState,
  summary: FinancePeriodSummary,
  countryId: Id,
): CountryPeriodMeansTotals | null {
  if (summary.countryFiscalTotals !== undefined) {
    const totals = summary.countryFiscalTotals[countryId];
    if (totals === undefined) return null;
    return {
      revenueRUSD: totals.incomeTaxRevenueRUSD + totals.businessTaxRevenueRUSD + (totals.customsDutyRevenueRUSD ?? 0),
      interestExpenseRUSD: totals.interestExpenseRUSD,
    };
  }
  const index = financeIndexOfTable(finance.accounts);
  let found = false;
  const valueOf = (subtype: "income-tax-revenue" | "business-tax-revenue" | "customs-duty-revenue" | "interest-expense"): number => {
    const account = index.find("country", countryId, subtype);
    if (account === undefined) return 0;
    found = true;
    const value = summary.accountTotals[account.id] ?? 0;
    if (!Number.isFinite(value)) throw new RangeError(`summary account total ${String(account.id)} is not finite`);
    return value;
  };
  const revenue = valueOf("income-tax-revenue") + valueOf("business-tax-revenue") + valueOf("customs-duty-revenue");
  const interest = valueOf("interest-expense");
  return found ? { revenueRUSD: revenue, interestExpenseRUSD: interest } : null;
}
