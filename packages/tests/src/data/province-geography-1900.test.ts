/**
 * S1 §45.12 (O6 step 1): the 1900 world's province geography (P2's transport table): the true
 * coast flag, the province links, the market hubs, and the carriage table built on them.
 * S1 §45.17 (step 2's data, Q205, Q206): the authored hubs, tonnes per unit.
 * S1 §45.25 (N2): each province's railway route length, and land links that follow it.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadM11World } from "@century/data";
import { CARRIAGE_ROUTE_NONE, CARRIAGE_ROUTE_OWN_MARKET, computeProvinceCarriage } from "@century/sim";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("S1 §45.12: the 1900 province geography", () => {
  const scenario = loadM11World();
  const geography = scenario.definitions.geography;
  const provinces = scenario.markets.flatMap((market) => market.provinceIds.map((id) => ({ id, marketId: market.id })));
  const keyOf = new Map(scenario.population.provinceEconomies.map((province) => [province.id, province.key]));
  const idOf = new Map([...keyOf].map(([id, key]) => [key, id]));
  const coastal = new Set(geography?.coastalProvinceIds ?? []);

  test("the 1900 world carries the geography, one hub per market", () => {
    expect(geography).toBeDefined();
    expect(geography?.hubs.length).toBe(scenario.markets.length);
    expect(geography?.links.length ?? 0).toBeGreaterThan(provinces.length);
  });

  test("the coast flag: inland provinces the map's open borders mislabelled are inland", () => {
    for (const key of ["che-basel-stadt", "ita-aosta", "deu-alsace", "lux-luxembourg", "as-chn-xinjiang", "as-chn-western-mongolia", "am-arg-misiones", "as-chn-sichuan", "and-andorra"]) {
      expect([key, coastal.has(idOf.get(key) ?? -1)]).toEqual([key, false]);
    }
    for (const key of ["gbr-surrey-kent-and-sussex", "as-chn-jiangsu", "as-chn-zhili", "am-usa-maine", "deu-pomerania", "mlt-malta", "ita-sicily"]) {
      expect([key, coastal.has(idOf.get(key) ?? -1)]).toEqual([key, true]);
    }
  });

  // §45.17 (Q206): the large markets' authored main 1900 ports. London and Antwerp lie up their
  // estuaries, in provinces the map does not flag coastal.
  const AUTHORED_HUBS: Readonly<Record<string, string>> = {
    "customs-alg": "af-alg-algiers-and-the-mitidja",
    "customs-bel": "bel-antwerp",
    "customs-bin": "as-bin-bengal",
    "customs-bra": "am-bra-rio-de-janeiro",
    "customs-can": "am-can-quebec",
    "customs-col": "am-col-atlantico",
    "customs-dei": "as-dei-east-java",
    "customs-deu": "deu-hamburg",
    "customs-egy": "af-egy-alexandria-and-beheira",
    "customs-fic": "as-fic-cochinchina",
    "customs-fra": "fra-bouches-du-rhone",
    "customs-gbr": "gbr-middlesex-and-london",
    "customs-gea": "af-gea-dar-es-salaam-and-the-coast",
    "customs-ita": "ita-liguria",
    "customs-jpn": "as-jpn-kansai",
    "customs-kor": "as-kor-gyeonggi",
    "customs-mex": "am-mex-veracruz",
    "customs-ott": "ott-constantinople",
    "customs-prt": "prt-lisboa",
    "customs-rom": "rom-muntenia",
    "customs-rus": "rus-ukr-odessa",
  };
  const marketKeyOf = new Map((scenario.marketMeta ?? []).map((meta) => [meta.marketId, meta.key]));

  test("§45.17: the large markets' hubs are their authored main ports", () => {
    const hubKey = (marketKey: string) =>
      keyOf.get(geography?.hubs.find((hub) => marketKeyOf.get(hub.marketId) === marketKey)?.provinceId ?? -1);
    for (const [marketKey, provinceKey] of Object.entries(AUTHORED_HUBS)) {
      expect([marketKey, hubKey(marketKey)]).toEqual([marketKey, provinceKey]);
    }
    // Markets the list leaves out keep the town-dweller rule (§45.15's hubs that looked right).
    expect(hubKey("customs-chn")).toBe("as-chn-jiangsu");
    expect(hubKey("customs-usa")).toBe("am-usa-new-york");
  });

  test("every hub by the rule is coastal when its market has a coast", () => {
    for (const hub of geography?.hubs ?? []) {
      if (AUTHORED_HUBS[marketKeyOf.get(hub.marketId) ?? ""] !== undefined) continue;
      const market = scenario.markets.find((entry) => entry.id === hub.marketId);
      const hasCoast = market?.provinceIds.some((id) => coastal.has(id)) ?? false;
      if (hasCoast) expect([hub.marketId, coastal.has(hub.provinceId)]).toEqual([hub.marketId, true]);
    }
  });

  // §45.25 (N2, Q224, Q225 (b)) replaces §45.17's rule (rail in Europe and the contiguous US).
  test("§45.25 (N2): a land link is rail when both its provinces have railway at least half its length", () => {
    const railKm = new Map((geography?.railRouteKm ?? []).map((entry) => [entry.provinceId, entry.km]));
    const railFor = (id: number, km: number) => (railKm.get(id) ?? 0) > 0 && (railKm.get(id) ?? 0) >= km / 2;
    for (const link of geography?.links ?? []) {
      if (link.kind === "sea") {
        expect(link.mode).toBe("sea");
        continue;
      }
      const rail = railFor(link.a, link.km) && railFor(link.b, link.km);
      expect([keyOf.get(link.a), keyOf.get(link.b), link.mode]).toEqual([keyOf.get(link.a), keyOf.get(link.b), rail ? "rail" : "cart"]);
    }
    const linkOf = (x: string, y: string) => {
      const a = Math.min(idOf.get(x) ?? -1, idOf.get(y) ?? -1);
      const b = Math.max(idOf.get(x) ?? -1, idOf.get(y) ?? -1);
      return geography?.links.find((link) => link.a === a && link.b === b);
    };
    expect(linkOf("am-usa-illinois", "am-usa-indiana")?.mode).toBe("rail");
    // China's railway lies in Zhili and Jiangsu (§45.26): its interior stays on carts.
    expect(linkOf("as-chn-sichuan", "as-chn-hubei")?.mode).toBe("cart");
    const counts = { rail: 0, cart: 0, sea: 0 };
    for (const link of geography?.links ?? []) counts[link.mode] += 1;
    expect(counts.rail).toBeGreaterThan(0);
    expect(counts.cart).toBeGreaterThan(0);
  });

  test("§45.25 (N2): the geography carries N1's railway route length of every province", () => {
    const n1 = JSON.parse(readFileSync(join(ROOT, "packages/data/data/historical/n1/railways_1900.json"), "utf8")) as { provinces: Record<string, { routeKm: number }> };
    const fromN1 = Object.entries(n1.provinces).map(([key, entry]) => ({ provinceId: idOf.get(key) ?? -1, km: entry.routeKm })).sort((x, y) => x.provinceId - y.provinceId);
    expect(geography?.railRouteKm).toEqual(fromN1);
  });

  test("§45.16 (Q201): every carried good has its tonnes per unit, and no other good has", () => {
    for (const good of scenario.definitions.goods) {
      const carried = good.storable !== false && good.tradeable !== false;
      expect([good.key, carried ? Number.isFinite(good.tonnesPerUnit) : good.tonnesPerUnit === undefined]).toEqual([good.key, true]);
    }
    const tonnes = (key: string) => scenario.definitions.goods.find((good) => good.key === key)?.tonnesPerUnit;
    expect(tonnes("grain")).toBe(0.001);
    expect(tonnes("coal")).toBe(1);
    expect(tonnes("iron-ore")).toBe(1.7);
    expect(tonnes("ships")).toBe(0);
    expect(tonnes("dwelling")).toBeUndefined();
    expect(tonnes("electricity")).toBeUndefined();
  });

  test("§45.22 (Q212): every good says where its 1900 price was observed", () => {
    for (const good of scenario.definitions.goods) {
      expect([good.key, good.priceObservedAt === "producer" || good.priceObservedAt === "market"]).toEqual([good.key, true]);
    }
    const at = (key: string) => scenario.definitions.goods.find((good) => good.key === key)?.priceObservedAt;
    // Values at the mine, the well or the works.
    for (const key of ["coal", "iron-ore", "crude-oil", "steel"]) expect([key, at(key)]).toEqual([key, "producer"]);
    // Wholesale quotations at a central market.
    for (const key of ["grain", "food-products", "copper", "timber"]) expect([key, at(key)]).toEqual([key, "market"]);
    // 1990 producer prices.
    expect(at("motor-vehicles")).toBe("producer");
  });

  test("the carriage table reaches every province, and interior China pays more than its coast", () => {
    if (geography === undefined) throw new Error("no geography");
    const table = computeProvinceCarriage(geography, provinces);
    const unreached = table.provinceIds.filter((_, index) => table.route[index] === CARRIAGE_ROUTE_NONE);
    expect(unreached.map((id) => keyOf.get(id))).toEqual([]);
    const own = table.route.filter((route) => route === CARRIAGE_ROUTE_OWN_MARKET).length;
    expect(own / table.provinceIds.length).toBeGreaterThan(0.95);
    const cost = (key: string) => table.costPerTonne[table.provinceIds.indexOf(idOf.get(key) ?? -1)] ?? Number.NaN;
    expect(cost("as-chn-sichuan")).toBeGreaterThan(cost("as-chn-zhejiang"));
    expect(cost("as-chn-xinjiang")).toBeGreaterThan(cost("as-chn-sichuan"));
  });
});
