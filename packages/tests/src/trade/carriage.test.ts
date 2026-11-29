/**
 * S1 §45.12 (O6 step 1): the carriage table, the cheapest carriage from each province to its
 * market's hub over the static province links.
 */
import {
  assertValidProvinceGeography,
  CARRIAGE_ROUTE_NONE,
  CARRIAGE_ROUTE_OWN_MARKET,
  CARRIAGE_ROUTE_THROUGH_OTHERS,
  computeProvinceCarriage,
  type ProvinceGeographyDefinitions,
} from "@century/sim";

// Market 1: hub 1 (coastal); 2 by land from 1 (100 km); 3 by land from 2 (200 km); 4 coastal,
// by sea from 1 (500 km) and by land from 3 (300 km). Market 2: hub 5, linked by land to 2;
// province 6 belongs to market 2 but touches only province 3 (an exclave); province 7 has no link.
const provinces = [
  { id: 1, marketId: 1 },
  { id: 2, marketId: 1 },
  { id: 3, marketId: 1 },
  { id: 4, marketId: 1 },
  { id: 5, marketId: 2 },
  { id: 6, marketId: 2 },
  { id: 7, marketId: 2 },
];
const geography: ProvinceGeographyDefinitions = {
  coastalProvinceIds: [1, 4],
  links: [
    { a: 1, b: 2, km: 100, kind: "land" },
    { a: 1, b: 4, km: 500, kind: "sea" },
    { a: 2, b: 3, km: 200, kind: "land" },
    { a: 2, b: 5, km: 100, kind: "land" },
    { a: 3, b: 4, km: 300, kind: "land" },
    { a: 3, b: 6, km: 100, kind: "land" },
  ],
  hubs: [
    { marketId: 1, provinceId: 1 },
    { marketId: 2, provinceId: 5 },
  ],
};
const rates = { landPerTonneKm: 0.02, seaPerTonneKm: 0.002 };

describe("S1 §45.12 O6 step 1: the carriage table", () => {
  const table = computeProvinceCarriage(geography, provinces, rates);
  const at = (id: number) => table.provinceIds.indexOf(id);

  test("the hub costs nothing, and land and sea add up along the cheapest path", () => {
    expect(table.provinceIds).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(table.costPerTonne[at(1)]).toBe(0);
    expect(table.costPerTonne[at(2)]).toBeCloseTo(2, 12); // 100 km by land
    expect(table.costPerTonne[at(3)]).toBeCloseTo(6, 12); // 300 km by land beats sea + 300 km land (7)
    expect(table.km[at(3)]).toBeCloseTo(300, 12);
    expect(table.costPerTonne[at(4)]).toBeCloseTo(1, 12); // 500 km by sea beats 600 km by land (12)
    for (const id of [1, 2, 3, 4]) {
      expect(table.hubProvinceId[at(id)]).toBe(1);
      expect(table.route[at(id)]).toBe(CARRIAGE_ROUTE_OWN_MARKET);
    }
  });

  test("an exclave is reached through other markets' provinces, and flagged", () => {
    // 6 ← 3 ← 2 ← 5: three land links of 100, 200 and 100 km.
    expect(table.route[at(6)]).toBe(CARRIAGE_ROUTE_THROUGH_OTHERS);
    expect(table.costPerTonne[at(6)]).toBeCloseTo(8, 12);
    expect(table.hubProvinceId[at(6)]).toBe(5);
  });

  test("a province no link reaches keeps an infinite cost", () => {
    expect(table.route[at(7)]).toBe(CARRIAGE_ROUTE_NONE);
    expect(table.costPerTonne[at(7)]).toBe(Number.POSITIVE_INFINITY);
  });

  test("the table follows the provinces' markets: a transfer changes the hub", () => {
    const moved = provinces.map((province) => (province.id === 3 ? { ...province, marketId: 2 } : province));
    const after = computeProvinceCarriage(geography, moved, rates);
    const row = after.provinceIds.indexOf(3);
    expect(after.hubProvinceId[row]).toBe(5);
    // Inside market 2 province 3 reaches hub 5 only through 2 (market 1): 200 + 100 km by land.
    expect(after.route[row]).toBe(CARRIAGE_ROUTE_THROUGH_OTHERS);
    expect(after.costPerTonne[row]).toBeCloseTo(6, 12);
  });

  test("deterministic: the same inputs in any order give the same table", () => {
    const shuffled = [...provinces].reverse();
    const again = computeProvinceCarriage(geography, shuffled, rates);
    expect(Array.from(again.costPerTonne)).toEqual(Array.from(table.costPerTonne));
    expect(Array.from(again.route)).toEqual(Array.from(table.route));
    expect(Array.from(again.hubProvinceId)).toEqual(Array.from(table.hubProvinceId));
  });

  test("the geography is validated against the provinces", () => {
    expect(() => assertValidProvinceGeography(geography, provinces)).not.toThrow();
    expect(() =>
      assertValidProvinceGeography({ ...geography, hubs: [{ marketId: 1, provinceId: 5 }] }, provinces),
    ).toThrow(/not in market/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, links: [...geography.links].reverse() }, provinces),
    ).toThrow(/ascending/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, links: [{ a: 2, b: 1, km: 1, kind: "land" }] }, provinces),
    ).toThrow(/lower province id/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, coastalProvinceIds: [99] }, provinces),
    ).toThrow(/unknown province/);
    expect(() => computeProvinceCarriage(geography, provinces, { landPerTonneKm: Number.NaN, seaPerTonneKm: 0 })).toThrow(/rates/);
  });
});
