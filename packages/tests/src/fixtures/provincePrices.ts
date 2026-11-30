/**
 * S1 §45.15 (O6 step 2): the M5 fixture with province geography. Market 0 has its hub in A1
 * (coastal); A2 is inland, 300 km from A1 by cart; C1 is coastal, 400 km from A1 by sea. Market 1
 * is B1 alone (its own hub). Grain and food carry 0.001 t a kg, clothing 0.0005 t a garment.
 */
import type { EconomyScenarioDef } from "@century/sim";

import { M5_REGION_A1, M5_REGION_A2, M5_REGION_B1, M5_REGION_C1, m5Scenario } from "./m5.js";

export function provincePriceScenario(): EconomyScenarioDef {
  const scenario = m5Scenario();
  return {
    ...scenario,
    definitions: {
      ...scenario.definitions,
      goods: scenario.definitions.goods.map((good) => ({ ...good, tonnesPerUnit: good.unitLabel === "kg" ? 0.001 : 0.0005 })),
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
