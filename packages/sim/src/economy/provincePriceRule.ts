/**
 * S1 §45.15 (O6 step 2), item 6: the price rule of a province, in O4's stock-flow form, and the
 * range a province's price is held in around its hub.
 *
 *   gap      = T · ŝ − stock
 *   wanted   = D + max(0, gap) ÷ H
 *   offered  = Q + max(0, −gap) ÷ H
 *   change   = clamp(κ · (wanted − offered) ÷ max(wanted, offered, ε), −δ, +δ)
 *
 * D: the province's funded demand today (units); Q: its same-day output (units); stock: its
 * opening stock (units); T: the good's cover target (days); ŝ: the province's smoothed offtake
 * (units a day; 0 before the first observation); H = STOCK_GAP_HORIZON_COVER_MULTIPLE × T (days).
 * κ and δ are D1's (M3_PRICE_KAPPA, M3_PRICE_MAX_DAILY_CHANGE). Cadence: daily, after the round.
 */

import { M3_PRICE_EPSILON, M3_PRICE_KAPPA, M3_PRICE_MAX_DAILY_CHANGE } from "./constants.js";

/** The stock-flow imbalance, dimensionless in [−1, 1]. Inputs finite and non-negative; H > 0. */
export function stockFlowImbalance(demand: number, output: number, stock: number, targetStock: number, horizonDays: number): number {
  for (const value of [demand, output, stock, targetStock]) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError("stock-flow inputs must be finite and non-negative");
  }
  if (!(horizonDays > 0) || !Number.isFinite(horizonDays)) throw new RangeError("stock-flow horizon must be positive");
  const gap = targetStock - stock;
  const wanted = demand + Math.max(0, gap) / horizonDays;
  const offered = output + Math.max(0, -gap) / horizonDays;
  return (wanted - offered) / Math.max(wanted, offered, M3_PRICE_EPSILON);
}

/** D1's bounded daily step: price × (1 + clamp(κ · imbalance, −δ, +δ)). */
export function steppedPrice(oldPrice: number, imbalance: number): number {
  const change = Math.max(-M3_PRICE_MAX_DAILY_CHANGE, Math.min(M3_PRICE_MAX_DAILY_CHANGE, M3_PRICE_KAPPA * imbalance));
  return oldPrice * (1 + change);
}

/**
 * Hold a province's price inside [hub − carriage, hub + carriage] (RUSD per unit). An infinite
 * carriage (no link, or a good never carried) leaves it free. The edge is −1 at the lower bound,
 * +1 at the upper, 0 inside; a price on a bound is that exact bound.
 */
export function clampToRange(price: number, hubPrice: number, carriage: number): { readonly price: number; readonly edge: -1 | 0 | 1 } {
  if (!Number.isFinite(carriage)) return { price, edge: 0 };
  const lower = Math.max(0, hubPrice - carriage);
  const upper = hubPrice + carriage;
  if (price <= lower && lower > 0) return { price: lower, edge: -1 };
  if (price >= upper) return { price: upper, edge: 1 };
  return { price, edge: 0 };
}
