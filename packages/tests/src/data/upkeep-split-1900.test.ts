/**
 * S1 F1 (plan §10.2): the 1900 building definitions buy their whole upkeep as maintenance
 * goods and services, and nothing as money.
 *
 * - Every definition has a non-empty maintenance list whose value at reference prices is
 *   its depreciation, construction cost x the P2b depreciation-rate (0.03 a year) / 365,
 *   per level and day (within the six-significant-digit rounding of the quantities).
 * - No definition keeps a money upkeep.
 * - A producer of a non-storable good buys no non-storable maintenance good (first wave).
 * - The split table is provisional, sums to one and names catalogue goods.
 * - Placement still sizes the opening world on the D-146 A6 basis (designer's Q36): the
 *   1900 buildings, markets and countries files are those of data v16.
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
interface Definition {
  readonly id: number;
  readonly key: string;
  readonly constructionCostRUSD: number;
  readonly outputs: readonly { readonly goodId: number }[];
  readonly maintenanceInputs?: readonly { readonly goodId: number; readonly quantityPerLevelPerDay: number }[];
  readonly dailyUpkeepRUSDAtLevelOne?: number;
}
interface SourceRow {
  readonly id: string;
  readonly value: number;
}

const goods = read<Good[]>("historical/p5b/goods_1900.json");
const definitions = read<Definition[]>("historical/p5b/buildings_definitions_1900.json");
const goodById = new Map(goods.map((good) => [good.id, good]));
const depreciation = read<{ rows: SourceRow[] }>("historical/p2b/sources_1900.json").rows.find(
  (row) => row.id === "depreciation-rate",
)!.value;

describe("S1 F1: the 1900 definitions buy their whole upkeep", () => {
  test("the depreciation rate is the P2b provisional 3 % a year", () => {
    expect(depreciation).toBe(0.03);
  });

  test.each(definitions.map((definition) => [definition.key, definition] as const))(
    "%s buys maintenance worth its depreciation and keeps no money upkeep",
    (_key, definition) => {
      expect(definition.dailyUpkeepRUSDAtLevelOne).toBeUndefined();
      const items = definition.maintenanceInputs ?? [];
      expect(items.length).toBeGreaterThan(0);
      const value = items.reduce(
        (total, item) => total + item.quantityPerLevelPerDay * goodById.get(item.goodId)!.basePrice1900RUSD,
        0,
      );
      const upkeep = (definition.constructionCostRUSD * depreciation) / 365;
      expect(Math.abs(value / upkeep - 1)).toBeLessThan(1e-5);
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

  test("a building of storable goods buys services as part of its upkeep", () => {
    const mill = definitions.find((definition) => definition.key === "textile-mill")!;
    const keys = (mill.maintenanceInputs ?? []).map((item) => goodById.get(item.goodId)!.key).sort();
    expect(keys).toEqual(["commerce", "construction-materials", "finance-services", "machinery", "transport-services"]);
  });
});
