/**
 * S1 §45.12 (O6 step 1): the carriage table. The cheapest carriage from every province to its
 * market's hub over the static province links (`EconomyDefinitions.geography`), by rail, cart
 * and sea (S1 §45.17), in base RUSD per tonne.
 *
 * Derived, never saved: it is recomputed from the geography and the provinces' markets whenever
 * either changes (a provincial transfer, and from S9 the transport stock). Nothing prices goods
 * with it in step 1; O6 step 2 turns it into each province's price range.
 *
 * Paths:
 * - first inside the province's own market (its own roads and coasts);
 * - a province its market cannot reach (an exclave) is reached through other markets'
 *   provinces, flagged `route = 1`;
 * - a province no link reaches keeps an infinite cost, flagged `route = 2`.
 * Ties between equal costs go to the lower province id, so the table is deterministic.
 */

import type { Id } from "../types.js";
import {
  CARRIAGE_CART_RUSD_PER_TONNE_KM,
  CARRIAGE_RAIL_RUSD_PER_TONNE_KM,
  CARRIAGE_SEA_RUSD_PER_TONNE_KM,
} from "./constants.js";
import { PROVINCE_LINK_MODES, type ProvinceGeographyDefinitions, type ProvinceLinkMode } from "./types.js";
import { assertValidRailData } from "./infrastructure.js";

/** Carriage rates by mode of link, base RUSD per tonne-kilometre. */
export interface CarriageRates {
  readonly railPerTonneKm: number;
  readonly cartPerTonneKm: number;
  readonly seaPerTonneKm: number;
}

/** The interim provisional rates of S1 §45.17 (Q203, Q205; constants module). */
export const INTERIM_CARRIAGE_RATES: CarriageRates = {
  railPerTonneKm: CARRIAGE_RAIL_RUSD_PER_TONNE_KM,
  cartPerTonneKm: CARRIAGE_CART_RUSD_PER_TONNE_KM,
  seaPerTonneKm: CARRIAGE_SEA_RUSD_PER_TONNE_KM,
};

/** The rate of a mode, base RUSD per tonne-kilometre. */
export function carriageRateOf(rates: CarriageRates, mode: ProvinceLinkMode): number {
  return mode === "sea" ? rates.seaPerTonneKm : mode === "rail" ? rates.railPerTonneKm : rates.cartPerTonneKm;
}

/** Where a province's cheapest path to its hub runs. */
export const CARRIAGE_ROUTE_OWN_MARKET = 0;
export const CARRIAGE_ROUTE_THROUGH_OTHERS = 1;
export const CARRIAGE_ROUTE_NONE = 2;

/** One row per province, in ascending province id. */
export interface ProvinceCarriageTable {
  readonly provinceIds: readonly Id[];
  /** The province's market's hub, or -1 when its market has none (or it has no market). */
  readonly hubProvinceId: Int32Array;
  /** Cheapest carriage of one tonne to the hub, base RUSD (Infinity when unreachable). */
  readonly costPerTonne: Float64Array;
  /** Length of that path, km (Infinity when unreachable). */
  readonly km: Float64Array;
  /** CARRIAGE_ROUTE_OWN_MARKET, CARRIAGE_ROUTE_THROUGH_OTHERS or CARRIAGE_ROUTE_NONE. */
  readonly route: Uint8Array;
}

/** Validate the static geography against the provinces it names. Throws on the first error. */
export function assertValidProvinceGeography(
  geography: ProvinceGeographyDefinitions,
  provinces: readonly { readonly id: Id; readonly marketId: Id | null }[],
  path = "geography",
): void {
  const marketOf = new Map(provinces.map((province) => [province.id, province.marketId]));
  let previous = -1;
  for (const id of geography.coastalProvinceIds) {
    if (!Number.isInteger(id) || !marketOf.has(id)) throw new RangeError(`${path}.coastalProvinceIds names unknown province ${String(id)}`);
    if (id <= previous) throw new RangeError(`${path}.coastalProvinceIds must be strictly ascending`);
    previous = id;
  }
  let previousKey = "";
  geography.links.forEach((link, index) => {
    const at = `${path}.links[${String(index)}]`;
    if (!marketOf.has(link.a) || !marketOf.has(link.b)) throw new RangeError(`${at} names an unknown province`);
    if (!(link.a < link.b)) throw new RangeError(`${at} must store the lower province id first`);
    if (!Number.isFinite(link.km) || link.km < 0) throw new RangeError(`${at}.km must be finite and non-negative`);
    if (link.kind !== "land" && link.kind !== "sea") throw new RangeError(`${at}.kind must be land or sea`);
    if (!(PROVINCE_LINK_MODES as readonly string[]).includes(link.mode)) throw new RangeError(`${at}.mode must be rail, cart or sea`);
    if ((link.kind === "sea") !== (link.mode === "sea")) throw new RangeError(`${at}: a sea link, and only a sea link, has mode sea`);
    const key = `${String(link.a).padStart(10, "0")}:${String(link.b).padStart(10, "0")}`;
    if (key <= previousKey) throw new RangeError(`${path}.links must be strictly ascending by (a, b)`);
    previousKey = key;
  });
  assertValidRailData(geography.railRouteKm, provinces, `${path}.railRouteKm`);
  let previousMarket = -1;
  for (const hub of geography.hubs) {
    if (!(hub.marketId > previousMarket)) throw new RangeError(`${path}.hubs must be strictly ascending by market id`);
    previousMarket = hub.marketId;
    if (marketOf.get(hub.provinceId) !== hub.marketId) {
      throw new RangeError(`${path}.hubs: province ${String(hub.provinceId)} is not in market ${String(hub.marketId)}`);
    }
  }
}

/** A binary min-heap of (cost, province id), ties to the lower id. */
class Frontier {
  private readonly cost: number[] = [];
  private readonly id: number[] = [];
  get size(): number {
    return this.id.length;
  }
  private less(i: number, j: number): boolean {
    const ci = this.cost[i] as number;
    const cj = this.cost[j] as number;
    return ci < cj || (ci === cj && (this.id[i] as number) < (this.id[j] as number));
  }
  private swap(i: number, j: number): void {
    const c = this.cost[i] as number;
    this.cost[i] = this.cost[j] as number;
    this.cost[j] = c;
    const d = this.id[i] as number;
    this.id[i] = this.id[j] as number;
    this.id[j] = d;
  }
  push(cost: number, id: number): void {
    this.cost.push(cost);
    this.id.push(id);
    let at = this.id.length - 1;
    while (at > 0) {
      const parent = (at - 1) >> 1;
      if (!this.less(at, parent)) break;
      this.swap(at, parent);
      at = parent;
    }
  }
  pop(): { cost: number; id: number } {
    const top = { cost: this.cost[0] as number, id: this.id[0] as number };
    const lastCost = this.cost.pop() as number;
    const lastId = this.id.pop() as number;
    if (this.id.length > 0) {
      this.cost[0] = lastCost;
      this.id[0] = lastId;
      let at = 0;
      for (;;) {
        const left = 2 * at + 1;
        const right = left + 1;
        let smallest = at;
        if (left < this.id.length && this.less(left, smallest)) smallest = left;
        if (right < this.id.length && this.less(right, smallest)) smallest = right;
        if (smallest === at) break;
        this.swap(at, smallest);
        at = smallest;
      }
    }
    return top;
  }
}

/**
 * The carriage table (see the module comment). Pure: reads only its arguments.
 * Cost: one Dijkstra run per market over its provinces, and a second over the whole graph for
 * the markets with unreached provinces; about 1,700 provinces and 5,000 links in the 1900 world.
 */
export function computeProvinceCarriage(
  geography: ProvinceGeographyDefinitions,
  provinces: readonly { readonly id: Id; readonly marketId: Id | null }[],
  rates: CarriageRates = INTERIM_CARRIAGE_RATES,
): ProvinceCarriageTable {
  for (const rate of [rates.railPerTonneKm, rates.cartPerTonneKm, rates.seaPerTonneKm]) {
    if (!Number.isFinite(rate) || rate < 0) throw new RangeError("carriage rates must be finite and non-negative");
  }
  const provinceIds = provinces.map((province) => province.id).sort((left, right) => left - right);
  const row = new Map(provinceIds.map((id, index) => [id, index]));
  const marketOf = new Map(provinces.map((province) => [province.id, province.marketId]));
  const count = provinceIds.length;
  // Adjacency by row, neighbours in ascending id (links are sorted by (a, b)).
  const neighbours: { to: number; cost: number; km: number }[][] = Array.from({ length: count }, () => []);
  for (const link of geography.links) {
    const a = row.get(link.a);
    const b = row.get(link.b);
    if (a === undefined || b === undefined) continue;
    const rate = carriageRateOf(rates, link.mode);
    neighbours[a]?.push({ to: b, cost: link.km * rate, km: link.km });
    neighbours[b]?.push({ to: a, cost: link.km * rate, km: link.km });
  }
  for (const list of neighbours) list.sort((x, y) => (provinceIds[x.to] as number) - (provinceIds[y.to] as number));

  const hubProvinceId = new Int32Array(count).fill(-1);
  const costPerTonne = new Float64Array(count).fill(Number.POSITIVE_INFINITY);
  const km = new Float64Array(count).fill(Number.POSITIVE_INFINITY);
  const route = new Uint8Array(count).fill(CARRIAGE_ROUTE_NONE);
  const hubOfMarket = new Map(geography.hubs.map((hub) => [hub.marketId, hub.provinceId]));
  for (let index = 0; index < count; index += 1) {
    const market = marketOf.get(provinceIds[index] as number) ?? null;
    const hub = market === null ? undefined : hubOfMarket.get(market);
    if (hub !== undefined) hubProvinceId[index] = hub;
  }

  const run = (hubRow: number, market: Id, ownMarketOnly: boolean): void => {
    const best = new Float64Array(count).fill(Number.POSITIVE_INFINITY);
    const length = new Float64Array(count).fill(Number.POSITIVE_INFINITY);
    const done = new Uint8Array(count);
    const frontier = new Frontier();
    best[hubRow] = 0;
    length[hubRow] = 0;
    frontier.push(0, provinceIds[hubRow] as number);
    while (frontier.size > 0) {
      const { cost, id } = frontier.pop();
      const at = row.get(id) as number;
      if (done[at] === 1 || cost > (best[at] as number)) continue;
      done[at] = 1;
      for (const edge of neighbours[at] ?? []) {
        if (ownMarketOnly && marketOf.get(provinceIds[edge.to] as number) !== market) continue;
        const next = cost + edge.cost;
        if (next < (best[edge.to] as number)) {
          best[edge.to] = next;
          length[edge.to] = (length[at] as number) + edge.km;
          frontier.push(next, provinceIds[edge.to] as number);
        }
      }
    }
    for (let index = 0; index < count; index += 1) {
      if (marketOf.get(provinceIds[index] as number) !== market) continue;
      if (route[index] !== CARRIAGE_ROUTE_NONE || !Number.isFinite(best[index] as number)) continue;
      costPerTonne[index] = best[index] as number;
      km[index] = length[index] as number;
      route[index] = ownMarketOnly ? CARRIAGE_ROUTE_OWN_MARKET : CARRIAGE_ROUTE_THROUGH_OTHERS;
    }
  };
  for (const hub of [...geography.hubs].sort((left, right) => left.marketId - right.marketId)) {
    const hubRow = row.get(hub.provinceId);
    if (hubRow === undefined) continue;
    run(hubRow, hub.marketId, true);
    let unreached = false;
    for (let index = 0; index < count; index += 1) {
      if (marketOf.get(provinceIds[index] as number) === hub.marketId && route[index] === CARRIAGE_ROUTE_NONE) unreached = true;
    }
    if (unreached) run(hubRow, hub.marketId, false);
  }
  return { provinceIds, hubProvinceId, costPerTonne, km, route };
}
