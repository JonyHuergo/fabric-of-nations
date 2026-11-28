/**
 * S1 §41 item 7 and Q163 (a) (the designer's answer of 2026-11-28): each block's 1900 intake,
 * the reference mortality and fertility read a food shortfall from, is recorded on its first food
 * update from what its means fund that day (kept food and funded purchases), not from what it ate.
 * A supply shock changes what is filled, not what is funded, so a famine or short harvest already
 * present on day 0 is not its own reference.
 */
import {
  createPopulationWorld,
  FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY,
  foodAgainstReference,
  populationTotal,
  updateBlockFoodSufficiency,
} from "@century/sim";

import { oneBlockScenario } from "../fixtures/m2.js";

const REQUIREMENT = FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY;

function freshBlock() {
  const world = createPopulationWorld(oneBlockScenario({ 0: 50_000, 3: 40_000, 5: 40_000, 8: 30_000 }), { seed: 11 });
  const block = world.popBlocks[0]!;
  return { block, persons: populationTotal(block) };
}

describe("S1 §41 Q163: the 1900 intake from the block's means", () => {
  test("unrecorded until the first update, which takes the funded share, not the eaten share", () => {
    const { block, persons } = freshBlock();
    expect(block.foodSufficiencyReference).toBe(-1);
    // Its cash funds the whole requirement; a shortage fills half of it.
    updateBlockFoodSufficiency(block, persons, 0.5 * persons * REQUIREMENT, persons * REQUIREMENT);
    expect(block.foodSufficiencyReference).toBe(1);
    // The famine is then a shortfall against the reference.
    for (let day = 0; day < 60; day += 1) updateBlockFoodSufficiency(block, persons, 0.5 * persons * REQUIREMENT, persons * REQUIREMENT);
    expect(foodAgainstReference(block)).toBeLessThan(0.8);
  });

  test("a block whose means fund part of its requirement keeps the sourced rates while it eats that much", () => {
    const { block, persons } = freshBlock();
    updateBlockFoodSufficiency(block, persons, 0.6 * persons * REQUIREMENT, 0.6 * persons * REQUIREMENT);
    expect(block.foodSufficiencyReference).toBeCloseTo(0.6, 9);
    // Fixed once recorded: a later day with other means does not move it.
    updateBlockFoodSufficiency(block, persons, persons * REQUIREMENT, persons * REQUIREMENT);
    expect(block.foodSufficiencyReference).toBeCloseTo(0.6, 9);
  });

  test("capped at the requirement, never below what was eaten, and the eaten share when no means are given", () => {
    const capped = freshBlock();
    updateBlockFoodSufficiency(capped.block, capped.persons, capped.persons * REQUIREMENT, 3 * capped.persons * REQUIREMENT);
    expect(capped.block.foodSufficiencyReference).toBe(1);
    const eaten = freshBlock();
    updateBlockFoodSufficiency(eaten.block, eaten.persons, 0.7 * eaten.persons * REQUIREMENT, 0.4 * eaten.persons * REQUIREMENT);
    expect(eaten.block.foodSufficiencyReference).toBeCloseTo(0.7, 9);
    const none = freshBlock();
    updateBlockFoodSufficiency(none.block, none.persons, 0.3 * none.persons * REQUIREMENT);
    expect(none.block.foodSufficiencyReference).toBeCloseTo(0.3, 9);
  });

  test("invalid funded calories are rejected", () => {
    const { block, persons } = freshBlock();
    expect(() => updateBlockFoodSufficiency(block, persons, persons * REQUIREMENT, Number.NaN)).toThrow(RangeError);
    expect(() => updateBlockFoodSufficiency(block, persons, persons * REQUIREMENT, -1)).toThrow(RangeError);
  });
});
