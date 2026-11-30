/**
 * S1 §45.15 (O6 step 2): the province price state. Each province that has a market holds a
 * price for each storable good, its smoothed offtake, and the edge of its range
 * ([hub − carriage, hub + carriage]) the last update clamped it to. The hub province's row is the
 * market's price (`market.priceRUSD`). Non-storable goods keep one price per market (Q200).
 *
 * Plain data (typed arrays), saved from schema 40; enabled only in worlds whose definitions carry
 * the province geography (the 1900 world).
 */

import type { Id } from "../types.js";
import type { World } from "../world.js";
import { OFFTAKE_SMOOTHING_DAYS } from "./constants.js";
import type { EconomyDefinitions, Market, ProvincePriceState } from "./types.js";
import type { ProvinceEconomy } from "../population/types.js";

/** A disabled, empty state (fixtures and worlds without province geography). */
export function emptyProvincePriceState(): ProvincePriceState {
  return {
    enabled: false,
    provinceIds: [],
    goodIds: [],
    priceRUSD: new Float64Array(0),
    offtakeSmoothed: new Float64Array(0),
    offtakeObserved: false,
    edge: new Int8Array(0),
  };
}

/** The storable goods, ascending id: the state's columns. */
export function provincePriceGoodIds(definitions: EconomyDefinitions): Id[] {
  return definitions.goods
    .filter((good) => good.storable !== false)
    .map((good) => good.id)
    .sort((left, right) => left - right);
}

/**
 * The opening state: every province with a market opens at its market's price (O6 step 4 brings
 * opening prices by province), inside its range, with no offtake observed. Disabled when the
 * definitions carry no province geography.
 */
export function createProvincePriceState(
  provinces: readonly ProvinceEconomy[],
  markets: readonly Market[],
  definitions: EconomyDefinitions,
): ProvincePriceState {
  if (definitions.geography === undefined) return emptyProvincePriceState();
  const provinceIds = provinces
    .filter((province) => province.marketId !== null)
    .map((province) => province.id)
    .sort((left, right) => left - right);
  const goodIds = provincePriceGoodIds(definitions);
  const state: ProvincePriceState = {
    enabled: true,
    provinceIds,
    goodIds,
    priceRUSD: new Float64Array(provinceIds.length * goodIds.length),
    offtakeSmoothed: new Float64Array(provinceIds.length * goodIds.length),
    offtakeObserved: false,
    edge: new Int8Array(provinceIds.length * goodIds.length),
  };
  syncProvincePricesToMarkets(state, provinces, markets);
  return state;
}

/** A deep copy (the typed arrays are copied). */
export function cloneProvincePriceState(state: ProvincePriceState): ProvincePriceState {
  return {
    enabled: state.enabled,
    provinceIds: [...state.provinceIds],
    goodIds: [...state.goodIds],
    priceRUSD: state.priceRUSD.slice(),
    offtakeSmoothed: state.offtakeSmoothed.slice(),
    offtakeObserved: state.offtakeObserved,
    edge: state.edge.slice(),
  };
}

/**
 * Interim (S1 §45.18, until item 6's price rule): every row takes its market's price and lies
 * inside its range. Rows whose province has lost its market keep their prices.
 */
export function syncProvincePricesToMarkets(
  state: ProvincePriceState,
  provinces: readonly ProvinceEconomy[],
  markets: readonly Market[],
): void {
  if (!state.enabled) return;
  const marketOf = new Map(provinces.map((province) => [province.id, province.marketId]));
  const marketById = new Map(markets.map((market) => [market.id, market]));
  const columns = state.goodIds.length;
  for (let row = 0; row < state.provinceIds.length; row += 1) {
    const marketId = marketOf.get(state.provinceIds[row] as Id) ?? null;
    const market = marketId === null ? undefined : marketById.get(marketId);
    if (market === undefined) continue;
    for (let column = 0; column < columns; column += 1) {
      const price = market.priceRUSD[state.goodIds[column] as Id];
      if (price !== undefined) state.priceRUSD[row * columns + column] = price;
      state.edge[row * columns + column] = 0;
    }
  }
}

/**
 * S1 §45.15 (item 4): the opening price a buyer in a province pays for a good: its province's row
 * for a storable good, else (non-storable goods, provinces without a row, worlds without province
 * prices) the market's price.
 */
export function provincePriceReader(
  state: ProvincePriceState,
  goodCount: number,
): (provinceId: Id, goodId: Id, marketPrices: readonly number[]) => number {
  if (!state.enabled) return (_provinceId, goodId, marketPrices) => marketPrices[goodId] ?? 0;
  const columns = state.goodIds.length;
  const columnOf = new Int32Array(goodCount).fill(-1);
  state.goodIds.forEach((goodId, column) => {
    if (goodId >= 0 && goodId < goodCount) columnOf[goodId] = column;
  });
  const rowOf = new Map(state.provinceIds.map((id, row) => [id, row]));
  return (provinceId, goodId, marketPrices) => {
    const column = goodId >= 0 && goodId < goodCount ? (columnOf[goodId] as number) : -1;
    const row = column < 0 ? undefined : rowOf.get(provinceId);
    return row === undefined ? (marketPrices[goodId] ?? 0) : (state.priceRUSD[row * columns + column] as number);
  };
}

/** Validate the state's structure and values. Throws on the first error. */
export function assertValidProvincePriceState(
  state: ProvincePriceState,
  provinces: readonly ProvinceEconomy[],
  path = "world.provincePrices",
): void {
  if (state === null || typeof state !== "object") throw new TypeError(`${path} must be an object`);
  if (typeof state.enabled !== "boolean") throw new TypeError(`${path}.enabled must be a boolean`);
  if (typeof state.offtakeObserved !== "boolean") throw new TypeError(`${path}.offtakeObserved must be a boolean`);
  if (!Array.isArray(state.provinceIds) || !Array.isArray(state.goodIds)) {
    throw new TypeError(`${path}.provinceIds and goodIds must be arrays`);
  }
  if (!(state.priceRUSD instanceof Float64Array) || !(state.offtakeSmoothed instanceof Float64Array) || !(state.edge instanceof Int8Array)) {
    throw new TypeError(`${path}: priceRUSD and offtakeSmoothed must be Float64Array, edge Int8Array`);
  }
  if (!state.enabled) {
    if (state.provinceIds.length > 0 || state.goodIds.length > 0 || state.priceRUSD.length > 0 || state.offtakeSmoothed.length > 0 || state.edge.length > 0) {
      throw new RangeError(`${path} is disabled and must be empty`);
    }
    return;
  }
  const hasMarket = new Map(provinces.map((province) => [province.id, province.marketId !== null]));
  let previous = -1;
  for (const id of state.provinceIds) {
    if (!Number.isInteger(id) || id <= previous) throw new RangeError(`${path}.provinceIds must be strictly ascending integers`);
    if (!hasMarket.has(id)) throw new RangeError(`${path}.provinceIds names unknown province ${String(id)}`);
    previous = id;
  }
  previous = -1;
  for (const id of state.goodIds) {
    if (!Number.isInteger(id) || id <= previous) throw new RangeError(`${path}.goodIds must be strictly ascending integers`);
    previous = id;
  }
  const cells = state.provinceIds.length * state.goodIds.length;
  if (state.priceRUSD.length !== cells || state.offtakeSmoothed.length !== cells || state.edge.length !== cells) {
    throw new RangeError(`${path}: priceRUSD, offtakeSmoothed and edge must have ${String(cells)} cells`);
  }
  for (let cell = 0; cell < cells; cell += 1) {
    const price = state.priceRUSD[cell] as number;
    if (!Number.isFinite(price) || !(price > 0)) throw new RangeError(`${path}.priceRUSD[${String(cell)}] must be finite and positive`);
    const offtake = state.offtakeSmoothed[cell] as number;
    if (!Number.isFinite(offtake) || offtake < 0) throw new RangeError(`${path}.offtakeSmoothed[${String(cell)}] must be finite and non-negative`);
    const edge = state.edge[cell] as number;
    if (edge !== -1 && edge !== 0 && edge !== 1) throw new RangeError(`${path}.edge[${String(cell)}] must be -1, 0 or 1`);
  }
}

/**
 * S1 §45.15 (item 6): at the day's end, each province's offtake of each storable good today,
 * smoothed into `offtakeSmoothed` over OFFTAKE_SMOOTHING_DAYS (the first observation is copied):
 * - the round's household purchases and input uses, by the seller's province (market results);
 * - exports, by the shipper's province;
 * - construction materials and armaments procured, at the market's hub (they take from the
 *   market's stock, not from a province's).
 */
export function updateProvinceOfftake(
  world: World,
  definitions: EconomyDefinitions,
  results: readonly { readonly columns?: { readonly provinceOfftake: { readonly provinceIds: readonly Id[]; readonly byGood: Float64Array } } }[],
  shipments: readonly { readonly sellerBuildingId: Id; readonly goodId: Id; readonly quantity: number }[],
  hubTakings: readonly { readonly marketId: Id; readonly goodId: Id; readonly quantity: number }[],
): void {
  const state = world.provincePrices;
  if (!state.enabled) return;
  const goodCount = definitions.goods.length;
  const columns = state.goodIds.length;
  const columnOf = new Int32Array(goodCount).fill(-1);
  state.goodIds.forEach((goodId, column) => {
    if (goodId >= 0 && goodId < goodCount) columnOf[goodId] = column;
  });
  const rowOf = new Map(state.provinceIds.map((id, row) => [id, row]));
  const observed = new Float64Array(state.provinceIds.length * columns);
  const add = (provinceId: Id | undefined, goodId: Id, quantity: number): void => {
    if (provinceId === undefined || !(quantity > 0) || goodId < 0 || goodId >= goodCount) return;
    const row = rowOf.get(provinceId);
    const column = columnOf[goodId] as number;
    if (row === undefined || column < 0) return;
    observed[row * columns + column] = (observed[row * columns + column] as number) + quantity;
  };
  for (const result of results) {
    const offtake = result.columns?.provinceOfftake;
    if (offtake === undefined) continue;
    offtake.provinceIds.forEach((provinceId, index) => {
      for (let goodId = 0; goodId < goodCount; goodId += 1) add(provinceId, goodId, offtake.byGood[index * goodCount + goodId] ?? 0);
    });
  }
  const provinceOfBuilding = new Map(world.buildings.map((building) => [building.id, building.provinceId]));
  for (const shipment of shipments) add(provinceOfBuilding.get(shipment.sellerBuildingId), shipment.goodId, shipment.quantity);
  const hubOf = new Map((definitions.geography?.hubs ?? []).map((hub) => [hub.marketId, hub.provinceId]));
  for (const taking of hubTakings) add(hubOf.get(taking.marketId), taking.goodId, taking.quantity);
  const weight = 1 - Math.exp(-1 / OFFTAKE_SMOOTHING_DAYS);
  for (let cell = 0; cell < observed.length; cell += 1) {
    const x = observed[cell] as number;
    if (!Number.isFinite(x) || x < 0) throw new RangeError(`province offtake cell ${String(cell)} is invalid`);
    const previous = state.offtakeSmoothed[cell] as number;
    state.offtakeSmoothed[cell] = state.offtakeObserved ? previous + (x - previous) * weight : x;
  }
  state.offtakeObserved = true;
}
