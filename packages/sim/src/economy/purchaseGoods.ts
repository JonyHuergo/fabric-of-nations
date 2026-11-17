/**
 * Statecraft S1 F1: the goods that freight and military procurement buy.
 *
 * Freight is bought as transport services (`transport-services`) from the origin
 * market's producers on the shipper's next market day; military procurement buys
 * armaments (`armaments`) from the home market's stock. A catalogue without the good
 * has no seller of it anywhere, so nothing is bought and the payer keeps the money.
 * Both are looked up by key once per definitions object (no module-level mutable state
 * beyond this cache, which is derived and safe to discard).
 */

import type { Id } from "../types.js";
import type { EconomyDefinitions } from "./types.js";

/** Key of the good freight buys. */
export const FREIGHT_GOOD_KEY = "transport-services";
/** Key of the good military procurement buys. */
export const ARMAMENTS_GOOD_KEY = "armaments";

const cache = new WeakMap<readonly unknown[], { freight: Id | null; armaments: Id | null }>();

function lookup(definitions: Pick<EconomyDefinitions, "goods">): { freight: Id | null; armaments: Id | null } {
  let found = cache.get(definitions.goods);
  if (found === undefined) {
    let freight: Id | null = null;
    let armaments: Id | null = null;
    for (const good of definitions.goods) {
      if (good.key === FREIGHT_GOOD_KEY) freight = good.id;
      if (good.key === ARMAMENTS_GOOD_KEY) armaments = good.id;
    }
    found = { freight, armaments };
    cache.set(definitions.goods, found);
  }
  return found;
}

/** The transport-services good id, or null when the catalogue has none. */
export function freightGoodId(definitions: Pick<EconomyDefinitions, "goods">): Id | null {
  return lookup(definitions).freight;
}

/** The armaments good id, or null when the catalogue has none. */
export function armamentsGoodId(definitions: Pick<EconomyDefinitions, "goods">): Id | null {
  return lookup(definitions).armaments;
}
