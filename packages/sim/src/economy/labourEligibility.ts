/**
 * Roles, gates and the eligible labour force of a block (P7, plan §3.1 and §5.3). A leaf
 * module (no simulation imports beyond types and constants), so production can read the
 * family farms' labour (S1 F6a, `familyLabour.ts`) without importing the labour market, which
 * imports production through the utilisation record. `labourMarket.ts` re-exports every name.
 */

import { WORKING_AGE_END, WORKING_AGE_START } from "../population/constants.js";
import { workingAgeOfBlock, type BlockTotals } from "../population/blockTotals.js";
import type { World } from "../world.js";
import type { ProfessionDef, ProfessionRole } from "./types.js";

export function professionHasRole(profession: ProfessionDef, role: ProfessionRole): boolean {
  return profession.roles?.includes(role) === true;
}

/**
 * Self-employed professions (plan §4.5 item 3): peasants on work-sharing farms and
 * owner-operators. Their jobs are never floored, never covered by a minimum wage and
 * have no staffing ceiling; their income is the residual of their own business.
 */
export function isSelfEmployedProfession(profession: ProfessionDef): boolean {
  return professionHasRole(profession, "subsistence") || professionHasRole(profession, "owner-operator");
}

export function professionHasGate(profession: ProfessionDef, gate: "literacy" | "training" | "capital" | "law"): boolean {
  return profession.gates?.includes(gate) === true;
}

/** Literate working-age persons of a block (real; Σ cells × age literacy). */
export function literateWorkingAge(block: World["popBlocks"][number]): number {
  let total = 0;
  for (let age = WORKING_AGE_START; age <= WORKING_AGE_END; age += 1) {
    const persons = (block.maleByAge[age] ?? 0) + (block.femaleByAge[age] ?? 0);
    total += persons * (block.literacyByAge[age] ?? 0);
  }
  return total;
}

/**
 * Eligible labour force of a block in a labour-market world: floor(working-age persons ×
 * participation), counting only literate working-age persons for professions with the
 * literacy gate. Integer workers.
 */
export function labourEligibleWorkforce(
  block: World["popBlocks"][number],
  profession: ProfessionDef,
  /** D-158: the day's measured block totals (working-age persons; cells summed when absent). */
  totals?: BlockTotals,
): number {
  if (block.professionId !== profession.id) return 0;
  const base = professionHasGate(profession, "literacy") ? literateWorkingAge(block) : workingAgeOfBlock(totals, block);
  const eligible = Math.floor(base * profession.participationRate + 1e-9);
  return eligible > 0 ? eligible : 0;
}
