/**
 * S1 F1 (plan §10): the money sink is closed. Building upkeep, trade freight and military
 * procurement were paid into one system account that never spent; each is now a real
 * purchase, so the money reaches the producers of what it buys.
 *
 * - Upkeep: every operational building, staffed or not (warehouses included), buys its
 *   maintenance goods and services per level in its own market; the purchase is booked
 *   as `upkeep-expense` and is the seller's sales revenue. Where nobody sells, the money
 *   stays with the building.
 * - Services as maintenance come from the same day's output (Pass A2); a producer of a
 *   non-storable good may not list one.
 * - Freight: dispatch records the transport services the shipper owes; the shipper buys
 *   them from the origin market's transport companies on its next market day, booked as
 *   `freight-expense`. What cannot be bought is cancelled; the shipper keeps the money.
 * - Procurement: the treasury buys armaments from the home market's stock; with none,
 *   the treasury keeps the money.
 * - No system account exists or receives anything; money is conserved exactly; the day
 *   is deterministic; freight owed round-trips saves.
 */

import {
  applyMilitaryAction,
  assertValidEconomyDefinitions,
  assertValidWorld,
  createEconomyWorld,
  deserializeWorld,
  designatedCashTotal,
  hashWorld,
  listAccounts,
  lotRecords,
  runEconomicDay,
  serializeWorld,
  tick,
  type EconomyScenarioDef,
  type GoodDef,
  type Id,
  type World,
} from "@century/sim";
import { economyTickContext } from "../fixtures/m3e.js";
import {
  FOOD_PRODUCTS_ID,
  GRAIN_ID,
  LIVESTOCK_ID,
  TEXTILES_ID,
  productionScenario,
  setBuildingRecipe,
  setBuildingStorage,
  setMarketLots,
} from "../fixtures/m3c.js";
import { M5_CLOTHING, M5_COUNTRY_A, M5_REGION_A1, m5Scenario } from "../fixtures/m5.js";

const SEED = 20_261_023;
const FISH_ID = 2;

function balance(world: World, ownerKind: string, ownerId: Id | null, subtype: string): number {
  const account = listAccounts(world.finance.accounts).find(
    (candidate) => candidate.ownerKind === ownerKind && candidate.ownerId === ownerId && candidate.subtype === subtype,
  );
  if (account === undefined) throw new Error(`missing ${subtype} account for ${ownerKind} ${String(ownerId)}`);
  return account.balanceRUSD;
}

function systemAccounts(world: World): number {
  return listAccounts(world.finance.accounts).filter((account) => account.ownerKind === "system").length;
}

function economyDay(world: World, scenario: EconomyScenarioDef) {
  const economy = tick(world, economyTickContext(scenario)).economy;
  if (economy === undefined) throw new Error("no economy result");
  return economy;
}

function purchasedValue(economy: ReturnType<typeof economyDay>, buyer: Id, goodId: Id): number {
  let total = 0;
  for (const market of economy.markets) {
    for (const entry of market.pendingTransactions) {
      if (entry.buyerBuildingId === buyer && entry.goodId === goodId) total += entry.totalRUSD;
    }
  }
  return total;
}

/** The food works (4) keeps its grain recipe and buys textiles as maintenance. */
function upkeepScenario(withSeller: boolean): EconomyScenarioDef {
  const scenario = productionScenario();
  const works = scenario.definitions.buildings.find((entry) => entry.id === 4)!;
  works.maintenanceInputs = [{ goodId: TEXTILES_ID, quantityPerLevelPerDay: 2 }];
  setMarketLots(scenario, [
    { goodId: GRAIN_ID, ownerBuildingId: 0, quantity: 100 },
    ...(withSeller ? [{ goodId: TEXTILES_ID, ownerBuildingId: 5, quantity: 50 }] : []),
  ]);
  return scenario;
}

describe("F1: upkeep is a purchase that reaches the sellers", () => {
  test("the buyer's upkeep expense is the seller's sales revenue; no system account exists", () => {
    const scenario = upkeepScenario(true);
    const world = createEconomyWorld(scenario, { seed: SEED });
    expect(systemAccounts(world)).toBe(0);
    const cashBefore = designatedCashTotal(world.finance);
    const upkeepBefore = balance(world, "building", 4, "upkeep-expense");
    const inputBefore = balance(world, "building", 4, "input-expense");
    const economy = economyDay(world, scenario);
    const textiles = purchasedValue(economy, 4, TEXTILES_ID);
    const level = world.buildings.find((entry) => entry.id === 4)!.level;
    const bought = economy.markets[0]!.pendingTransactions
      .filter((entry) => entry.buyerBuildingId === 4 && entry.goodId === TEXTILES_ID)
      .reduce((total, entry) => total + entry.quantity, 0);
    expect(bought).toBeCloseTo(2 * level, 9);
    expect(textiles).toBeGreaterThan(0);
    expect(balance(world, "building", 4, "upkeep-expense") - upkeepBefore).toBeCloseTo(textiles, 9);
    // The recipe's grain stays an input expense; the maintenance is not counted twice.
    expect(balance(world, "building", 4, "input-expense") - inputBefore).toBeCloseTo(purchasedValue(economy, 4, GRAIN_ID), 9);
    expect(systemAccounts(world)).toBe(0);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
    assertValidWorld(world);
  });

  test("with no seller nothing is bought and the money stays with the building", () => {
    const scenario = upkeepScenario(false);
    const world = createEconomyWorld(scenario, { seed: SEED });
    const cashBefore = designatedCashTotal(world.finance);
    const economy = economyDay(world, scenario);
    expect(purchasedValue(economy, 4, TEXTILES_ID)).toBe(0);
    expect(balance(world, "building", 4, "upkeep-expense")).toBe(0);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
  });

  test("an unstaffed building and a warehouse buy their maintenance per level", () => {
    const scenario = productionScenario();
    // The workshop (6) is idle in this fixture; the warehouse (7) has no recipe at all.
    // Both maintain with food products, which neither makes nor uses.
    for (const id of [6, 7]) {
      scenario.definitions.buildings.find((entry) => entry.id === id)!.maintenanceInputs = [
        { goodId: FOOD_PRODUCTS_ID, quantityPerLevelPerDay: 1 },
      ];
    }
    setMarketLots(scenario, [
      { goodId: GRAIN_ID, ownerBuildingId: 0, quantity: 100 },
      { goodId: FOOD_PRODUCTS_ID, ownerBuildingId: 4, quantity: 500 },
    ]);
    const world = createEconomyWorld(scenario, { seed: SEED });
    const economy = economyDay(world, scenario);
    for (const instance of world.buildings.filter((entry) => entry.definitionId === 6 || entry.definitionId === 7)) {
      const price =
        economy.markets[0]!.pendingTransactions.find(
          (entry) => entry.goodId === FOOD_PRODUCTS_ID && entry.buyerBuildingId === instance.id,
        )?.unitPriceRUSD ?? 0;
      expect(price).toBeGreaterThan(0);
      expect(purchasedValue(economy, instance.id, FOOD_PRODUCTS_ID)).toBeCloseTo(instance.level * price, 9);
      expect(balance(world, "building", instance.id, "upkeep-expense")).toBeCloseTo(instance.level * price, 9);
    }
  });
});

describe("F1: services as maintenance come from the same day's output", () => {
  /** The farm (0) makes livestock, which here cannot be stored; the works maintains with it. */
  function serviceScenario(): EconomyScenarioDef {
    const scenario = productionScenario();
    scenario.definitions.goods[LIVESTOCK_ID]!.storable = false;
    setBuildingRecipe(scenario, 0, [], [
      { goodId: GRAIN_ID, quantityPerThroughputUnit: 10 },
      { goodId: LIVESTOCK_ID, quantityPerThroughputUnit: 10 },
    ]);
    setBuildingStorage(scenario, 7, [
      { goodId: GRAIN_ID, quantity: 2000 },
      { goodId: TEXTILES_ID, quantity: 2000 },
      { goodId: FOOD_PRODUCTS_ID, quantity: 2000 },
    ]);
    scenario.definitions.buildings.find((entry) => entry.id === 4)!.maintenanceInputs = [
      { goodId: LIVESTOCK_ID, quantityPerLevelPerDay: 1 },
    ];
    return scenario;
  }

  test("a maintenance service is bought from the day's output and booked as upkeep", () => {
    const scenario = serviceScenario();
    expect(() => assertValidEconomyDefinitions(scenario.definitions)).not.toThrow();
    const world = createEconomyWorld(scenario, { seed: SEED });
    const cashBefore = designatedCashTotal(world.finance);
    const economy = economyDay(world, scenario);
    const bought = purchasedValue(economy, 4, LIVESTOCK_ID);
    expect(bought).toBeGreaterThan(0);
    expect(balance(world, "building", 4, "upkeep-expense")).toBeCloseTo(bought, 9);
    expect(lotRecords(world.markets[0]!.stockLots).some((lot) => lot.goodId === LIVESTOCK_ID)).toBe(false);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
  });

  test("a producer of a non-storable good may not list a non-storable maintenance good", () => {
    const scenario = serviceScenario();
    scenario.definitions.goods[FISH_ID]!.storable = false;
    scenario.definitions.buildings.find((entry) => entry.id === 0)!.maintenanceInputs = [
      { goodId: FISH_ID, quantityPerLevelPerDay: 1 },
    ];
    expect(() => assertValidEconomyDefinitions(scenario.definitions)).toThrow(/non-storable/);
  });
});

// ---------------------------------------------------------------------------------------
// Freight and procurement on the M5 two-market fixture.

const TRANSPORT_ID = 3;
const ARMAMENTS_ID = 4;
const TRANSPORT_COMPANY_DEF = 4;
const TRANSPORT_COMPANY = 10;
const WORKSHOP = 8;
const A1_WAREHOUSE = 2;

function extraGood(id: Id, key: string, category: GoodDef["category"], storable: boolean): GoodDef {
  return {
    id,
    key,
    name: key,
    category,
    basePrice1900RUSD: 1,
    transportCostPerUnit: 0,
    priceElasticity: 1,
    spoilageRateAnnual: 0,
    unitLabel: "unit",
    ...(storable ? {} : { storable: false, tradeable: false }),
  };
}

/**
 * Clothing is dearer in market 1; the C1 workshop (8) ships it from market 0. With
 * `transport`, market 0 also has a transport company (10) staffed by the C1 laborers,
 * selling transport services (good 3). Armaments (good 4) exist in every variant; with
 * `armaments`, the A1 warehouse holds a lot of them in market 0.
 */
function freightScenario(options: { transport: boolean; armaments?: number }): EconomyScenarioDef {
  const scenario = m5Scenario();
  scenario.military = {};
  const goods = scenario.definitions.goods.map((good) =>
    good.id === M5_CLOTHING ? { ...good, transportCostPerUnit: 0.05 } : good,
  );
  goods.push(extraGood(TRANSPORT_ID, options.transport ? "transport-services" : "unused-service", "service", false));
  goods.push(extraGood(ARMAMENTS_ID, "armaments", "industrial", true));
  const buildings = scenario.definitions.buildings.map((definition) =>
    definition.sector === "storage"
      ? {
          ...definition,
          storageCapacityByGood: [...definition.storageCapacityByGood, { goodId: ARMAMENTS_ID, quantity: 1_000_000 }],
        }
      : definition,
  );
  if (options.transport) {
    const workshop = scenario.definitions.buildings.find((definition) => definition.key === "workshop")!;
    buildings.push({
      ...workshop,
      id: TRANSPORT_COMPANY_DEF,
      key: "transport-company",
      name: "Transport company",
      outputs: [{ goodId: TRANSPORT_ID, quantityPerThroughputUnit: 10_000 }],
      sector: "services",
      isEssentialInfrastructure: false,
    });
    scenario.buildingInstances.push({
      ...scenario.buildingInstances.find((instance) => instance.id === WORKSHOP)!,
      id: TRANSPORT_COMPANY,
      definitionId: TRANSPORT_COMPANY_DEF,
      operatingCashAccountId: 210,
    });
  }
  scenario.definitions = { ...scenario.definitions, goods, buildings };
  scenario.markets = scenario.markets.map((market) => ({
    ...market,
    priceRUSD: [
      ...market.priceRUSD.map((price, goodId) => (goodId === M5_CLOTHING ? (market.id === 0 ? 1 : 1.5) : price)),
      1,
      1,
    ],
    stockLots:
      market.id === 0
        ? [
            { goodId: M5_CLOTHING, ownerBuildingId: WORKSHOP, quantity: 1_000 },
            ...(options.armaments === undefined
              ? []
              : [{ goodId: ARMAMENTS_ID, ownerBuildingId: A1_WAREHOUSE, quantity: options.armaments }]),
          ]
        : market.stockLots,
  }));
  scenario.tradeRoutes = [{ marketAId: 0, marketBId: 1, distanceUnits: 1, baseCapacityRUSDPerDay: 1e9 }];
  return scenario;
}

function runDay(world: World, scenario: EconomyScenarioDef) {
  const result = runEconomicDay(world, scenario.population.definitions, scenario.definitions, world.dayIndex, {
    validateWorld: false,
  });
  world.dayIndex += 1;
  assertValidWorld(world);
  return result;
}

function owed(world: World, buildingId: Id): number {
  return world.trade.freightOwed.find((entry) => entry.buildingId === buildingId)?.serviceUnits ?? 0;
}

describe("F1: freight is bought from the origin market's transport companies", () => {
  test("dispatch records freight owed; the next day the shipper buys it from the carrier", () => {
    const scenario = freightScenario({ transport: true });
    const world = createEconomyWorld(scenario, { seed: SEED });
    const cashBefore = designatedCashTotal(world.finance);
    const freightBefore = balance(world, "building", WORKSHOP, "freight-expense");
    runDay(world, scenario);
    const shipments = world.trade.shipments.filter((shipment) => shipment.sellerBuildingId === WORKSHOP);
    expect(shipments.length).toBeGreaterThan(0);
    // Freight in service units: 0.05 a unit x distance 1 x quantity / base price 1.
    const expected = shipments.reduce((total, shipment) => total + shipment.quantity * 0.05, 0);
    expect(owed(world, WORKSHOP)).toBeCloseTo(expected, 9);
    // Nothing was paid for freight at dispatch.
    expect(balance(world, "building", WORKSHOP, "freight-expense")).toBe(freightBefore);
    const owedUnits = owed(world, WORKSHOP);
    const carrierRevenueBefore = balance(world, "building", TRANSPORT_COMPANY, "sales-revenue");
    const day = runDay(world, scenario);
    const bought = purchasedValue(day.economy as unknown as ReturnType<typeof economyDay>, WORKSHOP, TRANSPORT_ID);
    expect(bought).toBeGreaterThan(0);
    expect(bought).toBeLessThanOrEqual(owedUnits * 1.06 + 1e-9);
    expect(balance(world, "building", WORKSHOP, "freight-expense") - freightBefore).toBeCloseTo(bought, 9);
    expect(balance(world, "building", TRANSPORT_COMPANY, "sales-revenue") - carrierRevenueBefore).toBeGreaterThanOrEqual(
      bought - 1e-9,
    );
    expect(systemAccounts(world)).toBe(0);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
  });

  test("with no transport services in the world, nothing is owed and the shipper keeps the money", () => {
    const scenario = freightScenario({ transport: false });
    const world = createEconomyWorld(scenario, { seed: SEED });
    const cashBefore = designatedCashTotal(world.finance);
    runDay(world, scenario);
    expect(world.trade.shipments.length).toBeGreaterThan(0);
    expect(world.trade.freightOwed.length).toBe(0);
    expect(balance(world, "building", WORKSHOP, "freight-expense")).toBe(0);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
  });

  test("freight owed round-trips a save, and the day is deterministic", () => {
    const run = (): { world: World; restoredHash: string } => {
      const scenario = freightScenario({ transport: true });
      const world = createEconomyWorld(scenario, { seed: SEED });
      runDay(world, scenario);
      expect(world.trade.freightOwed.length).toBeGreaterThan(0);
      const restored = deserializeWorld(serializeWorld(world));
      expect(restored.trade.freightOwed).toEqual(world.trade.freightOwed);
      runDay(world, scenario);
      runDay(restored, freightScenario({ transport: true }));
      return { world, restoredHash: hashWorld(restored) };
    };
    const first = run();
    const second = run();
    expect(first.restoredHash).toBe(hashWorld(first.world));
    expect(hashWorld(second.world)).toBe(hashWorld(first.world));
  });
});

describe("F1: military procurement buys armaments in the home market", () => {
  function recruit(world: World): void {
    applyMilitaryAction(
      world,
      {
        kind: "recruit-army",
        countryId: M5_COUNTRY_A,
        dayIndex: world.dayIndex,
        source: "player",
        provinceId: M5_REGION_A1,
        personnel: 500,
        equipmentUnits: 3,
      },
      world.dayIndex,
    );
  }

  test("with armaments in stock, the treasury pays the seller exactly and the lot shrinks", () => {
    const scenario = freightScenario({ transport: false, armaments: 10 });
    const world = createEconomyWorld(scenario, { seed: SEED });
    const cashBefore = designatedCashTotal(world.finance);
    const sellerBefore = balance(world, "building", A1_WAREHOUSE, "sales-revenue");
    const expenseBefore = balance(world, "country", M5_COUNTRY_A, "military-expense");
    recruit(world);
    const lot = lotRecords(world.markets[0]!.stockLots).find((entry) => entry.goodId === ARMAMENTS_ID);
    const price = world.markets[0]!.priceRUSD[ARMAMENTS_ID] ?? 0;
    const equipmentPrice = world.moneyCoefficients.equipmentPriceRUSD;
    // Three equipment units worth, at the posted price, out of a stock of 10.
    const quantity = (3 * equipmentPrice) / price;
    const bought = Math.min(10, quantity);
    expect(lot?.quantity ?? 0).toBeCloseTo(10 - bought, 9);
    expect(balance(world, "building", A1_WAREHOUSE, "sales-revenue") - sellerBefore).toBeCloseTo(bought * price, 6);
    const signing = 500 * world.moneyCoefficients.recruitmentCostPerSoldierRUSD;
    expect(balance(world, "country", M5_COUNTRY_A, "military-expense") - expenseBefore).toBeCloseTo(signing + bought * price, 6);
    expect(world.military.armies[0]?.equipmentUnits).toBe(3);
    expect(designatedCashTotal(world.finance)).toBeCloseTo(cashBefore, 6);
    assertValidWorld(world);
  });

  test("with no armaments, the treasury keeps the money and the army is raised as before", () => {
    const scenario = freightScenario({ transport: false });
    const world = createEconomyWorld(scenario, { seed: SEED });
    const expenseBefore = balance(world, "country", M5_COUNTRY_A, "military-expense");
    recruit(world);
    const signing = 500 * world.moneyCoefficients.recruitmentCostPerSoldierRUSD;
    expect(balance(world, "country", M5_COUNTRY_A, "military-expense") - expenseBefore).toBeCloseTo(signing, 6);
    expect(world.military.armies[0]?.equipmentUnits).toBe(3);
    expect(world.finance.postings.some((posting) => posting.transactionKind === "military-procurement")).toBe(false);
    assertValidWorld(world);
  });
});
