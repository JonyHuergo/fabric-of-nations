/**
 * S1 F2 (Statecraft S1 plan §11.3; designer's answer Q41): spoilage of perishable stock.
 *
 * Lots carry no age (one lot per good and owner), so spoilage is first-order decay: over Δ
 * days a lot of Q of good g loses Q × (1 − (1 − r_g)^Δ), r_g the good's `spoilageRatePerDay`
 * (dimensionless a day, 0 ≤ r < 1, provisional data). The phase runs once a day on every
 * market's lots as they stand at the day's start, before trade arrivals and the market; a
 * consignment in transit is charged for the days it travelled when it arrives
 * (`runTradeArrivals`), so a long route is no escape. A lot left at or below
 * QUANTITY_TOLERANCE is removed and all of it counted as spoiled, so the record is exact:
 * stock before − spoiled = stock after, per market and good. No money moves: stocks are not
 * on the accounts; the owner loses the sales.
 */

import type { DayIndex, Id } from "../types.js";
import { QUANTITY_TOLERANCE } from "../population/constants.js";
import { filterLots } from "./lotList.js";
import type { World } from "../world.js";
import type { EconomyDefinitions } from "./types.js";

/** One market's loss of one good today (physical units). */
export interface SpoilageEntry {
  readonly marketId: Id;
  readonly goodId: Id;
  /** The market's stock of the good before spoilage. */
  readonly stockBefore: number;
  readonly spoiled: number;
  /** Lots removed because what was left was within the quantity tolerance. */
  readonly lotsRemoved: number;
}

export interface SpoilagePhaseResult {
  readonly dayIndex: DayIndex;
  /** Ascending (market, good); only goods that spoil and had stock. */
  readonly entries: readonly SpoilageEntry[];
}

/** Share of a stock that survives Δ days of a daily spoilage rate r: (1 − r)^Δ. */
export function survivingShare(ratePerDay: number, days: number): number {
  if (!(ratePerDay > 0) || !(days > 0)) return 1;
  return (1 - ratePerDay) ** days;
}

/** What is left of `quantity` after Δ days; 0 when the rest is within the quantity tolerance. */
export function afterSpoilage(quantity: number, ratePerDay: number, days: number): number {
  const left = quantity * survivingShare(ratePerDay, days);
  return left <= QUANTITY_TOLERANCE ? 0 : left;
}

/** Spoil one day of every market's perishable lots. */
export function runSpoilagePhase(
  world: World,
  definitions: EconomyDefinitions,
  dayIndex: DayIndex,
  days = 1,
): SpoilagePhaseResult {
  const rate = new Float64Array(definitions.goods.length);
  let any = false;
  for (const good of definitions.goods) {
    if (good.spoilageRatePerDay > 0) {
      rate[good.id] = good.spoilageRatePerDay;
      any = true;
    }
  }
  if (!any) return { dayIndex, entries: [] };
  const entries: SpoilageEntry[] = [];
  for (const market of [...world.markets].sort((left, right) => left.id - right.id)) {
    const lots = market.stockLots;
    let removed = false;
    // Lots are in canonical (good, owner) order, so each good's lots are contiguous.
    let currentGood = -1;
    let before = 0;
    let spoiled = 0;
    let lotsRemoved = 0;
    const flush = (): void => {
      if (currentGood >= 0 && before > 0) {
        entries.push({ marketId: market.id, goodId: currentGood, stockBefore: before, spoiled, lotsRemoved });
      }
    };
    for (let index = 0; index < lots.count; index += 1) {
      const goodId = lots.good[index] ?? 0;
      const r = rate[goodId] ?? 0;
      if (!(r > 0)) continue;
      if (goodId !== currentGood) {
        flush();
        currentGood = goodId;
        before = 0;
        spoiled = 0;
        lotsRemoved = 0;
      }
      const quantity = lots.quantity[index] ?? 0;
      const left = afterSpoilage(quantity, r, days);
      before += quantity;
      spoiled += quantity - left;
      if (left === 0) {
        // Marked for removal: a lot must be strictly positive.
        lots.quantity[index] = 0;
        lotsRemoved += 1;
        removed = true;
      } else {
        lots.quantity[index] = left;
      }
    }
    flush();
    if (removed) filterLots(lots, (index) => (lots.quantity[index] ?? 0) > 0);
  }
  return { dayIndex, entries };
}
