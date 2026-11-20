/**
 * S1 F2 (Statecraft S1 plan §11.4; designer's answer Q38): the labour month's record of how
 * far each building ran below its capacity under the daily supply rule (`supplyResponse.ts`),
 * read by the land-income floor (S1 F5); the staffing ceiling's cap that also read it was
 * removed by S1 F7f (Q90 (a)).
 * Kept apart from the rule so the labour month can read it without importing the rule's
 * dependencies (technology, politics), which import the labour market.
 */

import type { Id } from "../types.js";
import type { World } from "../world.js";
import type { SupplyResponse } from "./supplyResponse.js";
import type { UtilisationShortfall } from "./types.js";

/**
 * After the market phase: one more day in the labour month's utilisation, and each building
 * held below capacity adds 1 − u to its shortfall (days). Kept only while the labour market
 * runs (the labour month's floor reads it).
 */
export function recordUtilisation(world: World, supply: SupplyResponse): void {
  const state = world.labourMarket;
  if (!state.enabled) return;
  state.utilisationDays += 1;
  if (supply.buildingsBelowCapacity === 0) return;
  const previous = state.utilisationShortfall;
  const merged: UtilisationShortfall[] = [];
  let read = 0;
  const utilisation = supply.utilisation;
  for (let buildingId = 0; buildingId < utilisation.length; buildingId += 1) {
    const u = utilisation[buildingId] ?? 1;
    if (!(u < 1)) continue;
    while (read < previous.length && (previous[read]?.buildingId ?? 0) < buildingId) merged.push(previous[read++] as UtilisationShortfall);
    const existing = read < previous.length && previous[read]?.buildingId === buildingId ? previous[read++] : undefined;
    merged.push({ buildingId, shortfall: (existing?.shortfall ?? 0) + (1 - u) });
  }
  while (read < previous.length) merged.push(previous[read++] as UtilisationShortfall);
  state.utilisationShortfall = merged;
}

/**
 * The month's mean utilisation of each building, ū = 1 − shortfall ÷ days (absent, so 1, for a
 * building never held below capacity or when no day was recorded), without the reset. Read
 * by the labour month's floor (S1 F5, plan §13.3 rule 3) before the ceilings take it.
 */
export function peekMonthUtilisation(world: World): ReadonlyMap<Id, number> {
  const state = world.labourMarket;
  const days = state.utilisationDays;
  const result = new Map<Id, number>();
  if (days > 0) {
    for (const entry of state.utilisationShortfall) {
      const mean = 1 - entry.shortfall / days;
      result.set(entry.buildingId, mean > 0 ? mean : 0);
    }
  }
  return result;
}

/**
 * The month's mean utilisation of each building (`peekMonthUtilisation`), and the reset for
 * the next month. The labour month takes it after the floor has read it (S1 F7f: the ceilings
 * no longer read it, Q90 (a), Q92 (a)).
 */
export function takeMonthUtilisation(world: World): ReadonlyMap<Id, number> {
  const result = peekMonthUtilisation(world);
  world.labourMarket.utilisationDays = 0;
  world.labourMarket.utilisationShortfall = [];
  return result;
}
