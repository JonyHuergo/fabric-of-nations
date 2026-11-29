/**
 * S1 §45.12 (O6 step 1): the 1900 world's province geography (P2's transport table): the true
 * coast flag, the province links, the market hubs, and the carriage table built on them.
 */
import { loadM11World } from "@century/data";
import { CARRIAGE_ROUTE_NONE, CARRIAGE_ROUTE_OWN_MARKET, computeProvinceCarriage } from "@century/sim";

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

  test("every market's hub is coastal when the market has a coast", () => {
    for (const hub of geography?.hubs ?? []) {
      const market = scenario.markets.find((entry) => entry.id === hub.marketId);
      const hasCoast = market?.provinceIds.some((id) => coastal.has(id)) ?? false;
      if (hasCoast) expect([hub.marketId, coastal.has(hub.provinceId)]).toEqual([hub.marketId, true]);
    }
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
