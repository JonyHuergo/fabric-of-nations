/**
 * S1 §45.24 (N1, Q220 to Q222): railway route length by province in 1900. Country lengths from the
 * Statistical Year-Book of Canada 1902; placed by licensed line datasets (the United States,
 * Italy, Galicia and Austrian Silesia), elsewhere spread by people and activity.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const N1 = join(ROOT, "packages/data/data/historical/n1");

interface Row {
  readonly row: string;
  readonly miles: number;
  readonly territories?: readonly string[];
  readonly provinces?: readonly string[];
  readonly includePrefixes?: readonly string[];
  readonly excludePrefixes?: readonly string[];
  readonly excludeProvinces?: readonly string[];
  readonly excluded?: string;
}
const table = JSON.parse(readFileSync(join(N1, "railway_lengths_1900.json"), "utf8")) as { rows: Row[]; meta: { kmPerMile: number } };
const built = JSON.parse(readFileSync(join(N1, "railways_1900.json"), "utf8")) as {
  rows: { row: string; km: number; method: string }[];
  excluded: { row: string }[];
  territories: Record<string, number>;
  provinces: Record<string, { routeKm: number; method: string }>;
  notInSource: string[];
  sources: Record<string, string>;
};
const lines = JSON.parse(readFileSync(join(N1, "rail_lines_1900.json"), "utf8")) as {
  galicia: { kmByProvince: Record<string, number> };
  sources: Record<string, string>;
};
const territories = JSON.parse(readFileSync(join(ROOT, "packages/data/data/historical/m11/territories_1900.json"), "utf8")) as
  | { key: string; provinceKeys: string[] }[]
  | { territories: { key: string; provinceKeys: string[] }[] };
const territoryList = Array.isArray(territories) ? territories : territories.territories;

/** The provinces a row is placed on (the builder's rule, restated). */
function provincesOf(row: Row): string[] {
  const keys = new Set<string>();
  for (const key of row.territories ?? []) {
    const territory = territoryList.find((entry) => entry.key === key);
    if (territory === undefined) throw new Error(`unknown territory ${key}`);
    for (const province of territory.provinceKeys) {
      if (row.includePrefixes !== undefined && !row.includePrefixes.some((prefix) => province.startsWith(prefix))) continue;
      if (row.excludePrefixes !== undefined && row.excludePrefixes.some((prefix) => province.startsWith(prefix))) continue;
      if ((row.excludeProvinces ?? []).includes(province)) continue;
      keys.add(province);
    }
  }
  for (const key of row.provinces ?? []) keys.add(key);
  return [...keys];
}

describe("S1 §45.24 (N1): railway route length by province, 1900", () => {
  test("every row's length lands on its provinces exactly (miles × 1.609344)", () => {
    expect(table.meta.kmPerMile).toBe(1.609344);
    for (const row of table.rows) {
      if (row.excluded !== undefined) continue;
      const placed = provincesOf(row).reduce((sum, key) => sum + (built.provinces[key]?.routeKm ?? 0), 0);
      // Each province's length is rounded to the metre.
      expect([row.row, Math.abs(placed - row.miles * 1.609344) <= 0.001 * provincesOf(row).length]).toEqual([row.row, true]);
    }
  });

  test("the excluded rows are those with a recorded reason, and their provinces carry nothing", () => {
    expect(built.excluded.map((entry) => entry.row).sort()).toEqual(["Abyssinia", "Hong Kong"]);
    expect(built.provinces["as-hkg-hong-kong"]).toBeUndefined();
    expect(built.territories["eth-home"]).toBeUndefined();
    expect(built.notInSource).toContain("hkg");
    expect(built.notInSource).toContain("bgr-home");
  });

  test("the line datasets place the United States, Italy and Galicia; the rest is spread", () => {
    expect(built.provinces["am-usa-illinois"]?.method).toBe("lines");
    expect(built.provinces["ita-lombardy"]?.method).toBe("lines");
    expect(built.provinces["aut-vienna"]?.method).toBe("spread");
    expect(built.provinces["gbr-middlesex-and-london"]?.method).toBe("spread");
    // Galicia's provinces take the dataset's measured length unscaled.
    expect(built.provinces["aut-western-galicia"]?.routeKm).toBeCloseTo(lines.galicia.kmByProvince["aut-western-galicia"] ?? Number.NaN, 3);
    // The US total is the table's, the contiguous states placed by Atack's lines.
    expect(built.territories["usa-home"]).toBeCloseTo((197_237 + 100) * 1.609344, 1);
  });

  test("every province key is known, every length positive, and the sources are cited", () => {
    const known = new Set(territoryList.flatMap((territory) => territory.provinceKeys));
    for (const [key, entry] of Object.entries(built.provinces)) {
      expect([key, known.has(key), entry.routeKm > 0]).toEqual([key, true, true]);
    }
    expect(Object.keys(built.sources).sort()).toEqual(["atack-2016", "ciccarelli-groote-2020", "kaim-2020", "syb-1899", "syb-canada-1902"]);
    expect(lines.sources["atack-2016"]).toMatch(/No licence stated/);
  });
});
