/**
 * S1 F2 (Statecraft S1 plan §11; designer's answers Q25, Q37 to Q43): producers respond to
 * prices. Each day, before any market clears, every production building's throughput is
 * limited to a utilisation u in [0, 1] of its staffed capacity:
 *
 *   V = θ Σ_o q_o p_o                                 output value per TU, RUSD/TU
 *   I = Σ_i a_i p_i + Σ_j a_j p_j                      recipe and optional inputs per TU, RUSD/TU
 *   R = V ÷ I                                          dimensionless; ∞ when I = 0
 *   u_margin = clamp((R − 1) ÷ ρ, 0, 1)                ρ = SUPPLY_MARGIN_RAMP
 *   u_cover  = Σ_o w_o clamp((M − C_o ÷ T_o) ÷ (M − 1), 0, 1)   M = STOCK_COVER_STOP_MULTIPLE
 *   u        = min(u_margin, u_cover), and for an own-consumption farm max(k, that)
 *
 * with p the market's posted prices as the day began (CONTRACTS §1.5), θ the M9 technology
 * factor of the owner country and sector, q, a the recipe per throughput unit (optional
 * inputs at full fill, which the recipe's output assumes), w_o the outputs' value shares,
 * C_o = S_o ÷ ŝ_o the days of offtake the market holds of the output (S the stock as the
 * market day begins, ŝ `Market.offtakeSmoothed`), T_o the good's `stockCoverTargetDays` and
 * k the kept share of the own-consumption plan (Q42). An output without a cover target, or a
 * market without an offtake history yet, contributes 1. Wages are not counted (Q37 B): the
 * assigned workers are paid whatever is produced, and the monthly staffing ceiling keeps or
 * releases them by the profitability rule (S1 F7f, Q90 (a); F2's utilisation cap, Q38, removed).
 *
 * Effect: recipe and optional inputs are asked for at a × K × u and production runs at most
 * K × u. Maintenance (owed per level) and freight owed are not variable costs and stay.
 * Cadence: daily, once, in the production-demand pass; the per-TU values are taken once per
 * (definition, market, country). `u` is in [0, 1] by construction: the bound of a model
 * domain, not a clamp of an accounting quantity.
 */

import type { Id } from "../types.js";
import type { OwnConsumptionPlan } from "./agriculture.js";
import { OFFTAKE_SMOOTHING_DAYS, STOCK_COVER_STOP_MULTIPLE, SUPPLY_MARGIN_RAMP } from "./constants.js";
import type { ProductionLookups } from "./production.js";
import { technologyProductivityFactor } from "./technology.js";
import type { World } from "../world.js";
import type { EconomyDefinitions } from "./types.js";

/** Why a building ran below its capacity (`SupplyResponse.cause`). */
export const SUPPLY_CAUSES = ["full", "margin", "cover", "exempt"] as const;
export type SupplyCause = (typeof SUPPLY_CAUSES)[number];
const CAUSE_FULL = 0;
const CAUSE_MARGIN = 1;
const CAUSE_COVER = 2;
const CAUSE_EXEMPT = 3;

/** The day's decided utilisation of every production building (not saved). */
export interface SupplyResponse {
  /** u by building id (dense; 1 where no rule applied: idle, non-production or absent). */
  readonly utilisation: Float64Array;
  /** Index in SUPPLY_CAUSES of the binding cause, by building id. */
  readonly cause: Uint8Array;
  /** Buildings with u < 1. */
  readonly buildingsBelowCapacity: number;
  /**
   * Output not produced because of each cause, physical units a day by good id:
   * q × K × (1 − u) × θ before input, deposit and river limits (the capacity withheld).
   * The exempt column is what the rule would have withheld from own-consumption farms
   * but their households kept producing.
   */
  readonly withheldByMargin: Float64Array;
  readonly withheldByCover: Float64Array;
  readonly heldByExemption: Float64Array;
}

/** An empty response (every building at 1), for callers without the rule. */
export function fullSupplyResponse(): SupplyResponse {
  return {
    utilisation: new Float64Array(0),
    cause: new Uint8Array(0),
    buildingsBelowCapacity: 0,
    withheldByMargin: new Float64Array(0),
    withheldByCover: new Float64Array(0),
    heldByExemption: new Float64Array(0),
  };
}

/** u of one building (1 when the response does not cover it). */
export function utilisationOf(response: SupplyResponse, buildingId: Id): number {
  return buildingId >= 0 && buildingId < response.utilisation.length ? (response.utilisation[buildingId] ?? 1) : 1;
}

/** u_margin of a recipe at given per-TU output value and input cost (RUSD/TU). */
export function marginUtilisation(outputValuePerTU: number, inputCostPerTU: number): number {
  if (!(inputCostPerTU > 0)) return 1;
  const ratio = outputValuePerTU / inputCostPerTU;
  const u = (ratio - 1) / SUPPLY_MARGIN_RAMP;
  return u <= 0 ? 0 : u >= 1 ? 1 : u;
}

/**
 * Cover term of one output: 1 at or below the target, 0 at STOCK_COVER_STOP_MULTIPLE × the
 * target, linear between. `stock` and `offtake` in units and units a day; `target` in days.
 */
export function coverUtilisation(stock: number, offtake: number, target: number): number {
  if (!(stock > 0)) return 1;
  if (!(offtake > 0)) return 0;
  const coverOverTarget = stock / offtake / target;
  const u = (STOCK_COVER_STOP_MULTIPLE - coverOverTarget) / (STOCK_COVER_STOP_MULTIPLE - 1);
  return u <= 0 ? 0 : u >= 1 ? 1 : u;
}

/**
 * Decide the day's utilisation of every operational production building. Reads posted
 * prices, stocks and smoothed offtake as they stand (before any market clears), the day's
 * capacities and the own-consumption plan; writes nothing.
 */
export function computeSupplyResponse(
  world: World,
  definitions: EconomyDefinitions,
  lookups: ProductionLookups,
  ownConsumption: OwnConsumptionPlan,
): SupplyResponse {
  const goods = definitions.goods;
  const goodCount = goods.length;
  const target = new Float64Array(goodCount);
  let anyTarget = false;
  for (const good of goods) {
    if (good.stockCoverTargetDays !== undefined) {
      target[good.id] = good.stockCoverTargetDays;
      anyTarget = true;
    }
  }
  let maxBuildingId = -1;
  for (const building of world.buildings) if (building.id > maxBuildingId) maxBuildingId = building.id;
  const utilisation = new Float64Array(maxBuildingId + 1).fill(1);
  const cause = new Uint8Array(maxBuildingId + 1);
  const withheldByMargin = new Float64Array(goodCount);
  const withheldByCover = new Float64Array(goodCount);
  const heldByExemption = new Float64Array(goodCount);
  let buildingsBelowCapacity = 0;
  const definitionById = lookups.definitionById ?? new Map(definitions.buildings.map((entry) => [entry.id, entry]));
  const stock = new Float64Array(goodCount);

  for (const market of world.markets) {
    const buildingIds = lookups.buildingIdsByMarket.get(market.id);
    if (buildingIds === undefined || buildingIds.length === 0) continue;
    const prices = market.priceRUSD;
    // The market's stock by good as its day begins (after spoilage and arrivals).
    const offtake = market.offtakeSmoothed;
    const coverApplies = anyTarget && offtake.length === goodCount;
    if (coverApplies) {
      stock.fill(0);
      const lots = market.stockLots;
      for (let index = 0; index < lots.count; index += 1) {
        const goodId = lots.good[index] ?? 0;
        stock[goodId] = (stock[goodId] ?? 0) + (lots.quantity[index] ?? 0);
      }
    }
    // (definition, country) → [u_rule, u_margin, u_cover, θ]; prices and stocks are the market's.
    const ruleCache = new Map<number, Float64Array>();
    for (const buildingId of buildingIds) {
      const building = lookups.buildingById.get(buildingId);
      if (building === undefined || !building.operational) continue;
      const definition = definitionById.get(building.definitionId);
      if (definition === undefined || definition.outputs.length === 0) continue;
      const capacity = lookups.capacityOf(buildingId);
      if (!capacity.isProductionBuilding || !(capacity.capacityTU > 0)) continue;
      const ownerId = lookups.provinceOwners.get(building.provinceId);
      const owner = ownerId === undefined ? undefined : lookups.countryById.get(ownerId);
      const key = definition.id * 65_536 + (ownerId === undefined ? 0 : ownerId + 1);
      let rule = ruleCache.get(key);
      if (rule === undefined) {
        // θ depends on (country, sector) only, so it is cached with the rule.
        const technology =
          owner === undefined
            ? 1
            : lookups.technologyFactor !== undefined
              ? lookups.technologyFactor(owner, definition.sector)
              : technologyProductivityFactor(owner, definitions, definition.sector);
        let value = 0;
        for (const output of definition.outputs) value += output.quantityPerThroughputUnit * (prices[output.goodId] ?? 0);
        let cost = 0;
        for (const input of definition.inputs) cost += input.quantityPerThroughputUnit * (prices[input.goodId] ?? 0);
        for (const input of definition.optionalInputs ?? []) cost += input.quantityPerThroughputUnit * (prices[input.goodId] ?? 0);
        const uMargin = marginUtilisation(value * technology, cost);
        let uCover = 1;
        if (coverApplies && value > 0) {
          uCover = 0;
          for (const output of definition.outputs) {
            const goodId = output.goodId;
            const weight = (output.quantityPerThroughputUnit * (prices[goodId] ?? 0)) / value;
            const days = target[goodId] ?? 0;
            uCover += weight * (days > 0 ? coverUtilisation(stock[goodId] ?? 0, offtake[goodId] ?? 0, days) : 1);
          }
          if (uCover > 1) uCover = 1;
        }
        const uRule = uMargin < uCover ? uMargin : uCover;
        if (!Number.isFinite(uRule) || uRule < 0 || uRule > 1) {
          throw new RangeError(`building definition ${String(definition.id)} has an invalid utilisation in market ${String(market.id)}`);
        }
        rule = Float64Array.of(uRule, uMargin, uCover, technology);
        ruleCache.set(key, rule);
      }
      const uRule = rule[0] ?? 1;
      const technology = rule[3] ?? 1;
      if (!(uRule < 1)) continue;
      const kept = ownConsumption.keptShare.get(buildingId) ?? 0;
      const u = kept > uRule ? kept : uRule;
      const ruleCause = (rule[1] ?? 1) <= (rule[2] ?? 1) ? CAUSE_MARGIN : CAUSE_COVER;
      utilisation[buildingId] = u;
      cause[buildingId] = u >= 1 ? CAUSE_FULL : kept > uRule ? CAUSE_EXEMPT : ruleCause;
      if (u < 1) buildingsBelowCapacity += 1;
      // The capacity withheld by the rule's cause, and what the household's kept share held.
      const withheldShare = 1 - u;
      const exemptShare = u - uRule;
      const byCause = ruleCause === CAUSE_MARGIN ? withheldByMargin : withheldByCover;
      for (const output of definition.outputs) {
        const full = output.quantityPerThroughputUnit * capacity.capacityTU * technology;
        if (withheldShare > 0) byCause[output.goodId] = (byCause[output.goodId] ?? 0) + full * withheldShare;
        if (exemptShare > 0) heldByExemption[output.goodId] = (heldByExemption[output.goodId] ?? 0) + full * exemptShare;
      }
    }
  }
  return { utilisation, cause, buildingsBelowCapacity, withheldByMargin, withheldByCover, heldByExemption };
}

// ---------------------------------------------------------------------------
// Offtake (plan §11.3) and the labour month's utilisation (plan §11.4, Q38)
// ---------------------------------------------------------------------------

/**
 * One step of the offtake smoothing over Δ days (CONTRACTS §1.4): s + (x − s)(1 − exp(−Δ ÷ τ)),
 * x the period's offtake per day, τ = OFFTAKE_SMOOTHING_DAYS. Exact for any Δ, so a weekly
 * round is the same formula with Δ = 7.
 */
export function smoothOfftake(previous: number, observed: number, days = 1): number {
  return previous + (observed - previous) * (1 - Math.exp(-days / OFFTAKE_SMOOTHING_DAYS));
}

/** S1 F2: goods that left a market's lots outside its clearing (exports, construction, procurement). */
export interface OfftakeTaking {
  readonly marketId: Id;
  readonly goodId: Id;
  readonly quantity: number;
}

/**
 * At the day's end, after construction: each market's offtake of each good today, the
 * quantities that left its stock to be used, x = input use + household purchases in the
 * clearing + exports dispatched + construction materials + armaments procured (units), smoothed
 * into `Market.offtakeSmoothed`. Stock that moves without being used is not offtake: spoilage,
 * overflow, the lots a ceded province carries to another market, mint sales and purchases of
 * the monetary metals (which have no cover target). The first day's offtake is copied.
 */
export function updateOfftake(
  world: World,
  definitions: EconomyDefinitions,
  markets: readonly { readonly marketId: Id; readonly inventory: readonly { readonly goodId: number; readonly usedAsInput: number; readonly householdConsumption: number }[] }[],
  takings: Iterable<OfftakeTaking>,
): void {
  const goodCount = definitions.goods.length;
  const marketIndex = new Map<Id, number>();
  world.markets.forEach((market, index) => marketIndex.set(market.id, index));
  const observed = new Float64Array(world.markets.length * goodCount);
  for (const result of markets) {
    const row = marketIndex.get(result.marketId);
    if (row === undefined) continue;
    for (const flow of result.inventory) {
      observed[row * goodCount + flow.goodId] = flow.usedAsInput + flow.householdConsumption;
    }
  }
  for (const taking of takings) {
    const row = marketIndex.get(taking.marketId);
    if (row === undefined || !(taking.quantity > 0)) continue;
    observed[row * goodCount + taking.goodId] = (observed[row * goodCount + taking.goodId] ?? 0) + taking.quantity;
  }
  world.markets.forEach((market, row) => {
    const first = market.offtakeSmoothed.length !== goodCount;
    const next = first ? new Array<number>(goodCount).fill(0) : market.offtakeSmoothed;
    for (let goodId = 0; goodId < goodCount; goodId += 1) {
      const x = observed[row * goodCount + goodId] ?? 0;
      if (!Number.isFinite(x) || x < 0) throw new RangeError(`market ${String(market.id)} good ${String(goodId)} has an invalid offtake`);
      next[goodId] = first ? x : smoothOfftake(next[goodId] ?? 0, x);
    }
    market.offtakeSmoothed = next;
  });
}
