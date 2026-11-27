/**
 * An owner block's cash reserve (S1 F4, F8, §41 H3): the cash an owner household keeps for its
 * own spending, which neither its expansions (F4 at the order, construction each day, H3) nor
 * its refinancing (F8) may take.
 */

import { daysInYear, dayIndexToCivilDate } from "../calendar.js";
import { CASH_RESERVE_DAYS, MARGINAL_PROPENSITY_TO_CONSUME } from "../population/constants.js";
import { createDemandPlanOutput, planHouseholdDemand } from "../population/demandSystem.js";
import { adultEquivalents } from "../population/housing.js";
import { populationTotal } from "../population/state.js";
import type { PopulationDefinitions } from "../population/types.js";
import type { DayIndex, Id } from "../types.js";
import type { World } from "../world.js";
import { demandSystemOf } from "./demandDay.js";
import type { EconomyDefinitions } from "./types.js";

/**
 * An owner block's cash reserve for its investment and refinancing, RUSD: `CASH_RESERVE_DAYS` ×
 * its planned spending a day, the demand plan's consumption (the committed basket plus its
 * propensity × its smoothed income above the basket, with no drawdown of wealth) at its market's
 * smoothed prices (posted prices before the first smoothing). S1 F8 (Q139 (a)): a month of what
 * the owner spends, not of its committed basket only: an owner's income is its monthly payout,
 * and a month of the basket bought about three days of an owner's plan (plan §35.11). Null for
 * an unknown block or one without a market; 0 for an empty block. The measure keeps one
 * demand-plan buffer, so one call per owner a month allocates nothing per call.
 */
export function createReserveMeasure(
  world: World,
  definitions: EconomyDefinitions,
  population: PopulationDefinitions,
  dayIndex: DayIndex,
): (blockId: Id) => number | null {
  const system = demandSystemOf(population, definitions);
  const plan = createDemandPlanOutput(system);
  const available = new Uint8Array(system.goodCount).fill(1);
  const year = daysInYear(dayIndexToCivilDate(dayIndex).year);
  const blockById = new Map(world.popBlocks.map((block) => [block.id, block]));
  const professionById = new Map(definitions.professions.map((profession) => [profession.id, profession]));
  const provinceById = new Map(world.provinceEconomies.map((province) => [province.id, province]));
  const marketById = new Map(world.markets.map((market) => [market.id, market]));
  return (blockId) => {
    const block = blockById.get(blockId);
    if (block === undefined) return null;
    const marketId = provinceById.get(block.provinceId)?.marketId;
    const market = marketId === null || marketId === undefined ? undefined : marketById.get(marketId);
    const profession = professionById.get(block.professionId);
    const persons = populationTotal(block);
    if (market === undefined || profession === undefined) return null;
    if (!(persons > 0)) return 0;
    planHouseholdDemand(
      system,
      {
        adultEquivalents: adultEquivalents(block),
        persons,
        incomePerCapitaDay: block.incomeSmoothedRUSDPerCapitaDay,
        cash: 0,
        marginalPropensityToConsume: MARGINAL_PROPENSITY_TO_CONSUME[profession.stratum],
        urbanShare: block.urbanShare,
        prices: market.priceSmoothedRUSD.length > 0 ? market.priceSmoothedRUSD : market.priceRUSD,
        available,
        taste: null,
        wealthConsumptionRatePerYear: 0,
        // S1 §41 (H1): the plan's own reserve (and its rebuild cut, with no cash) is not part of
        // the spending this measure reads.
        cashReserveDays: 0,
        daysInYear: year,
      },
      plan,
    );
    const reserve = CASH_RESERVE_DAYS * plan.consumption;
    if (!Number.isFinite(reserve) || reserve < 0) throw new RangeError(`block ${String(blockId)} has an invalid reserve`);
    return reserve;
  };
}
