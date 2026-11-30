/**
 * S1 §45.15 (O6 step 2): the M5 fixture with province geography. Market 0 has its hub in A1
 * (coastal); A2 is inland, 300 km from A1 by cart; C1 is coastal, 400 km from A1 by sea. Market 1
 * is B1 alone (its own hub). Grain and food carry 0.001 t a kg, clothing 0.0005 t a garment.
 * The three goods have a 60-day cover target (so they are priced and allocated by province).
 * A fourth good, transport services (1 RUSD a unit, not storable), is what carriage is owed in.
 * At the interim rates A2's carriage to the hub is 300 km × 0.28 = 84 units a tonne, C1's
 * 400 km × 0.0071 = 2.84.
 */
import type { EconomyScenarioDef } from "@century/sim";

import { M5_REGION_A1, M5_REGION_A2, M5_REGION_B1, M5_REGION_C1, m5Scenario } from "./m5.js";

export const PP_TRANSPORT = 3;

export function provincePriceScenario(): EconomyScenarioDef {
  const scenario = m5Scenario();
  const goods = [
    ...scenario.definitions.goods.map((good) => ({
      ...good,
      tonnesPerUnit: good.unitLabel === "kg" ? 0.001 : 0.0005,
      // A cover target makes a storable good priced and allocated by province (S1 §45.15).
      stockCoverTargetDays: 60,
    })),
    {
      id: PP_TRANSPORT,
      key: "transport-services",
      name: "Transport services",
      category: "service" as const,
      basePrice1900RUSD: 1,
      transportCostPerUnit: 0,
      priceElasticity: 1,
      spoilageRatePerDay: 0,
      unitLabel: "service unit",
      storable: false,
      tradeable: false,
    },
  ];
  return {
    ...scenario,
    markets: scenario.markets.map((market) => ({ ...market, priceRUSD: goods.map((good) => good.basePrice1900RUSD) })),
    definitions: {
      ...scenario.definitions,
      goods,
      geography: {
        coastalProvinceIds: [M5_REGION_A1, M5_REGION_C1],
        links: [
          { a: M5_REGION_A1, b: M5_REGION_A2, km: 300, kind: "land", mode: "cart" },
          { a: M5_REGION_A1, b: M5_REGION_C1, km: 400, kind: "sea", mode: "sea" },
        ],
        hubs: [
          { marketId: 0, provinceId: M5_REGION_A1 },
          { marketId: 1, provinceId: M5_REGION_B1 },
        ],
      },
    },
  };
}
