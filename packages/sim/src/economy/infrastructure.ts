/**
 * S1 §45.25 (N2): the transport infrastructure state of each province, and the links that follow
 * it.
 *
 * - State (schema 41): each province's railway route length (km) and road level. Rows are every
 *   province of the world, ascending id. Created from the geography's opening railway data
 *   (N1); changed only by construction (N5). Disabled and empty when the geography carries no
 *   railway data (the fixtures).
 * - Links (S9's rule, Q225 (b)): a land link is rail when both its provinces have railway at
 *   least half the link's length (enough track in each to run from the border to its centre),
 *   else road (level 1: the cart rate); a sea link stays sea. Recomputed only when the state
 *   changes (the carriage table's memo keys on the railway lengths).
 * - Capacity (derived, read from N3): railway route-km × the 1900 US traffic density × the
 *   headroom, tonne-kilometres a day.
 */

import type { Id } from "../types.js";
import { RAIL_CAPACITY_HEADROOM, RAIL_TRAFFIC_DENSITY_1900_TKM_PER_ROUTE_KM_PER_DAY } from "./constants.js";
import type { EconomyDefinitions, ProvinceGeographyDefinitions, ProvinceInfrastructureState, ProvinceLinkDef } from "./types.js";

/** A disabled, empty state. */
export function emptyInfrastructureState(): ProvinceInfrastructureState {
  return { enabled: false, provinceIds: [], railRouteKm: new Float64Array(0), roadLevel: new Uint8Array(0) };
}

/**
 * The opening state: one row per province, ascending id; each takes its railway route length
 * from the geography (absent: none) and road level 1. Disabled without railway data.
 */
export function createInfrastructureState(
  provinces: readonly { readonly id: Id }[],
  definitions: EconomyDefinitions,
): ProvinceInfrastructureState {
  const rail = definitions.geography?.railRouteKm;
  if (rail === undefined) return emptyInfrastructureState();
  const provinceIds = provinces.map((province) => province.id).sort((left, right) => left - right);
  const row = new Map(provinceIds.map((id, index) => [id, index]));
  const railRouteKm = new Float64Array(provinceIds.length);
  for (const entry of rail) {
    const index = row.get(entry.provinceId);
    if (index === undefined) throw new RangeError(`railway data names province ${String(entry.provinceId)}, which the world does not have`);
    railRouteKm[index] = entry.km;
  }
  return { enabled: true, provinceIds, railRouteKm, roadLevel: new Uint8Array(provinceIds.length).fill(1) };
}

/** A deep copy (the typed arrays are copied). */
export function cloneInfrastructureState(state: ProvinceInfrastructureState): ProvinceInfrastructureState {
  return { enabled: state.enabled, provinceIds: [...state.provinceIds], railRouteKm: state.railRouteKm.slice(), roadLevel: state.roadLevel.slice() };
}

/** Validate the state's structure and values. Throws on the first error. */
export function assertValidInfrastructureState(
  state: ProvinceInfrastructureState,
  provinces: readonly { readonly id: Id }[],
  path = "world.infrastructure",
): void {
  if (state === null || typeof state !== "object") throw new TypeError(`${path} must be an object`);
  if (typeof state.enabled !== "boolean") throw new TypeError(`${path}.enabled must be a boolean`);
  if (!Array.isArray(state.provinceIds)) throw new TypeError(`${path}.provinceIds must be an array`);
  if (!(state.railRouteKm instanceof Float64Array) || !(state.roadLevel instanceof Uint8Array)) {
    throw new TypeError(`${path}: railRouteKm must be Float64Array, roadLevel Uint8Array`);
  }
  if (!state.enabled) {
    if (state.provinceIds.length > 0 || state.railRouteKm.length > 0 || state.roadLevel.length > 0) throw new RangeError(`${path} is disabled and must be empty`);
    return;
  }
  const known = new Set(provinces.map((province) => province.id));
  let previous = -1;
  for (const id of state.provinceIds) {
    if (!Number.isInteger(id) || id <= previous) throw new RangeError(`${path}.provinceIds must be strictly ascending integers`);
    if (!known.has(id)) throw new RangeError(`${path}.provinceIds names unknown province ${String(id)}`);
    previous = id;
  }
  if (state.provinceIds.length !== known.size) throw new RangeError(`${path} must have a row for every province`);
  if (state.railRouteKm.length !== state.provinceIds.length || state.roadLevel.length !== state.provinceIds.length) {
    throw new RangeError(`${path}: railRouteKm and roadLevel must have one cell per province`);
  }
  for (let index = 0; index < state.provinceIds.length; index += 1) {
    const km = state.railRouteKm[index] as number;
    if (!Number.isFinite(km) || km < 0) throw new RangeError(`${path}.railRouteKm[${String(index)}] must be finite and non-negative`);
    if (!((state.roadLevel[index] as number) >= 1)) throw new RangeError(`${path}.roadLevel[${String(index)}] must be at least 1`);
  }
}

/** Validate the geography's opening railway data (ascending ids, known provinces, km ≥ 0). */
export function assertValidRailData(
  rail: ProvinceGeographyDefinitions["railRouteKm"],
  provinces: readonly { readonly id: Id }[],
  path = "geography.railRouteKm",
): void {
  if (rail === undefined) return;
  const known = new Set(provinces.map((province) => province.id));
  let previous = -1;
  rail.forEach((entry, index) => {
    const at = `${path}[${String(index)}]`;
    if (!Number.isInteger(entry.provinceId) || entry.provinceId <= previous) throw new RangeError(`${path} must be strictly ascending by province id`);
    if (!known.has(entry.provinceId)) throw new RangeError(`${at} names unknown province ${String(entry.provinceId)}`);
    if (!Number.isFinite(entry.km) || entry.km < 0) throw new RangeError(`${at}.km must be finite and non-negative`);
    previous = entry.provinceId;
  });
}

/** Railway capacity, tonne-kilometres a day, of `routeKm` km of line (N3 reads it). */
export function railCapacityTkmPerDay(routeKm: number): number {
  if (!Number.isFinite(routeKm) || routeKm < 0) throw new RangeError("railway route length must be finite and non-negative");
  return routeKm * RAIL_TRAFFIC_DENSITY_1900_TKM_PER_ROUTE_KM_PER_DAY * RAIL_CAPACITY_HEADROOM;
}

/** Every province's railway length, as an exact string key for the carriage memo ("" when disabled). */
export function railSignature(state: ProvinceInfrastructureState): string {
  return state.enabled ? state.railRouteKm.join(",") : "";
}

/**
 * The geography with each land link's mode following the state: rail when both provinces have
 * railway at least half the link's length (Q225 (b)), else cart (road level 1). Sea links and
 * everything else unchanged. The geography itself when the state is disabled.
 */
export function linksFollowingInfrastructure(
  geography: ProvinceGeographyDefinitions,
  state: ProvinceInfrastructureState,
): ProvinceGeographyDefinitions {
  if (!state.enabled) return geography;
  const row = new Map(state.provinceIds.map((id, index) => [id, index]));
  const railOf = (id: Id): number => {
    const index = row.get(id);
    return index === undefined ? 0 : (state.railRouteKm[index] as number);
  };
  const links: ProvinceLinkDef[] = geography.links.map((link) =>
    link.kind === "sea" ? link : { ...link, mode: railOf(link.a) > 0 && railOf(link.a) >= link.km / 2 && railOf(link.b) > 0 && railOf(link.b) >= link.km / 2 ? "rail" : "cart" },
  );
  return { ...geography, links };
}
