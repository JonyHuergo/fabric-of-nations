/**
 * S1 F6b (plan §32.4, Q128 to Q131): casual trade and carrying in towns.
 *
 * Who. A block of the lower stratum's wage professions (lower stratum, not self-employed:
 * laborers, attendants) supplies its idle town workers: (eligible workers − workers assigned
 * to a building, an institution or a household) × the block's urban share. They are measured
 * each day; nothing is stored.
 *
 * What. They sell the two services of a town household's retail margin, commerce and
 * transport services, at `CASUAL_PRODUCTIVITY_SHARE` of the formal makers' output per worker
 * (a tenth; PROVISIONAL). A market's casual workers divide between the two in proportion to
 * what a day's work sells for at the day's opening prices, p × q.
 *
 * Where. The market sells the casual output only into the households' funded demand that the
 * opening stock and the day's formal output left unmet (Pass C, `runMarketDay`); what is not
 * sold is not made. The price update counts the casual output as supply.
 *
 * Pay. The buyers pay the casual workers' households the same day, in proportion to the
 * casual workers each supplied (`casual-trade`: the buyers' consumption, the sellers'
 * `casual-income`). It is not a wage, so no income tax is due; the workers stay unemployed
 * for the labour market (Q130).
 *
 * Diminishing returns come from the market: once the casual output exceeds the unmet demand,
 * income per casual worker falls as more crowd in.
 *
 * Cadence: daily, one pass over the blocks and the employment lists.
 */

import type { BlockTotals } from "../population/blockTotals.js";
import type { Id } from "../types.js";
import type { World } from "../world.js";
import { CASUAL_PRODUCTIVITY_SHARE } from "./constants.js";
import { isSelfEmployedProfession, labourEligibleWorkforce } from "./labourMarket.js";
import type { EconomyDefinitions, ProfessionDef } from "./types.js";

/** One market's casual supply for the day. */
export interface CasualMarketSupply {
  /** The casual goods (commerce, transport services), in this order. */
  readonly goodIds: readonly number[];
  /** Casual output of each good, units a day (the most the casual workers could sell). */
  readonly quantity: readonly number[];
  /** Contributing blocks, ascending id, and their casual workers (real, > 0). */
  readonly blockIds: readonly number[];
  readonly workers: readonly number[];
}

/**
 * Casual output per worker and day of a good: `CASUAL_PRODUCTIVITY_SHARE` × the formal makers'
 * output per worker (the definitions whose only output is the good: Σ output ÷ Σ workers per
 * throughput unit). 0 when no definition makes the good alone.
 */
export function casualOutputPerWorker(definitions: EconomyDefinitions, goodId: number): number {
  let output = 0;
  let workers = 0;
  for (const definition of definitions.buildings) {
    if (definition.outputs.length !== 1 || definition.outputs[0]?.goodId !== goodId) continue;
    let jobs = 0;
    for (const job of definition.jobs) jobs += job.workersPerThroughputUnit;
    if (!(jobs > 0)) continue;
    output += definition.outputs[0].quantityPerThroughputUnit;
    workers += jobs;
  }
  return workers > 0 ? (CASUAL_PRODUCTIVITY_SHARE * output) / workers : 0;
}

/** Whether a profession's idle town workers do casual work (Q131: the lower stratum's wage professions). */
export function doesCasualWork(profession: ProfessionDef): boolean {
  return profession.stratum === "lower" && !isSelfEmployedProfession(profession);
}

/**
 * Each market's casual supply for the day, keyed by market id (markets without casual
 * workers are absent). `goodIds` are the retail-margin goods (the demand system's commerce
 * and transport services).
 */
export function casualSupplyByMarket(
  world: World,
  definitions: EconomyDefinitions,
  goodIds: readonly number[],
  totals?: BlockTotals,
): Map<Id, CasualMarketSupply> {
  const result = new Map<Id, CasualMarketSupply>();
  if (!world.labourMarket.enabled || goodIds.length === 0) return result;
  const perWorker = goodIds.map((goodId) => casualOutputPerWorker(definitions, goodId));
  if (!perWorker.some((q) => q > 0)) return result;
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const assigned = new Map<Id, number>();
  const count = (list: readonly { readonly popBlockId: Id; readonly workers: number }[]): void => {
    for (const entry of list) assigned.set(entry.popBlockId, (assigned.get(entry.popBlockId) ?? 0) + entry.workers);
  };
  count(world.employment);
  count(world.labourMarket.institutionEmployment);
  count(world.labourMarket.householdEmployment);
  const marketOfProvince = new Map(world.provinceEconomies.map((province) => [province.id, province.marketId]));
  const byMarket = new Map<Id, { blockIds: number[]; workers: number[] }>();
  const blocks = [...world.popBlocks].sort((left, right) => left.id - right.id);
  for (const block of blocks) {
    if (!(block.urbanShare > 0)) continue;
    const profession = professionById.get(block.professionId);
    if (profession === undefined || !doesCasualWork(profession)) continue;
    const idle = labourEligibleWorkforce(block, profession, totals) - (assigned.get(block.id) ?? 0);
    const workers = idle * block.urbanShare;
    if (!(workers > 0)) continue;
    const marketId = marketOfProvince.get(block.provinceId);
    if (marketId === undefined || marketId === null) continue;
    let entry = byMarket.get(marketId);
    if (entry === undefined) {
      entry = { blockIds: [], workers: [] };
      byMarket.set(marketId, entry);
    }
    entry.blockIds.push(block.id);
    entry.workers.push(workers);
  }
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  for (const [marketId, entry] of byMarket) {
    const market = marketById.get(marketId);
    if (market === undefined) continue;
    let total = 0;
    for (const workers of entry.workers) total += workers;
    // The split: each good's share of the casual workers is p × q ÷ Σ p × q.
    let value = 0;
    for (let item = 0; item < goodIds.length; item += 1) value += (market.priceRUSD[goodIds[item] ?? 0] ?? 0) * (perWorker[item] ?? 0);
    if (!(value > 0)) continue;
    const quantity = goodIds.map((goodId, item) => {
      const q = perWorker[item] ?? 0;
      const share = ((market.priceRUSD[goodId] ?? 0) * q) / value;
      return total * share * q;
    });
    result.set(marketId, { goodIds: [...goodIds], quantity, blockIds: entry.blockIds, workers: entry.workers });
  }
  return result;
}
