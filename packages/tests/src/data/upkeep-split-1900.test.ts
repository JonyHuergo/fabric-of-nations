/**
 * S1 §41 M1 (D-174; replaces S1 F1 of plan §10.2): the 1900 building definitions maintain the
 * capital goods they are built of, and keep no money upkeep.
 *
 * - No definition keeps a money upkeep.
 * - The family farms and workshops (subsistence farm, peasant commercial farm, peasant workshop)
 *   are kept up by their households' own labour and owe no maintenance.
 * - Every other definition's maintenance is exactly the capital goods among its construction
 *   materials that it neither makes nor uses as an input, each at the material's quantity × its
 *   provisional depreciation rate a year ÷ 365, per level and day (within the six-significant-
 *   digit rounding of the quantities).
 * - A producer of a non-storable good buys no non-storable maintenance good.
 * - F1's split table stays in the P5b sources, provisional, summing to one (placement still sizes
 *   the opening world on the D-146 A6 basis, designer's Q36).
 *
 * F1 had every definition buy 3 % a year of its construction cost as goods and services; on day 0
 * that asked for 125 % of the world's machinery output (plan §41.2 finding 9).
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_ROOT = resolve(HERE, "../../../data/data");
const read = <T>(path: string): T => JSON.parse(readFileSync(join(DATA_ROOT, path), "utf8")) as T;

interface Good {
  readonly id: number;
  readonly key: string;
  readonly basePrice1900RUSD: number;
  readonly storable?: boolean;
}
interface Item {
  readonly goodId: number;
}
interface Definition {
  readonly id: number;
  readonly key: string;
  readonly constructionCostRUSD: number;
  readonly outputs: readonly Item[];
  readonly inputs: readonly Item[];
  readonly optionalInputs?: readonly Item[];
  readonly constructionMaterials?: readonly { readonly goodId: number; readonly quantity: number }[];
  readonly maintenanceInputs?: readonly { readonly goodId: number; readonly quantityPerLevelPerDay: number }[];
  readonly dailyUpkeepRUSDAtLevelOne?: number;
}

/** M1's provisional depreciation rates a year (scripts/p5b/catalogue.mjs CAPITAL_DEPRECIATION_PER_YEAR). */
const DEPRECIATION: Readonly<Record<string, number>> = {
  "construction-materials": 0.02,
  steel: 0.02,
  timber: 0.03,
  machinery: 0.06,
  "electrical-equipment": 0.06,
  ships: 0.04,
};
const SELF_MAINTAINED = new Set(["subsistence-farm", "commercial-farm-peasant", "workshop-peasant"]);

const goods = read<Good[]>("historical/p5b/goods_1900.json");
const definitions = read<Definition[]>("historical/p5b/buildings_definitions_1900.json");
const goodById = new Map(goods.map((good) => [good.id, good]));

describe("S1 §41 M1: the 1900 definitions maintain the capital goods they are built of", () => {
  test("the three family definitions are present", () => {
    for (const key of SELF_MAINTAINED) expect(definitions.some((definition) => definition.key === key)).toBe(true);
  });

  test.each(definitions.map((definition) => [definition.key, definition] as const))(
    "%s keeps no money upkeep and maintains its capital materials at their depreciation",
    (key, definition) => {
      expect(definition.dailyUpkeepRUSDAtLevelOne).toBeUndefined();
      const items = definition.maintenanceInputs ?? [];
      if (SELF_MAINTAINED.has(key)) {
        expect(items).toEqual([]);
        return;
      }
      const own = new Set([...definition.outputs, ...definition.inputs, ...(definition.optionalInputs ?? [])].map((item) => item.goodId));
      const capital = (definition.constructionMaterials ?? []).filter((material) => {
        const goodKey = goodById.get(material.goodId)?.key;
        return goodKey !== undefined && DEPRECIATION[goodKey] !== undefined && !own.has(material.goodId);
      });
      expect(items.map((item) => item.goodId).sort((a, b) => a - b)).toEqual(capital.map((material) => material.goodId).sort((a, b) => a - b));
      for (const material of capital) {
        const item = items.find((entry) => entry.goodId === material.goodId)!;
        const expected = (material.quantity * DEPRECIATION[goodById.get(material.goodId)!.key]!) / 365;
        expect(Math.abs(item.quantityPerLevelPerDay / expected - 1)).toBeLessThan(1e-5);
      }
      const makesNonStorable = definition.outputs.some((output) => goodById.get(output.goodId)?.storable === false);
      if (makesNonStorable) {
        expect(items.every((item) => goodById.get(item.goodId)?.storable !== false)).toBe(true);
      }
    },
  );

  test("the split table is provisional, sums to one and names catalogue goods", () => {
    const split = read<{ upkeepSplit1900: { status: string; rows: { goodKey: string; share: number; status: string }[] } }>(
      "historical/p5b/sources_1900.json",
    ).upkeepSplit1900;
    expect(split.status).toBe("provisional");
    expect(split.rows.every((row) => row.status === "provisional")).toBe(true);
    expect(split.rows.reduce((total, row) => total + row.share, 0)).toBeCloseTo(1, 12);
    const keys = new Set(goods.map((good) => good.key));
    expect(split.rows.every((row) => keys.has(row.goodKey))).toBe(true);
  });

  test("a textile mill maintains its structures and machinery, not services", () => {
    const mill = definitions.find((definition) => definition.key === "textile-mill")!;
    const keys = (mill.maintenanceInputs ?? []).map((item) => goodById.get(item.goodId)!.key).sort();
    expect(keys).toEqual(["construction-materials", "machinery"]);
  });
});
