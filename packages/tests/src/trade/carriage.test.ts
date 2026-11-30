/**
 * S1 §45.12 (O6 step 1): the carriage table, the cheapest carriage from each province to its
 * market's hub over the static province links. S1 §45.17 (step 2's data): each link carries a
 * mode (rail, cart, sea) priced at its own rate.
 */
import {
  assertValidProvinceGeography,
  CARRIAGE_ROUTE_NONE,
  CARRIAGE_ROUTE_OWN_MARKET,
  CARRIAGE_ROUTE_THROUGH_OTHERS,
  carriageRateOf,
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
    { a: 1, b: 2, km: 100, kind: "land", mode: "cart" },
    { a: 1, b: 4, km: 500, kind: "sea", mode: "sea" },
    { a: 2, b: 3, km: 200, kind: "land", mode: "cart" },
    { a: 2, b: 5, km: 100, kind: "land", mode: "cart" },
    { a: 3, b: 4, km: 300, kind: "land", mode: "cart" },
    { a: 3, b: 6, km: 100, kind: "land", mode: "cart" },
  ],
  hubs: [
    { marketId: 1, provinceId: 1 },
    { marketId: 2, provinceId: 5 },
  ],
};
const rates = { railPerTonneKm: 0.005, cartPerTonneKm: 0.02, seaPerTonneKm: 0.002 };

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

  test("§45.17: each mode is priced at its own rate", () => {
    // 2 → 3 by rail: 100 km of cart (2) and 200 km of rail (1).
    const railed = {
      ...geography,
      links: geography.links.map((link) => (link.a === 2 && link.b === 3 ? { ...link, mode: "rail" as const } : link)),
    };
    const after = computeProvinceCarriage(railed, provinces, rates);
    expect(after.costPerTonne[after.provinceIds.indexOf(3)]).toBeCloseTo(3, 12);
    expect(after.costPerTonne[after.provinceIds.indexOf(4)]).toBeCloseTo(1, 12); // sea still cheaper
    expect(carriageRateOf(rates, "rail")).toBe(0.005);
    expect(carriageRateOf(rates, "cart")).toBe(0.02);
    expect(carriageRateOf(rates, "sea")).toBe(0.002);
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
      assertValidProvinceGeography({ ...geography, links: [{ a: 2, b: 1, km: 1, kind: "land", mode: "cart" }] }, provinces),
    ).toThrow(/lower province id/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, links: [{ a: 1, b: 2, km: 1, kind: "land", mode: "sea" }] }, provinces),
    ).toThrow(/mode sea/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, links: [{ a: 1, b: 4, km: 1, kind: "sea", mode: "rail" }] }, provinces),
    ).toThrow(/mode sea/);
    expect(() =>
      assertValidProvinceGeography({ ...geography, coastalProvinceIds: [99] }, provinces),
    ).toThrow(/unknown province/);
    expect(() =>
      computeProvinceCarriage(geography, provinces, { railPerTonneKm: Number.NaN, cartPerTonneKm: 0, seaPerTonneKm: 0 }),
    ).toThrow(/rates/);
  });
});
