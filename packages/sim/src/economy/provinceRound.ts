/**
 * S1 §45.15 (O6 step 2), item 3: what the market round needs to know about the provinces of one
 * market on one day. Built at the start of `runMarketDay` from the opening province prices and
 * the carriage table; derived, never saved.
 *
 * - Every province of the market by index (ascending id), and the hub's index.
 * - Each province's opening price and range edge of each good (non-storable goods: the market's
 *   opening price, edge 0; Q200).
 * - Each province's carriage to the hub, in units of transport services per tonne
 *   (cost per tonne ÷ transport services' base price; Infinity when no link reaches it).
 * - Which goods are allocated in two stages (storable) and which may go through the hub
 *   (storable, tradeable, with tonnes per unit).
 */

import type { Id } from "../types.js";
import type { World } from "../world.js";
import { CARRIAGE_ROUTE_NONE, computeProvinceCarriage, type ProvinceCarriageTable } from "./carriage.js";
import { freightGoodId } from "./purchaseGoods.js";
import { linksFollowingInfrastructure, railSignature } from "./infrastructure.js";
import type { EconomyDefinitions, Market, ProvinceGeographyDefinitions } from "./types.js";

export interface ProvinceRoundContext {
  /** The market's provinces, ascending id. */
  readonly provinceIds: readonly Id[];
  readonly indexOfProvince: ReadonlyMap<Id, number>;
  /** The hub's index in `provinceIds`. */
  readonly hubIndex: number;
  readonly goodCount: number;
  /** Opening price, RUSD per unit, by province index × good id. */
  readonly price: Float64Array;
  /** Opening range edge (-1, 0, +1) by province index × good id. */
  readonly edge: Int8Array;
  /** Carriage to the hub, transport-service units per tonne, by province index (Infinity: no link). */
  readonly carriageUnitsPerTonne: Float64Array;
  /** Tonnes per unit by good id (0 for goods never carried). */
  readonly tonnesPerUnit: Float64Array;
  /** 1 for goods allocated in two stages (storable goods with a cover target). */
  readonly staged: Uint8Array;
  /** 1 for staged goods that may go through the hub (tradeable, with tonnes per unit). */
  readonly viaHub: Uint8Array;
  /** The transport-services good, or null (then carriage is not owed). */
  readonly freightGoodId: Id | null;
}

/**
 * The carriage table of the day's province markets, recomputed only when they change: the
 * provinces' markets, or (S1 §45.25, N2) which provinces have railway, since a land link is rail
 * only when both its provinces have it.
 */
const carriageMemo = new WeakMap<ProvinceGeographyDefinitions, { readonly key: string; readonly table: ProvinceCarriageTable }>();

export function carriageTableFor(world: World, geography: ProvinceGeographyDefinitions): ProvinceCarriageTable {
  const provinces = world.provinceEconomies.map((province) => ({ id: province.id, marketId: province.marketId }));
  const key = `${provinces.map((province) => `${String(province.id)}:${String(province.marketId)}`).join(",")}|${railSignature(world.infrastructure)}`;
  const cached = carriageMemo.get(geography);
  if (cached !== undefined && cached.key === key) return cached.table;
  const table = computeProvinceCarriage(linksFollowingInfrastructure(geography, world.infrastructure), provinces);
  carriageMemo.set(geography, { key, table });
  return table;
}

/**
 * The round context of one market, or null when the world has no province prices (the fixtures
 * without geography) or the market has no hub.
 */
export function buildProvinceRoundContext(
  world: World,
  definitions: EconomyDefinitions,
  market: Market,
  openingPrices: readonly number[],
  provinceIdsOfMarket: ReadonlySet<Id> | undefined,
): ProvinceRoundContext | null {
  const geography = definitions.geography;
  const state = world.provincePrices;
  if (geography === undefined || !state.enabled || provinceIdsOfMarket === undefined) return null;
  const hub = geography.hubs.find((entry) => entry.marketId === market.id);
  if (hub === undefined) return null;
  const provinceIds = [...provinceIdsOfMarket].sort((left, right) => left - right);
  const indexOfProvince = new Map(provinceIds.map((id, index) => [id, index]));
  const hubIndex = indexOfProvince.get(hub.provinceId);
  if (hubIndex === undefined) return null;
  const goodCount = definitions.goods.length;
  const columns = state.goodIds.length;
  const columnOf = new Int32Array(goodCount).fill(-1);
  state.goodIds.forEach((goodId, column) => {
    if (goodId >= 0 && goodId < goodCount) columnOf[goodId] = column;
  });
  const rowOf = new Map(state.provinceIds.map((id, row) => [id, row]));
  const price = new Float64Array(provinceIds.length * goodCount);
  const edge = new Int8Array(provinceIds.length * goodCount);
  for (let index = 0; index < provinceIds.length; index += 1) {
    const row = rowOf.get(provinceIds[index] as Id);
    for (let goodId = 0; goodId < goodCount; goodId += 1) {
      const column = columnOf[goodId] as number;
      const cell = index * goodCount + goodId;
      if (row === undefined || column < 0) {
        price[cell] = openingPrices[goodId] ?? 0;
      } else {
        price[cell] = state.priceRUSD[row * columns + column] as number;
        edge[cell] = state.edge[row * columns + column] as number;
      }
    }
  }
  const freight = freightGoodId(definitions);
  const freightBase = freight === null ? 1 : (definitions.goods[freight]?.basePrice1900RUSD ?? 1);
  const table = carriageTableFor(world, geography);
  const tableRow = new Map(table.provinceIds.map((id, row) => [id, row]));
  const carriageUnitsPerTonne = new Float64Array(provinceIds.length).fill(Number.POSITIVE_INFINITY);
  for (let index = 0; index < provinceIds.length; index += 1) {
    const row = tableRow.get(provinceIds[index] as Id);
    if (row === undefined || table.route[row] === CARRIAGE_ROUTE_NONE) continue;
    carriageUnitsPerTonne[index] = (table.costPerTonne[row] as number) / freightBase;
  }
  carriageUnitsPerTonne[hubIndex] = 0;
  const tonnesPerUnit = new Float64Array(goodCount);
  const staged = new Uint8Array(goodCount);
  const viaHub = new Uint8Array(goodCount);
  for (const good of definitions.goods) {
    // A storable good with a cover target is priced and allocated by province; gold and silver
    // (no cover target: their mints hold them at a world parity) keep one pool and one price.
    if (good.storable === false || good.stockCoverTargetDays === undefined) continue;
    staged[good.id] = 1;
    if (good.tradeable !== false && good.tonnesPerUnit !== undefined) {
      viaHub[good.id] = 1;
      tonnesPerUnit[good.id] = good.tonnesPerUnit;
    }
  }
  return { provinceIds, indexOfProvince, hubIndex, goodCount, price, edge, carriageUnitsPerTonne, tonnesPerUnit, staged, viaHub, freightGoodId: freight };
}

/**
 * Transport-service units a piece of `quantity` owes between a seller's and a buyer's province:
 * nothing inside one province; otherwise both legs to and from the hub. Nothing in a catalogue
 * without transport services (no good to owe).
 */
export function carriageOwedUnits(context: ProvinceRoundContext, sellerIndex: number, buyerIndex: number, goodId: number, quantity: number): number {
  if (sellerIndex === buyerIndex || context.freightGoodId === null) return 0;
  const legs = (context.carriageUnitsPerTonne[sellerIndex] as number) + (context.carriageUnitsPerTonne[buyerIndex] as number);
  if (!Number.isFinite(legs)) return 0;
  return legs * (context.tonnesPerUnit[goodId] as number) * quantity;
}

/**
 * S1 §45.15 (item 5): which lots trade may ship, and the carriage they owe to the hub. A market
 * exports from its hub and from provinces at the lower edge of their range for the good (they owe
 * their leg to the hub, in transport-service units per unit). Null without province prices:
 * every domestic lot may ship, owing nothing.
 */
export interface HubAccess {
  readonly mayShip: (provinceId: Id, goodId: Id) => boolean;
  readonly legUnitsPerUnit: (provinceId: Id, goodId: Id) => number;
}

export function hubAccess(world: World, definitions: EconomyDefinitions): HubAccess | null {
  const geography = definitions.geography;
  const state = world.provincePrices;
  if (geography === undefined || !state.enabled) return null;
  const goodCount = definitions.goods.length;
  const freight = freightGoodId(definitions);
  const freightBase = freight === null ? 1 : (definitions.goods[freight]?.basePrice1900RUSD ?? 1);
  const table = carriageTableFor(world, geography);
  const tableRow = new Map(table.provinceIds.map((id, row) => [id, row]));
  const hubOf = new Map(geography.hubs.map((hub) => [hub.marketId, hub.provinceId]));
  const marketOf = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const columns = state.goodIds.length;
  const columnOf = new Int32Array(goodCount).fill(-1);
  state.goodIds.forEach((goodId, column) => {
    if (goodId >= 0 && goodId < goodCount) columnOf[goodId] = column;
  });
  const rowOf = new Map(state.provinceIds.map((id, row) => [id, row]));
  const isHub = (provinceId: Id): boolean => {
    const marketId = marketOf.get(provinceId) ?? null;
    return marketId !== null && hubOf.get(marketId) === provinceId;
  };
  const viaHub = (goodId: Id): boolean => {
    const good = definitions.goods[goodId];
    return good !== undefined && good.storable !== false && good.stockCoverTargetDays !== undefined && good.tradeable !== false && good.tonnesPerUnit !== undefined;
  };
  const reachableLeg = (provinceId: Id): number => {
    const row = tableRow.get(provinceId);
    return row === undefined || table.route[row] === CARRIAGE_ROUTE_NONE ? Number.POSITIVE_INFINITY : (table.costPerTonne[row] as number) / freightBase;
  };
  return {
    mayShip: (provinceId, goodId) => {
      if (!viaHub(goodId) || isHub(provinceId)) return true;
      const row = rowOf.get(provinceId);
      const column = goodId >= 0 && goodId < goodCount ? (columnOf[goodId] as number) : -1;
      if (row === undefined || column < 0) return false;
      return state.edge[row * columns + column] === -1 && Number.isFinite(reachableLeg(provinceId));
    },
    legUnitsPerUnit: (provinceId, goodId) => {
      if (freight === null || !viaHub(goodId) || isHub(provinceId)) return 0;
      const leg = reachableLeg(provinceId);
      return Number.isFinite(leg) ? leg * (definitions.goods[goodId]?.tonnesPerUnit ?? 0) : 0;
    },
  };
}
