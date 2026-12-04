/**
 * M3 economy contracts.
 *
 * Units:
 * - A TU is one standard recipe batch, not a daily rate.
 * - Throughput and capacity are TU/day.
 * - Recipe coefficients are physical units per TU.
 * - Staffing coefficients are workers per (TU/day), equivalently worker-days/TU.
 *
 * Runtime state is separate from static definitions. Static definitions are
 * loaded from the data package and passed explicitly through an economy scenario;
 * they are not serialized into `World`.
 */

import type { AccountTable } from "./accountTable.js";
import type { DepositInitialDef, ResourceKind } from "./resourceState.js";
import type { Day, Id, MoneyRUSD, Rate } from "../types.js";
import type { PopulationScenarioDef } from "../population/types.js";
import type { ProvinceScenarioInput } from "../provinces/types.js";

import type { LotList } from "./lotList.js";
export const GOOD_CATEGORIES = ["food", "raw", "industrial", "luxury", "service"] as const;
export type GoodCategory = (typeof GOOD_CATEGORIES)[number];

/**
 * P5b (D-146, plan §1): the eight catalogue headings goods are grouped under in the
 * market and production screens. Presentation only; no simulation rule reads it.
 */
export const GOOD_GROUPS = [
  "food-agriculture",
  "fibres-forest",
  "mining",
  "energy",
  "industrial-materials",
  "capital-equipment",
  "consumer-manufactures",
  "services",
] as const;
export type GoodGroup = (typeof GOOD_GROUPS)[number];

/** P5b: how a good's reference price was derived (D-146 C-6). */
export const PRICE_BASES = ["1900-wholesale", "1990-producer", "defined-unit"] as const;
export type PriceBasis = (typeof PRICE_BASES)[number];
/** S1 §45.22 (Q212): where a good's reference price was observed. */
export const PRICE_OBSERVATION_PLACES = ["producer", "market"] as const;
export type PriceObservedAt = (typeof PRICE_OBSERVATION_PLACES)[number];

export interface GoodDef {
  id: Id;
  key: string;
  name: string;
  category: GoodCategory;
  /** Nominal 1900 RUSD per physical unit. Provisional. */
  basePrice1900RUSD: MoneyRUSD;
  /** RUSD per physical unit. M3 single-market data uses 0. */
  transportCostPerUnit: MoneyRUSD;
  /** Responsiveness parameter. Not used by M3a; provisional. */
  priceElasticity: number;
  /**
   * S1 F2 (plan §11.3): share of a stock of this good lost each day, 0 ≤ r < 1,
   * dimensionless per day. A lot of Q loses Q(1 − (1 − r)^Δ) over Δ days, in a market
   * and in transit. 0 for goods that keep.
   */
  spoilageRatePerDay: Rate;
  /**
   * S1 F2 (plan §11.2): stock-cover target, days of the market's smoothed offtake.
   * Producers run as their margin allows while a market's stock is at most this many
   * days of offtake and stop at STOCK_COVER_STOP_MULTIPLE times it. Absent: no cover
   * rule (monetary metals, non-storable goods, the fixtures).
   */
  stockCoverTargetDays?: number;
  unitLabel: string;
  /** P5b: catalogue heading (presentation). Absent in the legacy definitions. */
  group?: GoodGroup;
  /**
   * P5b (D-146 A4): false for goods that cannot be held in stock (electricity,
   * services). They get no storage capacity, so output not used the same day is lost
   * as overflow, and producers buy them only from the same day's output (production
   * waves, `market.ts`). Absent means storable.
   */
  storable?: boolean;
  /** P5b: false for goods that are never shipped between markets. Absent means tradeable. */
  tradeable?: boolean;
  /**
   * S1 §45.16 (O6 step 2, Q201): tonnes carried per unit, ≥ 0, for carriage between a province
   * and its market's hub. Authored from the unit's definition, provisional. Absent for goods that
   * are never carried (not storable, or not tradeable: an infinite range) and in the fixtures.
   */
  tonnesPerUnit?: number;
  /**
   * P5b (C-15): a technology the shipping building's country must know before the
   * good can be shipped between markets (natural gas: pipelines). Absent or null: none.
   */
  tradeRequiresTechnologyId?: Id | null;
  /** P5b: how the reference price was derived (provenance; no simulation rule reads it). */
  priceBasis?: PriceBasis;
  /**
   * S1 §45.22 (O6 step 4, Q212): where the reference price was observed. "producer": a value at
   * the mine, the well or the works, so on the pooled opening the good opens from its producing
   * provinces (the hub at the market's 1900 price plus their carriage). "market" or absent: a
   * wholesale quotation at a central market, so it opens from the hub (Q210).
   */
  priceObservedAt?: PriceObservedAt;
  /**
   * P5b (D-149): a good whose opening price is its reference price in every market
   * (monetary gold and silver, arbitraged between mints), not the reference price x the
   * market's price level. Read by the scenario builders; absent means false.
   */
  internationalPrice?: boolean;
}

export const PROFESSION_STRATA = ["lower", "middle", "upper"] as const;
export type ProfessionStratum = (typeof PROFESSION_STRATA)[number];

export interface ProfessionDef {
  id: Id;
  key: string;
  name: string;
  stratum: ProfessionStratum;
  /** Eligible working-age participation rate, 0..1. Provisional. */
  participationRate: Rate;
  /** Minimum literacy required for this profession, 0..1. */
  qualificationLiteracy: Rate;
  /** Minimum wealth level required for this profession, 0..99. */
  qualificationWealthLevel: number;
  /** Nominal 1900 annual wage in RUSD. Provisional. */
  baseWage1900RUSDPerYear: MoneyRUSD;
  /** Training cost in RUSD. M3 has no training behavior. */
  trainingCostRUSD: MoneyRUSD;
  /** Labor productivity modifier; strictly positive and dimensionless. */
  laborProductivityModifier: number;
  /**
   * P7 (D-154): behaviour roles. Behaviour comes from roles, never from profession keys
   * (GDD §6.2). Absent in legacy definitions, which keep their key-based lookups.
   */
  roles?: ProfessionRole[];
  /** P7 (plan §5.3): entry gates of the profession; absent or empty means none. */
  gates?: ProfessionGate[];
  /** P7: legal entry. A closed profession takes no movers (exit only). Default open. */
  entry?: "open" | "closed";
  /** P7 (plan §3.2, §6.1): where the profession's people live. Default by job. */
  settlement?: ProfessionSettlement;
  /** P7 training course length in years (professions with the training gate). */
  courseLengthYears?: number;
  /** P7 capital a mover's household needs per person to enter (capital gate), RUSD. */
  entryCapitalRUSD?: MoneyRUSD;
}

/** P7 (D-154) behaviour roles of a profession. */
export const PROFESSION_ROLES = [
  "subsistence",
  "wage-labour",
  "owns-capital",
  "management",
  "research",
  "training",
  "owner-operator",
  "military-enlisted",
  "military-command",
  "education",
  "health",
  "technical",
  "administration",
  "clergy",
  "owns-land",
] as const;
export type ProfessionRole = (typeof PROFESSION_ROLES)[number];

/** P7 entry gates (plan §5.3). */
export const PROFESSION_GATES = ["literacy", "training", "capital", "law"] as const;
export type ProfessionGate = (typeof PROFESSION_GATES)[number];

/** P7 settlement of a profession's people (plan §3.2 last column). */
export const PROFESSION_SETTLEMENTS = ["rural", "urban", "by-job"] as const;
export type ProfessionSettlement = (typeof PROFESSION_SETTLEMENTS)[number];

/**
 * P7 (plan Q3, Q4): public institutions that employ staff. Each is staffed by the
 * professions holding the role of the same name.
 */
export const INSTITUTION_KINDS = ["administration", "health", "education", "research", "training"] as const;
export type InstitutionKind = (typeof INSTITUTION_KINDS)[number];

/** P7 (D-154): the labour-market configuration (required since D-155). */
export interface LabourMarketDefinitions {
  /**
   * Building definition keys whose jobs are domestic service (minimum-wage coverage,
   * plan §4.5). Farm employment is every job of an agriculture-sector building.
   */
  domesticServiceBuildingKeys: string[];
  /**
   * P7 (D-154, docs/P7_EMPLOYERS_PROPOSAL.md §4.1): households employing domestic servants.
   * Per province, the servants its households employ per eligible non-owner worker (the
   * census share of domestic servants in the occupied population of its territory),
   * dimensionless in [0, 1). Absent or empty: no household employment.
   */
  domesticServiceShares?: { provinceId: Id; share: number }[];
}

export interface GoodQuantityDef {
  goodId: Id;
  /** Physical units per standard throughput unit (TU). */
  quantityPerThroughputUnit: number;
}

export interface ProfessionJobDef {
  professionId: Id;
  /** Workers per unit of sustained TU/day capacity. */
  workersPerThroughputUnit: number;
}

export interface StorageCapacityDef {
  goodId: Id;
  /** Physical storage capacity in the good's units. */
  quantity: number;
}

/** Validated E4 building-sector taxonomy used by industrial policy. */
export const BUILDING_SECTORS = [
  "agriculture",
  "food-processing",
  "textiles",
  "manufacturing",
  "storage",
  // P5b (D-146 C-16): extraction, power and services get their own industrial-policy rows.
  "mining",
  "energy",
  "services",
] as const;
export type BuildingSector = (typeof BUILDING_SECTORS)[number];

/** One authored construction/commissioning material requirement. */
export interface ConstructionMaterialDef {
  goodId: Id;
  /** Physical units of the good required by the project. */
  quantity: number;
}

/**
 * P5b (D-146 A6, plan §4.6): a good a building buys to maintain its plant, per level
 * per day. Bought like an input (tier 5) and consumed whole; it does not limit
 * production. Its value at the 1900 reference price was taken out of the money upkeep.
 */
export interface MaintenanceInputDef {
  goodId: Id;
  /** Physical units per building level per day. */
  quantityPerLevelPerDay: number;
}

/**
 * P5b (D-146, plan §4.5, C-9): an input that raises output when present but does not
 * stop production when absent (fertiliser on farms). Output is multiplied by
 * `1 - outputElasticity + outputElasticity * fill`, fill = used / wanted in 0..1.
 */
export interface OptionalInputDef {
  goodId: Id;
  /** Physical units per standard throughput unit at full use. */
  quantityPerThroughputUnit: number;
  /** Share of output that depends on the input, (0, 1). Provisional. */
  outputElasticity: number;
}

export interface BuildingDef {
  id: Id;
  key: string;
  name: string;
  /** Reference capacity at level 1, condition 1, full staffing, productivity 1, TU/day. */
  referenceThroughputPerDayAtLevelOne: number;
  inputs: GoodQuantityDef[];
  outputs: GoodQuantityDef[];
  jobs: ProfessionJobDef[];
  /** Validated E4 sector classification used for industrial policy eligibility. */
  sector: BuildingSector;
  constructionCostRUSD: MoneyRUSD;
  /**
   * E3 maximum daily construction crew for this project type. The crew is hired
   * from idle eligible workers and paid their profession's base daily wage; the
   * project advances only as that gross payroll accumulates toward the cost.
   */
  constructionWorkers: number;
  /**
   * E4 materials/commissioning inputs bought from the provincial market and consumed
   * by construction. Empty for project types with no modeled material requirement.
   */
  constructionMaterials: ConstructionMaterialDef[];
  storageCapacityByGood: StorageCapacityDef[];
  /** M3 requires this list to be empty; provincial resource limits are deferred. */
  resourceRequirements: GoodQuantityDef[];
  requiredTechnologyId: Id | null;
  ownershipAllowed: ("private" | "state")[];
  isEssentialInfrastructure: boolean;
  /**
   * P5 (D-143 §1): the land this building farms. Its province's land of that kind is
   * shared among such buildings by level, and output follows the land-and-labour
   * production function (`economy/agriculture.ts`). Absent for buildings that use no
   * land and for the legacy (pre-P5) definitions.
   */
  landUse?: LandUse;
  /**
   * P5b (D-146, plan §4.2): the deposit kind this building extracts. Each instance is
   * tied to one discovered deposit of that kind in its province
   * (`BuildingInstance.depositId`); its first output is the extracted good, in the
   * deposit's unit, and depletion goes only through `extractFromDeposit`.
   */
  extracts?: ResourceKind;
  /** P5b: optional yield inputs (fertiliser). Absent: none. */
  optionalInputs?: OptionalInputDef[];
  /**
   * P5b (D-146 A6), S1 F1: the building's whole upkeep, bought per level per day as goods
   * and services in its own market by every operational building, staffed or not, and
   * booked as `upkeep-expense`. Its value at reference prices is the definition's
   * depreciation (the generator's `constructionCostRUSD × depreciation-rate / 365`).
   * A service (non-storable) is allowed only for a building that makes storable goods.
   * Absent: none.
   */
  maintenanceInputs?: MaintenanceInputDef[];
  /**
   * P5b (C-8): the highest absolute latitude, in degrees, of a province where this
   * building can work (crop bands). Absent: no limit. Checked against
   * `ProvinceEconomy.absLatitudeDeg` when both are present.
   */
  maxAbsLatitudeDeg?: number;
  /**
   * P5b (C-12): the building generates from its province's river flow. All such
   * buildings in a province together produce at most `HYDRO_TECHNICAL_SHARE` x
   * `ProvinceEconomy.hydroPotentialMWhPerYear` / `HYDRO_DAYS_PER_YEAR` of their single
   * output a day (a non-depleting cap, shared in building-id order); construction needs
   * room under that cap. Absent: no such limit.
   */
  usesHydroPotential?: true;
}

/** P5 (D-143): the land kinds a building can farm (HYDE 3.3 cropland and grazing land). */
export const LAND_USES = ["cropland", "pasture"] as const;
export type LandUse = (typeof LAND_USES)[number];

export interface EconomyDefinitions {
  dataVersion: string;
  scenarioId: string;
  goods: GoodDef[];
  professions: ProfessionDef[];
  buildings: BuildingDef[];
  /**
   * M8 validated political content. Omitted for legacy fixtures, which then have
   * `World.politics.enabled = false` and no M8 effects (D-076).
   */
  politics?: PoliticsDefinitions;
  /**
   * P7 (D-154): the labour-market configuration. D-155: required; every economy world
   * runs the labour market (the static-wage path of plan Q21(a) was removed).
   */
  labourMarket: LabourMarketDefinitions;
  /**
   * M9 validated technology content. Omitted for legacy fixtures, which then have
   * `World.technology.enabled = false` and no M9 effects (D-077).
   */
  technology?: TechnologyDefinitions;
  /**
   * S1 §45.12 (O6 step 1): static province geography for carriage (the true coast flag, the
   * links between provinces and each market's hub). Omitted for legacy fixtures, which then
   * have no carriage table.
   */
  geography?: ProvinceGeographyDefinitions;
}

/** S1 §45.17 (O6 step 2): how goods are carried along a province link. */
export const PROVINCE_LINK_MODES = ["rail", "cart", "sea"] as const;
export type ProvinceLinkMode = (typeof PROVINCE_LINK_MODES)[number];

/** S1 §45.12: a link between two neighbouring provinces, lower id first. */
export interface ProvinceLinkDef {
  readonly a: Id;
  readonly b: Id;
  /** Great-circle distance between the two provinces' places, km. */
  readonly km: number;
  /** "land": a shared border; "sea": coastwise shipping between coastal provinces of a market. */
  readonly kind: "land" | "sea";
  /**
   * S1 §45.17 (Q203): the carriage mode. A sea link is "sea"; a land link is "rail" where Q203
   * calls it rail-served (both provinces in Europe, or both in the United States on the American
   * continent; provisional until Q189's railway data), else "cart".
   */
  readonly mode: ProvinceLinkMode;
}

/** S1 §45.12: a market's hub, where its goods meet trade with other markets. */
export interface MarketHubDef {
  readonly marketId: Id;
  readonly provinceId: Id;
}

/** S1 §45.12 (O6 step 1): static province geography, generated by P2. */
export interface ProvinceGeographyDefinitions {
  /** Provinces whose border runs along the sea, ascending. */
  readonly coastalProvinceIds: readonly Id[];
  /** Links in ascending (a, b) order, a < b, each pair once. */
  readonly links: readonly ProvinceLinkDef[];
  /** One hub per market, ascending market id. */
  readonly hubs: readonly MarketHubDef[];
  /**
   * S1 §45.25 (N2): the opening railway route length of each province, km (N1's data), ascending
   * province id. Present: the world keeps an infrastructure state and its land links follow it.
   * Absent (the fixtures): no infrastructure state; links keep their data modes.
   */
  readonly railRouteKm?: readonly ProvinceRailDef[];
}

/** S1 §45.25 (N2): a province's opening railway route length, km (finite, ≥ 0). */
export interface ProvinceRailDef {
  readonly provinceId: Id;
  readonly km: number;
}

/**
 * S1 §45.25 (N2, schema 41): the transport infrastructure of each province. Rows are every
 * province of the world, ascending id. Plain data (typed arrays); changed only by construction
 * (N5). Disabled and empty in worlds whose geography carries no railway data.
 */
export interface ProvinceInfrastructureState {
  enabled: boolean;
  provinceIds: Id[];
  /** Railway route length, km, ≥ 0. Capacity is derived from it (`railCapacityTkmPerDay`). */
  railRouteKm: Float64Array;
  /** Road level, ≥ 1: level 1 is the cart road of 1900 (the cart rate). */
  roadLevel: Uint8Array;
}

export interface BuildingInstance {
  id: Id;
  definitionId: Id;
  provinceId: Id;
  level: number;
  condition: Rate;
  ownerKind: "private" | "state";
  /**
   * The owner's designated cash account: a pop-block household-cash account for
   * private ownership, or the owning country's treasury-cash account for state
   * ownership (M5a).
   */
  ownerAccountId: Id;
  builtOnDay: Day;
  operational: boolean;
  operatingCashAccountId: Id;
  /**
   * P2b technique factor (D-135): output per staffed throughput unit relative to the
   * definition, dimensionless and positive. It stands for the land, capital and
   * method embodied in this plant that the model does not yet represent (P5 land,
   * P10 investment replace it); 1 is the definition's reference technique. Fixed for
   * the life of the building.
   */
  technique: number;
  /**
   * P5b (D-146, plan §4.2): the deposit an extraction building works, or null for a
   * building that extracts nothing. Fixed for the life of the building.
   */
  depositId: Id | null;
  /**
   * P7 (D-154, R8): this building's own job mix, replacing the definition's jobs, or
   * null/absent for the definition's. Set by the 1900 generator from the territory's
   * census (clerk share, hired hands on peasant farms, the territory's farm profession);
   * the total workers per throughput unit equal the definition's. Fixed for the life of
   * the building.
   */
  jobMix?: readonly ProfessionJobDef[] | null;
}

/**
 * P2b (D-135) scenario money coefficients: the RUSD amounts that have no per-entity
 * home in the data (military costs and the per-unit funding benchmarks). They belong
 * to the scenario's money scale, so each scenario authors them with its sources; a
 * scenario without them uses DEFAULT_MONEY_COEFFICIENTS (the pre-P2b constants).
 * All values are RUSD and strictly positive.
 */
export interface MoneyCoefficients {
  /** M10 signing cost per recruited soldier, paid to the soldiers' households. */
  recruitmentCostPerSoldierRUSD: number;
  /** M10 price of one equipment unit (equips M10_SOLDIERS_PER_EQUIPMENT_UNIT soldiers). */
  equipmentPriceRUSD: number;
  /** M10 daily pay per soldier. */
  soldierDailyPayRUSD: number;
  /** M10 daily upkeep per equipment unit. */
  equipmentDailyUpkeepRUSD: number;
  /** M10 daily garrison procurement per occupying soldier. */
  garrisonCostPerSoldierPerDayRUSD: number;
  /** M8/E5 administration funding benchmark per inhabitant per year. */
  adminFundingPerCapitaPerYearRUSD: number;
  /** M9 education funding benchmark per academic staff member per year. */
  educationFundingPerStaffPerYearRUSD: number;
  /** E5 provider cost per academic instructor per year. */
  trainingInstructorCostPerYearRUSD: number;
}

export interface EmploymentAssignment {
  id: Id;
  popBlockId: Id;
  buildingInstanceId: Id;
  professionId: Id;
  workers: number;
}

export interface StockLot {
  goodId: Id;
  ownerBuildingId: Id;
  /** Physical units. */
  quantity: number;
}

/**
 * A market is a customs territory (D-119): one inventory and price pool with one
 * tariff authority. Its provinces are derived from `ProvinceEconomy.marketId`; its
 * member countries are the owners of those provinces.
 */
export interface Market {
  id: Id;
  /** RUSD per physical unit, indexed by good id. */
  priceRUSD: number[];
  /**
   * Sole authoritative inventory representation: D-159, a typed list in canonical
   * (good, owner) order (`economy/lotList.ts`).
   */
  stockLots: LotList;
  /**
   * P6 (D-153): market prices smoothed over DEMAND_PRICE_SMOOTHING_DAYS, RUSD per unit,
   * indexed by good id; what households read (plan Q15). Empty in worlds without a
   * demand system.
   */
  priceSmoothedRUSD: number[];
  /**
   * S1 F2 (plan §11.3): the market's offtake of each good smoothed over
   * OFFTAKE_SMOOTHING_DAYS, physical units a day, indexed by good id: what left its stock
   * for input use, household purchases, exports, construction and procurement. Read by the
   * producers' stock-cover rule. Empty until the end of the market's first day.
   */
  offtakeSmoothed: number[];
  /**
   * Administrator of the customs territory (D-119): the country whose tariff
   * schedule applies, or null in a countryless fixture. A shipment between two
   * markets is dutiable only when their administrations differ; intra-market pooled
   * allocation is never dutiable (D-079).
   */
  customsCountryId: Id | null;
}

/**
 * S1 §45.15 (O6 step 2): each province's price of each storable good, with its smoothed
 * offtake and the edge of its range the last update clamped it to. Rows are the provinces that
 * have a market, in ascending id (a provincial transfer moves no row); columns are the storable
 * goods in ascending id (non-storable goods keep one price per market, Q200). Saved (schema 40).
 * Disabled and empty in worlds without province geography (the fixtures).
 */
export interface ProvincePriceState {
  enabled: boolean;
  /** The rows: provinces with a market, strictly ascending. */
  provinceIds: Id[];
  /** The columns: storable goods, strictly ascending. */
  goodIds: Id[];
  /** RUSD per unit, row-major: priceRUSD[row × goodIds.length + column]; finite, > 0. */
  priceRUSD: Float64Array;
  /**
   * The province's offtake of each good smoothed over OFFTAKE_SMOOTHING_DAYS, units a day, the
   * same layout; finite, ≥ 0. Meaningful once `offtakeObserved` (the first market day sets it).
   */
  offtakeSmoothed: Float64Array;
  /** False until the end of the first market day that observed provincial offtake. */
  offtakeObserved: boolean;
  /**
   * Where the last price update left the price in its range [hub − carriage, hub + carriage]:
   * -1 at the lower edge, 0 inside, +1 at the upper edge. The next day's round reads it, so an
   * edge is exact without a tolerance (S1 §45.18).
   */
  edge: Int8Array;
}

export type FinancialAccountOwnerKind = "popBlock" | "building" | "country" | "system";

/**
 * Account categories determine the normal side and the balance constraint.
 * Asset and expense accounts are debit-normal; liability, equity, and revenue
 * accounts are credit-normal. Balances are stored in normal-side units.
 */
export const ACCOUNT_CATEGORIES = ["asset", "liability", "equity", "revenue", "expense"] as const;
export type AccountCategory = (typeof ACCOUNT_CATEGORIES)[number];

/**
 * Functional account roles. `CASH_SUBTYPES` in `accounts.ts` is the explicit
 * designated-cash set used by the aggregate cash-conservation invariant; it is
 * never "every asset account".
 */
export const ACCOUNT_SUBTYPES = [
  "household-cash",
  "operating-cash",
  "treasury-cash",
  "construction-in-progress",
  "public-capital",
  "owner-equity",
  "retained-profit",
  "wage-income",
  "sales-revenue",
  "income-tax-revenue",
  "business-tax-revenue",
  "subsidy-revenue",
  "welfare-income",
  "administration-income",
  "consumption-expense",
  "input-expense",
  "wage-expense",
  "upkeep-expense",
  "income-tax-expense",
  "business-tax-expense",
  "subsidy-expense",
  "welfare-expense",
  "administration-expense",
  "debt-liability",
  "interest-payable",
  "interest-expense",
  "bond-asset",
  "interest-receivable",
  "interest-income",
  "education-income",
  "education-expense",
  "training-income",
  "training-expense",
  "freight-expense",
  "customs-duty-expense",
  "customs-duty-revenue",
  "monetary-reserve-cash",
  "currency-liability",
  "monetary-equity",
  "external-cash",
  "external-currency-holding",
  "external-equity",
  "military-income",
  "military-expense",
  // D-140 / D-149: an authority's monetary metal (gold or silver), measured at the
  // metal's market price in the issuer's market; a non-cash asset.
  "monetary-metal-reserve",
] as const;
export type AccountSubtype = (typeof ACCOUNT_SUBTYPES)[number];

export interface FinancialAccount {
  id: Id;
  ownerKind: FinancialAccountOwnerKind;
  /** Null only for system accounts. */
  ownerId: Id | null;
  category: AccountCategory;
  subtype: AccountSubtype;
  /** Balance in normal-side units; non-negative except equity, which may be signed. */
  balanceRUSD: MoneyRUSD;
}

export type JournalSide = "debit" | "credit";

export interface JournalLine {
  accountId: Id;
  side: JournalSide;
  /** Strictly positive RUSD. */
  amountRUSD: MoneyRUSD;
}

/**
 * Internal transaction kinds available only to controlled close/correction
 * helpers. The public posting APIs reject them at type and runtime boundaries
 * (D-047, D-072). `correction` may change cash because it can reverse a prior
 * cash posting; its dedicated API validates the result instead of imposing the
 * normal cash-neutral rule.
 */
export const INTERNAL_TRANSACTION_KINDS = ["period-close", "correction"] as const;
export type InternalTransactionKind = (typeof INTERNAL_TRANSACTION_KINDS)[number];

/** Transaction kinds that must not change aggregate designated cash. */
export const CASH_NEUTRAL_TRANSACTION_KINDS = [
  "goods-purchase",
  "input-purchase",
  "wages",
  "upkeep",
  "income-tax",
  "welfare-transfer",
  "business-profit-tax",
  "construction-wage",
  "construction-capitalization",
  "construction-writeoff",
  "construction-working-capital",
  "construction-material-purchase",
  // S1 F4: an owner's expansion pays its workers and buys its materials from the owner's
  // household cash (owner equity debit: no private capital is booked, Q108).
  "expansion-wage",
  "expansion-material-purchase",
  "production-subsidy",
  "public-enterprise-capital-contribution",
  "administration-payroll",
  "migration-transfer",
  "profit-retention",
  "profit-distribution",
  "state-enterprise-remittance",
  "debt-issuance",
  "debt-principal-repayment",
  "interest-accrual",
  "interest-payment",
  "debt-default-writeoff",
  "owner-capital-injection",
  "period-close",
  "education-payroll",
  "training-payroll",
  "training-stipend",
  "trade-freight",
  "customs-duty",
  "monetary-reserve-contribution",
  "fx-issuance",
  "fx-redemption",
  "fx-revaluation",
  "military-pay",
  "military-procurement",
  // D-140 / D-149: the mint window. A purchase pays a seller building for metal taken
  // into the authority's reserve; a sale takes a dealer's cash for reserve metal; a
  // revaluation measures the reserve at the day's metal price.
  "mint-purchase",
  "mint-sale",
  "metal-revaluation",
  // P7 (D-154): a household pays its domestic servants (consumption of the employer,
  // wage income of the servants).
  "domestic-service",
] as const;

/**
 * Transaction kinds allowed to change aggregate designated cash. They are
 * registered so the partition is total, but their mechanisms are future-stage
 * work and posting them is rejected in M4a-1.
 */
export const CASH_CHANGING_TRANSACTION_KINDS = [
  "monetary-issuance",
  "monetary-redemption",
  "correction",
] as const;

export const TRANSACTION_KINDS = [
  ...CASH_NEUTRAL_TRANSACTION_KINDS,
  ...CASH_CHANGING_TRANSACTION_KINDS,
] as const;
/** Every registered transaction kind, including the internal close-only kind. */
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

/**
 * Kind accepted by the public posting APIs. `period-close` is excluded at the
 * type level, so a public caller cannot construct arbitrary closing entries.
 */
export type PublicTransactionKind = Exclude<TransactionKind, InternalTransactionKind>;

/** True when `value` is the internal close-only transaction kind. */
export function isInternalTransactionKind(value: string): value is InternalTransactionKind {
  return (INTERNAL_TRANSACTION_KINDS as readonly string[]).includes(value);
}

/** The public transaction kinds in registry order. */
export const PUBLIC_TRANSACTION_KINDS: readonly PublicTransactionKind[] = TRANSACTION_KINDS.filter(
  (kind): kind is PublicTransactionKind => !isInternalTransactionKind(kind),
);

/**
 * The four gross period flows reported by an M4b monthly summary. Each flow is
 * derived from its mapped expense subtype (D-047); `period-close` is excluded.
 */
export const FLOW_TRANSACTION_KINDS = [
  "goods-purchase",
  "input-purchase",
  "wages",
  "upkeep",
] as const;
export type FlowTransactionKind = (typeof FLOW_TRANSACTION_KINDS)[number];

export interface JournalPosting {
  id: number;
  dayIndex: Day;
  transactionKind: TransactionKind;
  lines: JournalLine[];
  sourceEntityId: Id | null;
  targetEntityId: Id | null;
}

/**
 * Provenance record for the atomically applied opening balances. It is a guard
 * and audit summary, not a duplicate of account balances.
 */
export interface OpeningBalanceRecord {
  /** Day the opening balances belong to; must equal `World.startDayIndex`. */
  dayIndex: Day;
  /** Number of accounts present when the opening balances were applied. */
  accountCount: number;
  /** FNV-1a checksum over the canonical sorted opening entries. */
  checksum: string;
}

/**
 * Immutable monthly finance summary captured immediately before a period close
 * (D-047, GDD §5.5).
 *
 * `accountTotals` is the pre-close trial balance keyed by decimal account id. It
 * contains only nonzero accounts and includes opening balance-sheet balances as
 * well as the period's revenue and expense. Those opening balances are not period
 * activity.
 *
 * `flowTotalsByKind` carries the four gross flows derived from the mapped expense
 * balances. Given zero revenue/expense opening balances, the semantic posting
 * matrix, nonnegative expense balances, and exact closing zeroing, each expense
 * balance measures gross activity for exactly one period.
 */
export interface FinancePeriodSummary {
  /** Inclusive first day of the period; `World.startDayIndex` for the first period. */
  periodStartDay: Day;
  /** Inclusive last day; always a civil month-end. */
  periodEndDay: Day;
  /**
   * Pre-close account trial balance. Nonempty for the most recent
   * `MAX_DETAILED_PERIOD_SUMMARIES`; empty for compacted summaries, which retain
   * `countryFiscalTotals` and `flowTotalsByKind` instead.
   */
  accountTotals: Record<Id, MoneyRUSD>;
  flowTotalsByKind: Record<FlowTransactionKind, MoneyRUSD>;
  /**
   * Per-country fiscal totals retained after account-level compaction (D-065).
   * Absent on detailed summaries. Exact values from the pre-close trial balance.
   * Read through `governmentPeriodTotals` by the country AI's observation and, from
   * S1 F3, by the institutions' means share (plan §12.3).
   */
  countryFiscalTotals?: Record<Id, FinancePeriodFiscalTotals>;
  /**
   * E2 per-country budget decomposition: requested/paid/shortfall, financing
   * movements, and the explicit unfinanced requirement. Exact period values,
   * retained on both detailed and compacted summaries.
   */
  countryBudgetTotals: Record<Id, FinancePeriodBudgetTotals>;
  /**
   * P3 (D-141): every specified currency valuation at the close, ascending currency id.
   * Reporting-only: the display converts the period's RUSD figures at these valuations;
   * no simulation decision reads them. Absent on summaries built without a world
   * (fixtures); retained through compaction.
   */
  closingValuations?: ClosingCurrencyValuation[];
  /**
   * P5 (D-143 §6): per-country closing balances (treasury cash, debt outstanding,
   * household cash of the country's blocks) taken at the close, ascending country id.
   * Reporting-only (the Ledger history); retained through compaction, so only the
   * latest summary needs the account-level trial balance. Absent on summaries built
   * without a world (fixtures).
   */
  countryClosingBalances?: ClosingCountryBalances[];
}

/** P5 (D-143 §6): one country's closing balances at a finance-period close, RUSD. */
export interface ClosingCountryBalances {
  readonly countryId: Id;
  readonly treasuryCashRUSD: MoneyRUSD;
  readonly debtOutstandingRUSD: MoneyRUSD;
  readonly householdCashRUSD: MoneyRUSD;
}

/** P3 (D-141): one currency's RUSD valuation at a finance-period close. */
export interface ClosingCurrencyValuation {
  readonly currencyId: Id;
  /** RUSD per one currency unit at the period end. */
  readonly rusdPerUnit: RusdPerCurrencyUnit;
}

/** Exact per-country fiscal totals retained in a period summary (D-047, E2). */
export interface FinancePeriodFiscalTotals {
  readonly incomeTaxRevenueRUSD: MoneyRUSD;
  /** E2 business-profit tax revenue collected through the treasury. */
  readonly businessTaxRevenueRUSD: MoneyRUSD;
  readonly welfareExpenseRUSD: MoneyRUSD;
  readonly interestExpenseRUSD: MoneyRUSD;
  /** E4 sectoral production-subsidy expense paid through the treasury. */
  readonly subsidyExpenseRUSD: MoneyRUSD;
  /**
   * M8 public-administration payroll paid through the treasury. Optional for
   * pre-M8 summaries/fixtures; absent means zero (D-076).
   */
  readonly administrationExpenseRUSD?: MoneyRUSD;
  /** M9 education/research payroll paid through the treasury. Optional pre-M9 = zero. */
  readonly educationExpenseRUSD?: MoneyRUSD;
  /** E5 training provider payroll and trainee stipend. Optional pre-E5 = zero. */
  readonly trainingExpenseRUSD?: MoneyRUSD;
  /** M10 military pay, equipment, and garrison procurement. Optional pre-M10 = zero. */
  readonly militaryExpenseRUSD?: MoneyRUSD;
  /** E6a customs duty actually collected on dutiable shipments. Optional pre-E6a = zero. */
  readonly customsDutyRevenueRUSD?: MoneyRUSD;
  /** Tax revenue minus welfare, interest, subsidy, administration, education, training, and customs is not subtracted (customs is revenue). */
  readonly netFiscalResultRUSD: MoneyRUSD;
}

/**
 * E2 budget decomposition retained per closed period (D-073).
 *
 * These amounts separate what was requested/assessed from what was actually paid
 * or collected, and separate deficit financing from revenue and expense:
 *
 * - `welfareRequestedRUSD` is the authorized daily budget share accumulated over
 *   the period, including any amount the treasury could not pay.
 * - `welfareShortfallRUSD` is the unpaid part. It is an unmet budget, never a
 *   liability, and `welfareRequested = welfarePaid + welfareShortfall` exactly
 *   (welfare paid is the period `welfareExpenseRUSD`).
 * - `businessTaxAssessedRUSD` is the period-end assessment; collected revenue is
 *   the period `businessTaxRevenueRUSD` and `businessTaxUncollectedRUSD` is the
 *   difference that exceeded a building's operating cash (no receivable is
 *   created).
 * - `debtIssuedRUSD` and `principalRepaidRUSD` are financing movements, not
 *   revenue or expense. `interestPaidRUSD` is the cash coupon/maturity payment,
 *   distinct from the accrued `interestExpenseRUSD`. `unfinancedRequirementRUSD`
 *   is the month-end financing requirement left unfunded by the creditor,
 *   ceiling, and contract-cap constraints.
 */
export interface FinancePeriodBudgetTotals {
  readonly welfareRequestedRUSD: MoneyRUSD;
  readonly welfareShortfallRUSD: MoneyRUSD;
  readonly businessTaxAssessedRUSD: MoneyRUSD;
  readonly businessTaxUncollectedRUSD: MoneyRUSD;
  readonly debtIssuedRUSD: MoneyRUSD;
  readonly principalRepaidRUSD: MoneyRUSD;
  readonly interestPaidRUSD: MoneyRUSD;
  readonly unfinancedRequirementRUSD: MoneyRUSD;
  /** E3 gross construction labor paid (capitalized, not an expense). */
  readonly constructionSpentRUSD: MoneyRUSD;
  /** E3 work-in-progress written off on cancellation. */
  readonly constructionWrittenOffRUSD: MoneyRUSD;
  /** E4 construction/commissioning materials purchased and capitalized. */
  readonly constructionMaterialsSpentRUSD: MoneyRUSD;
  /** E4 sectoral subsidy entitlement and unpaid shortfall. */
  readonly subsidyRequestedRUSD: MoneyRUSD;
  readonly subsidyShortfallRUSD: MoneyRUSD;
  /** E4 public-enterprise capital contributions (capital transfer, not expense). */
  readonly publicEnterpriseSupportRUSD: MoneyRUSD;
  /** M8 administration payroll requested/paid/shortfall. Optional pre-M8 = zero. */
  readonly administrationRequestedRUSD?: MoneyRUSD;
  readonly administrationShortfallRUSD?: MoneyRUSD;
  /** M9 education payroll requested/paid/shortfall. Optional pre-M9 = zero. */
  readonly educationRequestedRUSD?: MoneyRUSD;
  readonly educationShortfallRUSD?: MoneyRUSD;
  /** E5 training payroll+stipend requested/shortfall. Optional pre-E5 = zero. */
  readonly trainingRequestedRUSD?: MoneyRUSD;
  readonly trainingShortfallRUSD?: MoneyRUSD;
}

/**
 * E2 month-to-date budget memo accumulated by the daily fiscal phase, the
 * month-end business-profit tax phase, and the debt phase. It is moved into the
 * immutable period summary at the monthly close and reset. It is a reporting and
 * financing-requirement memo, not a liability.
 */
export interface FinanceBudgetMemo {
  readonly welfareRequestedRUSD: MoneyRUSD;
  readonly welfareShortfallRUSD: MoneyRUSD;
  readonly businessTaxAssessedRUSD: MoneyRUSD;
  readonly businessTaxUncollectedRUSD: MoneyRUSD;
  readonly debtIssuedRUSD: MoneyRUSD;
  readonly principalRepaidRUSD: MoneyRUSD;
  readonly interestPaidRUSD: MoneyRUSD;
  readonly unfinancedRequirementRUSD: MoneyRUSD;
  readonly constructionSpentRUSD: MoneyRUSD;
  readonly constructionWrittenOffRUSD: MoneyRUSD;
  readonly constructionMaterialsSpentRUSD: MoneyRUSD;
  readonly subsidyRequestedRUSD: MoneyRUSD;
  readonly subsidyShortfallRUSD: MoneyRUSD;
  readonly publicEnterpriseSupportRUSD: MoneyRUSD;
  /** M8 administration payroll requested/shortfall; optional pre-M8 = zero. */
  readonly administrationRequestedRUSD?: MoneyRUSD;
  readonly administrationShortfallRUSD?: MoneyRUSD;
  /** M9 education payroll requested/shortfall; optional pre-M9 = zero. */
  readonly educationRequestedRUSD?: MoneyRUSD;
  readonly educationShortfallRUSD?: MoneyRUSD;
  /** E5 training requested/shortfall; optional pre-E5 = zero. */
  readonly trainingRequestedRUSD?: MoneyRUSD;
  readonly trainingShortfallRUSD?: MoneyRUSD;
  /** Day of the most recent period-end business-tax assessment, if any. */
  readonly businessTaxAssessedDay: Day | null;
}

/** Year-end balance-sheet values retained by an annual summary. */
export interface AnnualClosingBalances {
  readonly treasuryCashRUSD: MoneyRUSD;
  /** Debt principal liability, excluding accrued interest payable. */
  readonly debtLiabilityRUSD: MoneyRUSD;
  readonly interestPayableRUSD: MoneyRUSD;
}

/**
 * Immutable annual finance summary created immediately after the December
 * monthly close. Flows are exact sums of that year's monthly summaries; balances
 * are year-end account balances. No account-level trial balance is retained.
 */
export interface AnnualFinanceSummary {
  /** Civil year covered; 1900..1999 for the shipped campaign. */
  year: number;
  /** Inclusive first processed day of the year (may be mid-year for a partial first year). */
  periodStartDay: Day;
  /** Inclusive last processed day, always 31 December. */
  periodEndDay: Day;
  /** True only when the year starts on 1 January in the campaign. */
  complete: boolean;
  /** Annual government flows per country. */
  fiscalTotals: Record<Id, FinancePeriodFiscalTotals>;
  /** Annual budget decomposition per country; exact sums of monthly values. */
  budgetTotals: Record<Id, FinancePeriodBudgetTotals>;
  /** Annual world-wide gross flows for the four M4b flow kinds. */
  flowTotalsByKind: Record<FlowTransactionKind, MoneyRUSD>;
  /** End-of-year balances per country. */
  closingBalances: Record<Id, AnnualClosingBalances>;
  /** Number of controlled correction records posted during the year. */
  correctionCount: number;
}

/**
 * Audited controlled correction/reversal posting. The new posting is the
 * authoritative accounting effect; monthly and annual summaries are never
 * rewritten. `lines` duplicates the posting for audit retention after the
 * bounded posting buffer evicts it.
 */
export interface FinanceCorrection {
  id: number;
  dayIndex: Day;
  postingId: number;
  originalPostingId: number;
  reason: string;
  lines: JournalLine[];
}

export interface FinanceState {
  /** D-158: the columnar account table (`accountTable.ts`); accounts as views via `listAccounts`. */
  accounts: AccountTable;
  /** Bounded recent audit buffer; never an unbounded transaction log. */
  postings: JournalPosting[];
  nextPostingId: number;
  /** Deterministic allocator for runtime/derived accounts. */
  nextAccountId: number;
  /** Null only when every account balance is zero (for example an empty world). */
  opening: OpeningBalanceRecord | null;
  /**
   * Closed monthly periods in ascending period-end order. M4b never compacts or
   * rewrites them; long-run finance history lives here, not in `postings`.
   */
  periodSummaries: FinancePeriodSummary[];
  /** Closed annual periods in ascending year order; bounded to the campaign. */
  annualSummaries: AnnualFinanceSummary[];
  /** Bounded controlled corrections, oldest first. */
  corrections: FinanceCorrection[];
  /** Deterministic allocator for correction records. */
  nextCorrectionId: number;
  /**
   * Bounded debt records: all active/arrears contracts plus the most recent
   * terminated contracts. Older terminated records are aggregated in
   * `debtHistory` (D-066).
   */
  debtContracts: DebtContract[];
  /** One bounded aggregate per issuer for compacted terminated contracts. */
  debtHistory: DebtHistoryAggregate[];
  /** Deterministic allocator for new debt contract ids. */
  nextContractId: number;
  /**
   * Month-to-date budget memo per country. This is a reporting and
   * financing-requirement memo, not a liability: unpaid welfare remains an unmet
   * budget and is never posted as a payable. Reset at monthly close after the
   * values are frozen into the period summary.
   */
  budgetMemosThisMonth: Record<Id, FinanceBudgetMemo>;
  /**
   * Inclusive last day of the most recently closed period, or null before the
   * first close. A published world requires `null` or `closedThroughDay <
   * dayIndex`; a staged close may temporarily equal `dayIndex`.
   */
  closedThroughDay: Day | null;
}

/**
 * RUSD-equivalent value of one unit of a currency.
 *
 * This is not a MoneyRUSD amount: its unit is RUSD per one currency unit.
 * The brand is compile-time only; serialized state remains a plain JSON number.
 * D-003 deliberately avoided branded numeric types for ordinary state, but this
 * value has distinct dimensions and the M4a-2 design review explicitly requires
 * dimensional separation. It is the narrow exception recorded in D-044.
 */
declare const rusdPerCurrencyUnitBrand: unique symbol;
export type RusdPerCurrencyUnit = number & {
  readonly [rusdPerCurrencyUnitBrand]: true;
};

/** Identity of the entity that issues a currency. */
export type CurrencyIssuer =
  | { kind: "country"; countryId: Id }
  | { kind: "foreign"; issuerKey: string }
  | { kind: "union"; unionKey: string };

export interface Currency {
  id: Id;
  /** Stable lower-case key; never `rusd` in any casing. */
  key: string;
  name: string;
  issuer: CurrencyIssuer;
}

/**
 * A country's domestic monetary arrangement. This is the sole authority for the
 * currency a country uses domestically; there is no top-level `Country.currencyId`.
 */
export type MonetaryArrangement =
  | { kind: "own"; currencyId: Id }
  | { kind: "adopted"; currencyId: Id }
  | { kind: "shared"; currencyId: Id; unionKey: string };

/**
 * M4c/E2 per-country fiscal policy state.
 *
 * Every field is provisional hard-bounded policy, not law-bounded: M8 taxation
 * and budget laws may later replace enacted values. All amounts are nominal RUSD
 * and all rates are dimensionless.
 *
 * - `incomeTaxRate` is a flat rate on the taxable part of wages actually
 *   received, withheld daily by the fiscal phase.
 * - `incomeTaxAllowanceRUSDPerYear` is a per-pop-block annual exemption,
 *   pro-rated by the civil year length and subtracted from the block's actual
 *   daily wage receipt before the rate applies.
 * - `welfareBudgetRUSDPerYear` is a requested annual expenditure target, paid
 *   daily as `budget / daysInYear(civil year)`; it is not a spendable pool.
 * - `welfareMaxWealthLevel` is the inclusive eligibility ceiling on the block
 *   wealth level (0..99). 99 reproduces universal eligibility.
 * - `businessProfitTaxRate` is assessed once per civil month-end on each taxed
 *   building's positive period net result.
 * - `reserveTargetRUSD` is a treasury liquidity floor, not a spendable pool: the
 *   daily welfare transfer may not draw treasury cash below it, and a player
 *   principal repayment may not take cash below it.
 */
export interface FiscalPolicy {
  incomeTaxRate: Rate;
  incomeTaxAllowanceRUSDPerYear: MoneyRUSD;
  welfareBudgetRUSDPerYear: MoneyRUSD;
  welfareMaxWealthLevel: number;
  businessProfitTaxRate: Rate;
  reserveTargetRUSD: MoneyRUSD;
}

/**
 * Scenario input for a fiscal policy. The M4c rate and welfare budget are
 * required for compatibility with existing authored content; E2 schedule,
 * eligibility, business-tax, and reserve fields default to their neutral values.
 */
export type FiscalPolicyInput = Pick<
  FiscalPolicy,
  "incomeTaxRate" | "welfareBudgetRUSDPerYear"
> &
  Partial<FiscalPolicy>;

/**
 * E4 industrial policy. `sectorSubsidyRates` is indexed by `BUILDING_SECTORS`
 * position and is an ad-valorem rate on verified daily gross output value at the
 * current market price. It is not a spendable pool: entitlement must be paid from
 * actual treasury cash and any shortfall is reported explicitly.
 */
export interface IndustrialPolicy {
  sectorSubsidyRates: Rate[];
}

export type IndustrialPolicyInput = Partial<IndustrialPolicy>;

/**
 * M5b provisional public-debt policy.
 *
 * When enabled, the country may issue debt to its designated simulated creditor
 * at each month-end to finance its accrued fiscal deficit, and may refinance
 * maturing principal. The creditor is an existing simulated country treasury or
 * pop-block household cash account; no bank, central bank, bond market, or
 * external investor pool is introduced. Creditor cash and the outstanding
 * principal ceiling are hard financing constraints. Rates, terms, and ceilings are
 * provisional, not calibrated.
 */
export interface DebtPolicy {
  enabled: boolean;
  creditorKind: "country" | "popBlock";
  creditorId: Id;
  /** Annual coupon rate on outstanding principal, 0..1. */
  annualCouponRate: Rate;
  /** Contract term in civil days, at least 1. */
  termDays: number;
  /** Maximum total outstanding principal, in RUSD. */
  maxOutstandingPrincipalRUSD: MoneyRUSD;
  refinanceOnMaturity: boolean;
  /** Days after first arrears before the remaining debt is written off. */
  arrearsGraceDays: number;
}

/**
 * Bounded aggregate of retired debt contracts (D-066). One record per issuer
 * preserves principal history after individual terminated contracts are compacted.
 */
export interface DebtHistoryAggregate {
  readonly issuerCountryId: Id;
  /** Fully repaid or refinanced contracts removed from retained detail. */
  readonly contractsRetired: number;
  /** Defaulted contracts removed from retained detail. */
  readonly contractsDefaulted: number;
  readonly principalIssuedRUSD: MoneyRUSD;
  readonly principalRepaidRUSD: MoneyRUSD;
  readonly principalWrittenOffRUSD: MoneyRUSD;
  readonly interestWrittenOffRUSD: MoneyRUSD;
}

/** M5b public-debt contract. Persisted in `FinanceState`. */
export interface DebtContract {
  id: Id;
  /** Contract schema version; M5b defines version 1. */
  contractVersion: 1;
  issuerCountryId: Id;
  holderKind: "country" | "popBlock";
  holderId: Id;
  principalRUSD: MoneyRUSD;
  outstandingPrincipalRUSD: MoneyRUSD;
  annualCouponRate: Rate;
  issueDay: Day;
  maturityDay: Day;
  /** Accrued but unpaid coupon interest. */
  accruedInterestRUSD: MoneyRUSD;
  status: "active" | "arrears" | "repaid" | "defaulted";
  arrearsSinceDay: Day | null;
}

/**
 * E3 construction project status.
 *
 * - `authorized`: accepted but not yet started; it never progresses on the day
 *   it was authorized.
 * - `active`: at least one worker was hired on the most recent construction day.
 * - `waiting`: no progress that day because funds or idle labor were unavailable.
 * - `paused`: player-suspended; no hiring or spending.
 * - `completed`: the asset exists and the full authorized cost was spent.
 * - `cancelled`: stopped by the player; remaining budget is not a liability and
 *   the spent work-in-progress was written off.
 */
export const CONSTRUCTION_PROJECT_STATUSES = [
  "authorized",
  "active",
  "waiting",
  "paused",
  "completed",
  "cancelled",
] as const;
export type ConstructionProjectStatus = (typeof CONSTRUCTION_PROJECT_STATUSES)[number];

/**
 * One project's purchased/delivered material requirement. The required quantity
 * is snapshotted at authorization; delivered quantity increases only through real
 * market purchases. Purchases are immediately delivered to the project and their
 * cost is capitalized into work-in-progress.
 */
export interface ConstructionProjectMaterial {
  goodId: Id;
  requiredQuantity: number;
  deliveredQuantity: number;
}

/**
 * S1 F4 (plan §30.4, Q105 to Q112): what a project builds. `public` is the E3 project of a
 * country, which creates a new state-owned building at level 1 and is paid from the treasury.
 * `expansion` is a private owner's: it raises its existing building (`buildingId`, set from
 * the start) by one level and is paid from that building's owner's household cash. The first
 * slice of S10's investment (S10 replaces the decision rule, `investment.ts`).
 */
export type ConstructionProjectKind = "public" | "expansion";

/**
 * One persisted construction project (E3 public projects; S1 F4 owners' expansions).
 *
 * `totalCostRUSD` is the building definition's construction **labor** cost
 * snapshot at authorization; construction advances by gross labor payroll until
 * `spentRUSD` reaches it. `materialsSpentRUSD` is the actual market cost of
 * materials purchased/delivered for the project, also capitalized in
 * work-in-progress. `workingCapitalRUSD` is the completion endowment target
 * (30 days of the building's daily upkeep), paid from treasury only to the extent
 * cash is available. Project ids are stable and queue order is ascending id.
 */
export interface ConstructionProject {
  id: Id;
  /** S1 F4: a country's public project or a private owner's expansion. */
  kind: ConstructionProjectKind;
  /** The country that owns the project's province (an expansion's hiring pool and tax). */
  countryId: Id;
  provinceId: Id;
  definitionId: Id;
  status: ConstructionProjectStatus;
  authorizedDay: Day;
  startedDay: Day | null;
  completedDay: Day | null;
  cancelledDay: Day | null;
  totalCostRUSD: MoneyRUSD;
  workingCapitalRUSD: MoneyRUSD;
  workingCapitalPaidRUSD: MoneyRUSD;
  /** Gross construction labor paid and capitalized. */
  spentRUSD: MoneyRUSD;
  /** Actual market purchases of construction/commissioning materials, capitalized. */
  materialsSpentRUSD: MoneyRUSD;
  /** Required and delivered material quantities, snapshotted at authorization. */
  materials: ConstructionProjectMaterial[];
  /** Workers hired on the most recent progress day (0 when waiting/paused). */
  lastWorkers: number;
  /** Why the most recent construction day made no progress, if it did not. */
  blockedReason: "labor" | "funds" | "materials" | null;
  /**
   * A public project's building, created on completion (null before); an expansion's
   * building, set when it is ordered.
   */
  buildingId: Id | null;
  /**
   * S1 F4: the last day on which the project bought materials or paid wages, or null before
   * the first. An expansion with no progress for `EXPANSION_ABANDON_DAYS` is abandoned (Q110).
   */
  lastProgressDay: Day | null;
}

/**
 * S1 F4 (plan §30.4 rule 1): a private building's current run of consecutive closed months
 * with a positive period net (after business tax), and the sum of those nets (RUSD). Ended by
 * a month at a loss or by the completion of its expansion.
 */
export interface ConstructionProfitRun {
  readonly buildingId: Id;
  readonly months: number;
  readonly netSumRUSD: MoneyRUSD;
}

/**
 * Bounded per-country aggregate of projects whose individual records were
 * compacted. It preserves counts and capital amounts without building ids.
 */
export interface ConstructionHistoryAggregate {
  readonly countryId: Id;
  readonly projectsCompleted: number;
  readonly projectsCancelled: number;
  readonly totalSpentRUSD: MoneyRUSD;
  readonly totalWrittenOffRUSD: MoneyRUSD;
  /** S1 F4: compacted expansions completed, abandoned, and the money spent on them (RUSD). */
  readonly expansionsCompleted: number;
  readonly expansionsAbandoned: number;
  readonly expansionSpentRUSD: MoneyRUSD;
}

/** Authoritative E3 construction state. */
export interface ConstructionState {
  /** Active/paused projects plus the most recent terminated records. */
  projects: ConstructionProject[];
  /** Bounded aggregate of compacted completed/cancelled projects. */
  history: ConstructionHistoryAggregate[];
  /** Deterministic allocator for project ids. */
  nextProjectId: Id;
  /** Deterministic allocator for completed-building ids. */
  nextBuildingId: Id;
  /**
   * S1 F4: the private buildings' runs of profitable months, ascending building id, only
   * runs of at least one month.
   */
  profitRuns: ConstructionProfitRun[];
}

/**
 * M6 country-AI goal identifiers.
 *
 * A goal persists in `CountryAIState.currentGoalId` until the next scheduled
 * evaluation changes the observed pressure, or the policy already matches the
 * goal's target. The identifiers are persisted and hashed, so their spelling is
 * part of the save contract.
 */
export const COUNTRY_AI_GOAL_IDS = [
  "maintain",
  "relieve-hardship",
  "restore-solvency",
] as const;
export type CountryAIGoalId = (typeof COUNTRY_AI_GOAL_IDS)[number];

/**
 * M6 persisted per-country AI state (GDD §5.6 `AIState`).
 *
 * The state is small and fixed-size: a schedule day, the current goal, the last
 * decision day, and a bounded diagnostic summary. It does not contain a
 * per-tick history or an unbounded action log. `lastActionSummary` is diagnostic
 * only and is never read as an authority for policy.
 */
export interface CountryAIState {
  /** Next day on which this country evaluates. */
  nextEvaluationDay: Day;
  /** Current persistent goal, or null before the first evaluation. */
  currentGoalId: CountryAIGoalId | null;
  /** Day of the most recent evaluation, or null before the first evaluation. */
  lastDecisionDay: Day | null;
  /** Bounded diagnostic summary of the most recently applied action. */
  lastActionSummary: string | null;
}

/**
 * M6 world-level country-AI enable policy. Disabled for legacy fixtures; the
 * M5 historical campaign enables it explicitly. This is a scenario-provided
 * policy, not a spendable resource.
 */
export interface CountryAIPolicy {
  enabled: boolean;
}

/**
 * M5a provisional profit-allocation policy.
 *
 * When enabled, each economic month-end after the M4b close reclassifies each
 * building's closed period net result into its `retained-profit` account and
 * distributes a fraction of positive retained profit. Private distributions go
 * to the designated owner household; state enterprises remit to the owning
 * country treasury. Both are capped by available operating cash. These rates are
 * provisional, not calibrated. Legacy M0–M5 fixtures default to disabled so
 * their accepted behavior is unchanged.
 */
export interface ProfitDistributionPolicy {
  enabled: boolean;
  /** Fraction of positive private retained profit distributed per month, 0..1. */
  privatePayoutRate: Rate;
  /** Fraction of positive state-enterprise retained profit remitted per month, 0..1. */
  stateRemittanceRate: Rate;
}

/**
 * M8 political definitions (GDD §9, D-076).
 *
 * These are validated static content. They are optional in `EconomyDefinitions`:
 * legacy M2–E4 fixtures carry no politics block and therefore no M8 behavior.
 */

/** The nine §9.2 law slots. Numeric ids are not slot ids; slots use these keys. */
export const LAW_SLOTS = [
  "suffrage",
  "taxation",
  "education",
  "health",
  "labor",
  "militaryService",
  "trade",
  "colonialPolicy",
  "currency",
] as const;
export type LawSlot = (typeof LAW_SLOTS)[number];

/** Slots with an implemented law option. Other slots are explicit deferrals. */
export const IMPLEMENTED_LAW_SLOTS: readonly LawSlot[] = [
  "suffrage",
  "taxation",
  "education",
  "health",
  "labor",
  "trade",
  "currency",
];

export const REGIME_KINDS = [
  "absolute-monarchy",
  "constitutional-monarchy",
  "republic",
] as const;
export type RegimeKind = (typeof REGIME_KINDS)[number];

export const INTEREST_GROUP_KEYS = [
  "aristocrats",
  "capitalists",
  "labor",
  "intelligentsia",
  "military",
  "bureaucrats",
  "rural",
] as const;
export type InterestGroupKey = (typeof INTEREST_GROUP_KEYS)[number];

export const CRISIS_STAGES = ["none", "unrest", "strike", "crisis", "revolution"] as const;
export type CrisisStage = (typeof CRISIS_STAGES)[number];

export const SUFFRAGE_KINDS = ["none", "property", "male", "universal"] as const;
export type SuffrageKind = (typeof SUFFRAGE_KINDS)[number];

export type TaxType = "incomeTax" | "businessProfitTax";

export interface LawTaxRateBound {
  taxType: TaxType;
  min: Rate;
  max: Rate;
}

export interface LawSuffrageRule {
  kind: SuffrageKind;
  /** Block wealth level at or above which a property-suffrage block is enfranchised. */
  propertyWealthLevel: number;
  /** Minimum voting age in completed years. */
  minAge: number;
}

/** One validated law definition. Ids are stable, positive, and slot-aware. */
export interface LawDef {
  id: Id;
  slot: LawSlot;
  key: string;
  name: string;
  description: string;
  /** Law ids that must already be enacted in their slots. */
  prerequisites: Id[];
  eligibleRegimes: RegimeKind[];
  /** Base enactment duration in civil days at institution quality 1. */
  enactmentDays: number;
  /** Statutory bounds applied to new fiscal actions and at enactment. */
  taxRateBounds: LawTaxRateBound[];
  /** Suffrage franchise definition for the suffrage slot, else null. */
  suffrage: LawSuffrageRule | null;
  /** Border access policy for the trade slot, else null. */
  borderPolicy: "open" | "closed" | null;
  /** Additive organisation for the labor group from the labor slot, otherwise 0. */
  laborOrganizationBonus: number;
  /** Additive grievance pressure from repression (0..1 scale), otherwise 0. */
  laborGrievance: number;
  /**
   * M9 education-slot attendance floor, 0..1. The effective floor is the
   * maximum with household attendance; actual attendance is still limited by
   * teaching capacity. Zero for every non-education law.
   */
  educationAttendanceFloor: Rate;
  /** M9 additive education-quality bonus, 0..1. Zero for non-education laws. */
  educationQualityBonus: Rate;
  /**
   * M9 technology prerequisites for this law. Every listed technology must be
   * researched by the country before the law is proposable.
   */
  requiredTechnologyIds: Id[];
  /**
   * E5 labor-slot full-time annual minimum wage floor in RUSD, or 0 when the law
   * imposes no floor. The daily obligation is the greater of the profession base
   * wage and this floor, prorated by the hours factor.
   */
  laborMinimumWageRUSDPerYear: MoneyRUSD;
  /**
   * P7 (plan §4.5): which employees the floor covers in a labour-market world. The
   * self-employed are never covered. Absent: farm employees and domestic service are
   * both covered (the E5 behaviour of flooring every wage obligation).
   */
  laborMinimumWageCoverage?: { farmEmployees: boolean; domesticService: boolean };
  /**
   * E5 labor-slot standard working week in hours, or 0 when the law does not set
   * one. The provisional 60-hour baseline scales capacity and wages; shorter weeks
   * reduce output and pay and modestly improve mortality.
   */
  laborHoursPerWeek: number;
  /**
   * E5 health-slot minimum public-health staff share of the administration clerk
   * base, 0..1, or 0 when the law sets no floor.
   */
  healthStaffFloor: Rate;
  /**
   * E6b currency-slot monetary regime backed by the law, or null when the law is not a
   * currency law. The managed regime is available only through an enacted law (D-080).
   */
  currencyRegime: MonetaryRegime | null;
  /** Administrative load subtracted from institution quality/law factor. */
  institutionLoad: Rate;
  /** Authored stance for each interest group, -1..1. */
  groupStance: Record<InterestGroupKey, number>;
}

export interface RegimeDef {
  kind: RegimeKind;
  name: string;
  electionsEnabled: boolean;
  electionTermYears: number;
  /** Default law id per slot (0 means no enacted law). */
  defaultLaws: Record<LawSlot, Id>;
}

export interface InterestGroupDef {
  key: InterestGroupKey;
  name: string;
  /** Share of each profession's population claimed by this group, 0..1. */
  membershipByProfessionKey: Record<string, number>;
  /** Base organisation before literacy/wealth/law modifiers, 0..1. */
  organizationBase: Rate;
}

export type ScriptedEventEffect =
  | { kind: "militancy-pressure"; amount: Rate }
  | { kind: "unrest-pressure"; amount: Rate }
  | { kind: "institution-disruption"; days: number; qualityPenalty: Rate };

export interface ScriptedEventDef {
  id: Id;
  key: string;
  name: string;
  description: string;
  /** Country tag, or null for every country in the world. */
  countryTag: string | null;
  trigger: { year: number; month: number; day: number };
  effects: ScriptedEventEffect[];
  /** Data provenance for the event content (not a runtime claim). */
  provenance: string;
}

export interface PoliticsDefinitions {
  dataVersion: string;
  regimes: RegimeDef[];
  interestGroups: InterestGroupDef[];
  laws: LawDef[];
  events: ScriptedEventDef[];
  /** Profession keys whose population staffs the state administration. */
  administrationProfessionKeys: string[];
}

/**
 * M9 technology era ordinal. Era 1 is the earliest; a prerequisite may not come
 * from a later era than the technology it enables.
 */
export const MIN_TECHNOLOGY_ERA = 1;
export const MAX_TECHNOLOGY_ERA = 6;
export type TechnologyEra = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * One validated technology effect (GDD §10.1, D-077).
 *
 * Building unlocks and law enables are declared on `BuildingDef.requiredTechnologyId`
 * and `LawDef.requiredTechnologyIds` so each has one source of truth; they are not
 * duplicated here. Military-capability effects belong to M10 and are not authored.
 */
export type TechnologyEffect =
  /**
   * Additive share applied to produced physical output for one building sector.
   * It increases output from the same executed throughput (and therefore the same
   * inputs); it is not a capacity or price modifier.
   */
  | { kind: "sector-productivity"; sector: BuildingSector; bonus: number }
  /** Multiplicative reduction of age/sex mortality (0..0.95). */
  | { kind: "mortality-reduction"; reduction: number }
  /** Additive education-quality term used by the literacy model (0..0.5). */
  | { kind: "education-effectiveness"; bonus: number }
  /**
   * P4 (D-142): share of the urban mortality penalty that sanitation knowledge can
   * remove (0..1, summed and capped at 1); realised through public-health service.
   */
  | { kind: "urban-sanitation"; coverage: number }
  /** P4 (D-142): fractional TFR reduction from contraceptive methods (0..0.6, summed and capped). */
  | { kind: "contraception"; reduction: number };

/** One validated technology definition. */
export interface TechnologyDef {
  id: Id;
  key: string;
  name: string;
  era: TechnologyEra;
  description: string;
  /** Technology ids that must already be researched. */
  prerequisites: Id[];
  /** Required research work in researcher-days. Provisional content, not calibrated. */
  researchWork: number;
  effects: TechnologyEffect[];
}

/** Validated M9 technology content. Optional for legacy M2–M8 fixtures. */
export interface TechnologyDefinitions {
  dataVersion: string;
  /** Six human-readable era names, indexed from era 1. */
  eraNames: string[];
  technologies: TechnologyDef[];
  /** Profession keys whose people staff teaching and research. */
  academicProfessionKeys: string[];
}

/** One completed research result. */
export interface ResearchedTechnology {
  technologyId: Id;
  completedDay: Day;
}

/** The single active research project. Work lives in `workByTechnology`. */
export interface ResearchProject {
  technologyId: Id;
  startedDay: Day;
}

/**
 * Authoritative per-country technology state (D-077).
 *
 * `researched` is ascending by technology id and bounded by the definition count.
 * `workByTechnology` holds project-specific accumulated researcher-days for
 * started, incomplete projects only; work is never transferred between projects.
 */
export interface CountryTechnologyState {
  researched: ResearchedTechnology[];
  activeProject: ResearchProject | null;
  workByTechnology: Record<Id, number>;
}

/**
 * Authoritative per-country education institution state (D-077).
 *
 * Only the player's funding target, research staff share, and reporting memo are
 * stored. Staffing, capacity, enrollment, attendance, quality, and derived
 * productivity/mortality/education factors are recomputed from authoritative
 * population, technology, law, and finance state.
 */
export interface EducationState {
  /** Annual RUSD education/research payroll target. */
  fundedAnnualRUSD: MoneyRUSD;
  /** Share of available academic workers assigned to research time, 0..1. */
  researchStaffShare: Rate;
  lastUpdateDay: Day | null;
  fundingRequestedMonthToDateRUSD: MoneyRUSD;
  fundingShortfallMonthToDateRUSD: MoneyRUSD;
}

/** Scenario input for one country's M9 technology and education state. */
export interface CountryTechnologyInput {
  /** Research technology keys that start completed. */
  researchedTechnologyKeys?: string[];
  educationFundingRUSDPerYear?: MoneyRUSD;
  researchStaffShare?: Rate;
}

/** World-level M9 policy. `enabled` is authoritative scenario state. */
export interface TechnologySystemState {
  enabled: boolean;
}

/** Derived/cached M8 interest-group state (GDD §5.5). */
export interface InterestGroupState {
  id: Id;
  key: InterestGroupKey;
  membershipPopulation: number;
  organization: Rate;
  influence: Rate;
  stanceByLaw: Record<Id, number>;
}

/** Derived/cached M8 institution state (GDD §5.5, D-076). */
export interface InstitutionState {
  fundedAnnualRUSD: MoneyRUSD;
  staffedByProfession: Record<Id, number>;
  serviceOutputIndex: number;
  quality: Rate;
  overload: Rate;
  /** First day after the most recent disruption, or null when undisturbed. */
  disruptionUntilDay: Day | null;
  /** Day of the most recent derivation, or null before world creation. */
  lastUpdateDay: Day | null;
  /** Month-to-date payroll request and unpaid shortfall (reporting memo). */
  fundingRequestedMonthToDateRUSD: MoneyRUSD;
  fundingShortfallMonthToDateRUSD: MoneyRUSD;
  /**
   * E5 share of the administration clerk base assigned to public health, 0..1.
   * Administration staffing is net of this share. Zero preserves M8 behaviour.
   */
  healthStaffShare: Rate;
}

/**
 * E5 labor/training policy and reporting memo.
 *
 * `trainingParticipation` is the authoritative monthly share of eligible
 * working-age people in part-time vocational training. It is set only by the
 * funded/staffed training service on the first civil day, not by time alone.
 */
export interface LaborPolicyState {
  /** Annual RUSD training provider payroll target. */
  trainingBudgetRUSDPerYear: MoneyRUSD;
  /** Immediate annual stipend per trainee; zero means no stipend. */
  trainingStipendPerTraineeRUSDPerYear: MoneyRUSD;
  /** Share of available academic staff time assigned to training, 0..1. */
  trainingStaffShare: Rate;
  /** Monthly training participation share of eligible working-age people, 0..1. */
  trainingParticipation: Rate;
  lastUpdateDay: Day | null;
  /** Month-to-date training request and unpaid shortfall (payroll + stipend). */
  trainingRequestedMonthToDateRUSD: MoneyRUSD;
  trainingShortfallMonthToDateRUSD: MoneyRUSD;
}

/** Scenario input for one country's E5 labor policy. */
export interface LaborPolicyInput {
  trainingBudgetRUSDPerYear?: MoneyRUSD;
  trainingStipendPerTraineeRUSDPerYear?: MoneyRUSD;
  trainingStaffShare?: Rate;
  healthStaffShare?: Rate;
}

/**
 * E6a per-country trade policy and month-to-date trade memo (D-079).
 *
 * Every array is indexed by good id and therefore bounded by the validated good
 * catalog. None is a spendable pool: `tariffRates` is an ad-valorem rate applied to
 * an actual dutiable shipment, `importQuotaQuantity` is a monthly physical quantity
 * ceiling with a deterministic month-to-date counter, and `exportRestricted` is a
 * per-good prohibition. The memo fields are reporting only and reset on the first
 * civil day of each month.
 */
export interface TradePolicyState {
  /** Ad-valorem import duty rate per good, 0..1, applied at the customs boundary. */
  tariffRates: Rate[];
  /** Monthly import quantity ceiling per good in physical units, or null for none. */
  importQuotaQuantity: (number | null)[];
  /** Month-to-date imported physical quantity per good. */
  importQuotaUsedQuantity: number[];
  /** Per-good prohibition on exports by this country's buildings. */
  exportRestricted: boolean[];
  /** Day of the most recent trade-policy change, or null before any change. */
  lastUpdateDay: Day | null;
  /** Month-to-date cargo value exported by this country's buildings. */
  exportsValueMonthToDateRUSD: MoneyRUSD;
  /** Month-to-date cargo value imported into this country's customs zone. */
  importsValueMonthToDateRUSD: MoneyRUSD;
  /** Month-to-date duty received as the importing administration. */
  dutyReceivedMonthToDateRUSD: MoneyRUSD;
  /** Month-to-date duty paid by this country's buildings as exporters. */
  dutyPaidMonthToDateRUSD: MoneyRUSD;
  /** Month-to-date freight paid by this country's buildings. */
  freightPaidMonthToDateRUSD: MoneyRUSD;
}

/** Scenario input for one country's E6a trade policy; omitted fields are neutral. */
export interface TradePolicyInput {
  tariffRates?: Rate[];
  importQuotaQuantity?: (number | null)[];
  exportRestricted?: boolean[];
}

/**
 * One authored, validated transport connection between two markets (D-079).
 *
 * `marketAId` is always the lower market id so the pair has one canonical identity.
 * Distance and base capacity are provisional sample content, not measurements. The
 * usable capacity is derived from these values and the two markets' infrastructure;
 * it is a daily flow limit, never accumulated.
 */
export interface TradeRoute {
  id: Id;
  marketAId: Id;
  marketBId: Id;
  /** Route distance in provisional distance units; transit days = ceil(distance). */
  distanceUnits: number;
  /** Unscaled daily cargo-value capacity in RUSD at infrastructure 1. */
  baseCapacityRUSDPerDay: MoneyRUSD;
}

/** Scenario input for one component route; ids are assigned deterministically. */
export interface TradeRouteInitialDef {
  marketAId: Id;
  marketBId: Id;
  distanceUnits: number;
  baseCapacityRUSDPerDay: MoneyRUSD;
}

/**
 * One in-transit consignment (D-079).
 *
 * The seller keeps ownership while the goods are in transit. The goods are not part
 * of any market's stock until arrival, so they are never double-counted. Freight and
 * duty were paid and posted at dispatch; `cargoValueRUSD` is the origin-price value
 * used for capacity, duty, and reporting.
 */
export interface TradeShipment {
  id: Id;
  goodId: Id;
  /** Physical units in transit. */
  quantity: number;
  sellerBuildingId: Id;
  originMarketId: Id;
  destinationMarketId: Id;
  originCountryId: Id | null;
  destinationCountryId: Id | null;
  dispatchDay: Day;
  arrivalDay: Day;
  cargoValueRUSD: MoneyRUSD;
  freightCostRUSD: MoneyRUSD;
  dutyRUSD: MoneyRUSD;
  dutyRate: Rate;
}

/** Why a would-be shipment did not happen. Diagnostic only, never an authority. */
export const TRADE_BLOCK_REASONS = [
  "stock",
  "capacity",
  "quota",
  "export-restricted",
  "margin",
  "funding",
  "fx-convertibility",
] as const;
export type TradeBlockReason = (typeof TRADE_BLOCK_REASONS)[number];

/** One bounded, deterministic blocked-shipment diagnostic. */
export interface TradeBlockedDiagnostic {
  originMarketId: Id;
  destinationMarketId: Id;
  goodId: Id;
  reason: TradeBlockReason;
}

/** Last processed day's trade outcome, retained for explanation. */
export interface TradeDayReport {
  dayIndex: Day;
  dispatchedShipments: number;
  freightPaidRUSD: MoneyRUSD;
  dutyPaidRUSD: MoneyRUSD;
  /** Freight/duty funded by the shipping building's owner as a capital injection. */
  ownerFundedRUSD: MoneyRUSD;
  arrivedShipments: number;
  /** Ascending (origin, destination, good, reason) order; bounded. */
  blocked: TradeBlockedDiagnostic[];
}

/** Authoritative E6a trade state. */
export interface TradeState {
  /** True only when the scenario authored at least one route. */
  enabled: boolean;
  /** Authored component routes, ascending id. */
  routes: TradeRoute[];
  /** Bounded in-transit consignments, ascending id. */
  shipments: TradeShipment[];
  /** Deterministic allocator for shipment ids. */
  nextShipmentId: Id;
  /**
   * Day of the most recent dispatch phase, used to reject a repeated dispatch for
   * the same day. `null` before the first processed day.
   */
  lastDispatchDay: Day | null;
  /** Last processed day's summary, or null before the first processed day. */
  lastDay: TradeDayReport | null;
  /**
   * S1 F1: transport services each shipper owes for the freight of its dispatches, in
   * service units, bought on the origin market's next market day and then cleared (the
   * part that could not be bought is cancelled; the money stays with the shipper).
   * Ascending building id, one entry per shipper, quantities finite and positive.
   */
  freightOwed: FreightOwed[];
}

/** S1 F1: one shipper's transport services owed for freight (service units). */
export interface FreightOwed {
  buildingId: Id;
  serviceUnits: number;
}

export interface ElectionResult {
  day: Day;
  eligiblePopulation: number;
  votesForGovernment: number;
  votesForOpposition: number;
  governmentVoteShare: Rate;
  turnoutShare: Rate;
  previousGovernmentGroupKey: InterestGroupKey;
  winnerGroupKey: InterestGroupKey;
}

export interface CrisisState {
  stage: CrisisStage;
  sinceDay: Day;
  /** Accumulated days at or above the pressure threshold (hysteretic). */
  pressureDays: number;
  lastRevolutionDay: Day | null;
}

export interface RegimeState {
  kind: RegimeKind;
  sinceDay: Day;
  governmentGroupKey: InterestGroupKey;
  nextElectionDay: Day | null;
  lastElectionDay: Day | null;
  lastElection: ElectionResult | null;
  crisis: CrisisState;
}

/** One in-flight law transition. Bounded to `MAX_LAW_TRANSITIONS_PER_COUNTRY`. */
export interface LawTransition {
  id: Id;
  slot: LawSlot;
  fromLawId: Id;
  toLawId: Id;
  proposedDay: Day;
  effectiveDay: Day;
  source: "player" | "ai" | "event";
  support: number;
}

/** A scheduled scripted M8 event. `definitionId` refers to the politics data. */
export interface ScheduledEvent {
  id: Id;
  definitionId: Id;
  key: string;
  countryId: Id;
  dueDay: Day;
  appliedDay: Day | null;
  status: "scheduled" | "applied" | "skipped";
  provenance: string;
}

/** Bounded M8 event/decision log entry (provenance, not a second authority). */
export interface PoliticsLogEntry {
  id: Id;
  day: Day;
  kind: "event" | "election" | "law" | "crisis" | "revolution" | "warning";
  countryId: Id | null;
  summary: string;
  provenance: string;
}

/** World-level M8 state. `enabled` is an authoritative scenario policy. */
export interface PoliticsState {
  enabled: boolean;
  eventQueue: ScheduledEvent[];
  eventLog: PoliticsLogEntry[];
  nextEventId: Id;
  nextLogId: Id;
}

/** Scenario input for one country's M8 political state. */
export interface CountryPoliticsInput {
  regimeKind: RegimeKind;
  governmentGroupKey?: InterestGroupKey;
  /** Law keys by slot; omitted slots use the regime default. */
  laws?: Partial<Record<LawSlot, string>>;
  institutionFundingRUSDPerYear?: MoneyRUSD;
}

export interface Country {
  id: Id;
  tag: string;
  name: string;
  monetary: MonetaryArrangement;
  /** The country's own designated `treasury-cash` account. */
  treasuryAccountId: Id;
  /** M4c provisional fiscal policy state. */
  fiscal: FiscalPolicy;
  /** E4 sectoral production-subsidy policy. */
  industrial: IndustrialPolicy;
  /** M5b provisional public-debt policy state. */
  debt: DebtPolicy;
  /** M6 persisted country-AI schedule and goal state. */
  ai: CountryAIState;
  /** M8 regime, elections, and crisis state. */
  regime: RegimeState;
  /** M8 enacted law id per slot; 0 means no implemented law in that slot. */
  laws: Record<LawSlot, Id>;
  /** M8 in-flight law transitions, ascending id, bounded. */
  lawTransitions: LawTransition[];
  /** M8 derived/cached interest groups, fixed seven keys. */
  interestGroups: InterestGroupState[];
  /** M8 derived/cached state administration. */
  institutions: InstitutionState;
  /** M9 per-country technology and research state. */
  technology: CountryTechnologyState;
  /** M9 per-country education institution policy and reporting memo. */
  education: EducationState;
  /** E5 per-country training policy and reporting memo. */
  labor: LaborPolicyState;
  /** E6a per-country trade policy, quota usage, and reporting memo. */
  trade: TradePolicyState;
  /**
   * M5: whether this country admits foreign residents and cross-border workers.
   *
   * The GDD requires international migration to be permitted by an open-border
   * law or event. M5 has no law system, so the scenario initialises this
   * provisional policy flag and nothing mutates it. Emigration is unrestricted
   * in M5 (recorded assumption, D-052). Internal migration does not use it.
   */
  immigrationOpen: boolean;
}

/**
 * Scenario input for one country. `treasuryAccountId` is declared so account
 * allocation is deterministic and cannot collide with other declared accounts;
 * `initialTreasuryCashRUSD` is applied once through the opening-balance record.
 */
export interface CountryInitialDef {
  id: Id;
  tag: string;
  name: string;
  monetary: MonetaryArrangement;
  /**
   * Provinces this country owns on the start day. The world records them as
   * `ProvinceOwnership` (D-118); the country itself stores no territory. With province
   * definitions, this must equal the provinces whose initial owner is this country.
   */
  provinceIds: Id[];
  treasuryAccountId: Id;
  initialTreasuryCashRUSD: MoneyRUSD;
  fiscal: FiscalPolicyInput;
  /** E4 industrial policy; omitted means all sector subsidy rates are zero. */
  industrial?: IndustrialPolicyInput;
  /** Defaults to disabled for M0–M5a fixtures. */
  debt?: DebtPolicy;
  /** Defaults to false for M4 fixtures that predate M5. */
  immigrationOpen?: boolean;
  /** M8 political state; omitted means the regime/definition defaults. */
  politics?: CountryPoliticsInput;
  /** M9 technology/education initial state; omitted means no researched techs and zero funding. */
  technology?: CountryTechnologyInput;
  /** E5 labor/health initial policy; omitted means neutral zero budgets/shares. */
  labor?: LaborPolicyInput;
  /** E6a trade policy; omitted means zero tariffs, no quota, no export restriction. */
  trade?: TradePolicyInput;
}

/**
 * Authoritative RUSD-relative valuation of one currency. `specified` carries
 * the value; `unavailable` explicitly records that no value is known and never
 * defaults to parity.
 */
export type CurrencyValuation =
  | {
      currencyId: Id;
      status: "specified";
      rusdPerUnit: RusdPerCurrencyUnit;
      setOnDay: Day;
      source: "scenario" | "policy" | "market";
    }
  | { currencyId: Id; status: "unavailable" };

/** E6b exchange-rate regimes. `pegged` is the default; `managed` requires a law. */
export const MONETARY_REGIMES = ["pegged", "managed"] as const;
export type MonetaryRegime = (typeof MONETARY_REGIMES)[number];

/**
 * D-140 / D-149: what backs a currency. A `gold` or `silver` currency is worth its legal
 * fine content at the metal's price in the issuer's market while it is convertible (the
 * mint window keeps the metal near the mint price while the reserve's cash or metal
 * lasts); a `paper` currency, or a suspended metal one, follows the E6b rules.
 */
export const MONETARY_STANDARDS = ["gold", "silver", "paper"] as const;
export type MonetaryStandard = (typeof MONETARY_STANDARDS)[number];

/**
 * E6b per-currency monetary-authority state (D-080).
 *
 * The authority is a reserve-backed currency board: it holds RUSD reserves, issues its
 * currency against them, and holds monetary equity. All balances are RUSD; the currency
 * itself is recorded as units and measured at the authoritative `CurrencyValuation`.
 * `currencyIssuedUnits` is authoritative; the liability and the external holding are its
 * RUSD measurement and are validated against `units × valuation`.
 */
export interface MonetaryCurrencyState {
  currencyId: Id;
  /** Simulated country that issues the currency, or null when no authority exists. */
  issuerCountryId: Id | null;
  regime: MonetaryRegime;
  /** Current policy parity in RUSD per currency unit; null until a parity is declared. */
  parityRusdPerUnit: RusdPerCurrencyUnit | null;
  /** The declared reference parity; managed valuations are bounded around it. */
  referenceParityRusdPerUnit: RusdPerCurrencyUnit | null;
  /** Currency units in circulation. */
  currencyIssuedUnits: number;
  /** True once the authority has been established and is operating. */
  active: boolean;
  /** Explicit account ids; null when the monetary system is disabled. */
  reserveAccountId: Id | null;
  liabilityAccountId: Id | null;
  equityAccountId: Id | null;
  externalCashAccountId: Id | null;
  externalCurrencyAccountId: Id | null;
  externalEquityAccountId: Id | null;
  /** Day of the most recent parity change, or null. */
  lastParityChangeDay: Day | null;
  /** Day the managed valuation rule last ran (idempotency marker). */
  lastManagedUpdateDay: Day | null;
  /** Day of the last completed-mouth capture (idempotency marker). */
  lastMonthEndDay: Day | null;
  /** Realized exports/imports of the most recently completed month, RUSD. */
  lastMonthExportsRUSD: MoneyRUSD;
  lastMonthImportsRUSD: MoneyRUSD;
  /** D-149: the standard; `paper` for every legacy or dormant authority. */
  standard: MonetaryStandard;
  /** D-149: legal fine metal per currency unit, grams; 0 for paper. */
  fineGramsPerUnit: number;
  /** D-149: monetary metal held by the authority, kg fine; a conserved physical stock. */
  metalReserveKg: number;
  /** D-149: the metal reserve's asset account; null for paper authorities. */
  metalReserveAccountId: Id | null;
  /** D-149: true while the mint window sells metal at the export point (convertible). */
  convertible: boolean;
  /** D-149: metal sold on the last day with a sale, kg (the resumption rule's scale). */
  lastMintSaleKg: number;
}

/** Authoritative E6b monetary-system state. */
export interface MonetaryState {
  /** True only when the scenario enables the monetary system. */
  enabled: boolean;
  /** One record per registered currency, ascending currency id. */
  currencies: MonetaryCurrencyState[];
  /** Last processed monetary phase day, or null before the first day. */
  lastUpdateDay: Day | null;
}

/** Scenario input for one currency's initial monetary-authority position. */
export interface MonetaryCurrencyInput {
  currencyId: Id;
  regime?: MonetaryRegime;
  /** Declared parity; defaults to the scenario's specified valuation. */
  parityRusdPerUnit?: number;
  /** Opening reserves capitalized by the issuing country's treasury. */
  reserveFundingRUSD?: MoneyRUSD;
  /** Opening currency units in circulation held by the external counterparty. */
  currencyIssuedUnits?: number;
  /** Opening RUSD cash of the external counterparty. Must cover its opening holding. */
  externalCashRUSD?: MoneyRUSD;
  /**
   * D-149: a metal standard. The opening circulation is then backed by the metal reserve
   * (measured at the metal's opening price) and the treasury's reserve funding, not by
   * external cash; `externalCashRUSD` must be absent.
   */
  standard?: MonetaryStandard;
  /** D-149: legal fine metal per unit, grams (required with a metal standard). */
  fineGramsPerUnit?: number;
  /** D-149: opening monetary metal, kg fine (required with a metal standard). */
  metalReserveKg?: number;
}

/** Scenario input for the E6b monetary system; omitted means disabled. */
export interface MonetarySystemInput {
  currencies?: MonetaryCurrencyInput[];
}

/** One fixed basket item of the E6b price index. */
export interface PriceIndexBasketItem {
  goodId: Id;
  /** Fixed base-quantity weight; dimensionless after normalization. */
  weight: number;
}

/** One market's base-period prices, captured at world creation. */
export interface PriceIndexBasePrices {
  marketId: Id;
  prices: number[];
}

/** One country's index value in an observation. */
export interface PriceIndexCountryValue {
  countryId: Id;
  value: number;
}

/** One bounded month-end price-index observation (base = 100 at world start). */
export interface PriceIndexObservation {
  year: number;
  month: number;
  dayIndex: Day;
  world: number;
  /** Ascending country id. */
  countries: PriceIndexCountryValue[];
}

/**
 * E6b price-index state (D-080): the fixed basket, the base-period prices, and at most
 * `MAX_PRICE_INDEX_OBSERVATIONS` month-end observations. Current index values are
 * derived from current prices and are not stored.
 */
export interface PriceIndexState {
  basket: PriceIndexBasketItem[];
  basePrices: PriceIndexBasePrices[];
  observations: PriceIndexObservation[];
  lastObservationDay: Day | null;
}

export interface BuildingInstanceInitialDef {  id: Id;
  definitionId: Id;
  provinceId: Id;
  level: number;
  condition: Rate;
  ownerKind: "private" | "state";
  ownerAccountId: Id;
  builtOnDay: Day;
  operational: boolean;
  operatingCashAccountId: Id;
  initialOperatingCashRUSD: MoneyRUSD;
  /** P2b technique factor; defaults to 1 (the definition's reference technique). */
  technique?: number;
  /** P5b: the deposit an extraction building works; defaults to null. */
  depositId?: Id | null;
  /** P7 (R8): the building's own job mix; defaults to the definition's jobs. */
  jobMix?: ProfessionJobDef[] | null;
}

export interface MarketInitialDef {
  id: Id;
  /** Provinces in this customs territory on the start day. */
  provinceIds: Id[];
  priceRUSD: number[];
  stockLots: StockLot[];
  /** Customs-territory administrator; omitted means the owner of the lowest province id. */
  customsCountryId?: Id | null;
}

export interface EmploymentAssignmentInitialDef {
  id: Id;
  popBlockId: Id;
  buildingInstanceId: Id;
  professionId: Id;
  workers: number;
}

/** M10 documented war justifications. No diplomatic-point resource exists. */
export const CASUS_BELLI = [
  "border-dispute",
  "trade-dispute",
  "alliance-obligation",
] as const;
export type CasusBelli = (typeof CASUS_BELLI)[number];

/** M10 supported peace terms. */
export const PEACE_TERMS = ["white-peace", "cede-occupied"] as const;
export type PeaceTermKind = (typeof PEACE_TERMS)[number];

/**
 * M10 bilateral diplomatic relation. `countryA < countryB` is canonical. An absent
 * pair has score 0 and no truce; only relations changed by an action are stored.
 */
export interface DiplomaticRelation {
  countryA: Id;
  countryB: Id;
  /** −100 (hostile) .. 100 (friendly), dimensionless. */
  score: Rate;
  truceUntilDay: Day | null;
}

/** M10 war between two countries. A pair has at most one active war. */
export interface WarState {
  id: Id;
  attackerCountryId: Id;
  defenderCountryId: Id;
  casusBelli: CasusBelli;
  startedDay: Day;
  endedDay: Day | null;
  /** Set on the peace that ended the war. */
  truceUntilDay: Day | null;
}

/** M10 pending peace offer. Only a belligerent may offer or accept. */
export interface PeaceOffer {
  id: Id;
  warId: Id;
  fromCountryId: Id;
  toCountryId: Id;
  terms: PeaceTermKind;
  proposedDay: Day;
}

/**
 * M10 army formation. People are drawn from pop blocks by recruitment and are no
 * longer civilians while serving; `deaths` and `captured` are cumulative and are
 * outside the roster. `wounded` people are outside the roster until they recover.
 */
export interface Army {
  id: Id;
  countryId: Id;
  provinceId: Id;
  /** Province the formation was raised in; retreat destination. */
  homeProvinceId: Id;
  personnel: number;
  equipmentUnits: number;
  /** 0..1 organization/cohesion. */
  organization: Rate;
  /** 0..1 supply status from the last paid upkeep. */
  supply: Rate;
  wounded: number;
  woundedReturnDay: Day | null;
  deaths: number;
  captured: number;
  /** Formation delay: no movement before this day. */
  readyDay: Day;
  destinationProvinceId: Id | null;
  arrivalDay: Day | null;
  lastBattleDay: Day | null;
}

/** Cumulative per-country military casualties and recoveries. */
export interface MilitaryCasualtyRecord {
  countryId: Id;
  deaths: number;
  woundedReturned: number;
  captured: number;
}

/**
 * M10 diplomacy and war state. Empty and disabled for worlds whose scenario omits
 * the military block (D-081). Province control lives on `ProvinceOwnership` (D-118).
 */
export interface MilitaryState {
  enabled: boolean;
  /** Ascending by id. */
  armies: Army[];
  wars: WarState[];
  relations: DiplomaticRelation[];
  peaceOffers: PeaceOffer[];
  /** One record per country that has fielded an army; ascending by country id. */
  casualties: MilitaryCasualtyRecord[];
  nextArmyId: Id;
  nextWarId: Id;
  nextOfferId: Id;
  /** Last day the military phase ran; the phase is idempotent per day. */
  lastPhaseDay: Day | null;
  /**
   * S1 F1: the armaments good that procurement buys in the home market (the catalogue's
   * `armaments`), fixed at world creation; null when the catalogue has none, in which
   * case nothing can be bought and the treasury keeps the money.
   */
  armamentsGoodId: Id | null;
}

/** Scenario input for one initial army. */
export interface MilitaryArmyInput {
  countryId: Id;
  provinceId: Id;
  personnel: number;
  equipmentUnits?: number;
  organization?: Rate;
  supply?: Rate;
}

/** Scenario input for one initial bilateral relation. */
export interface MilitaryRelationInput {
  countryA: Id;
  countryB: Id;
  score?: Rate;
}

/** M10 scenario input. Omitted means the military system is disabled. */
export interface MilitarySystemInput {
  armies?: readonly MilitaryArmyInput[];
  relations?: readonly MilitaryRelationInput[];
}

/**
 * M11 constitutional status of a 1900 polity. The value is static scenario
 * content, not mutable authoritative state; it is never transferred by warfare
 * or occupation (D-081).
 */
export const COUNTRY_STATUSES = [
  "independent",
  "personal-union",
  "autonomous-vassal",
  "dominion",
  "self-governing-colony",
  "protectorate",
  "colony",
  "occupation",
  "autonomous-province",
  "dependency",
] as const;
export type CountryStatus = (typeof COUNTRY_STATUSES)[number];

/** M11 static metadata for one simulation country. */
export interface CountryMetaDef {
  readonly countryId: Id;
  readonly historicalName: string;
  readonly status: CountryStatus;
  /** Sovereign country id; the country itself for an independent state. */
  readonly sovereignCountryId: Id;
  readonly capitalName: string;
  /** Player-facing name of the country's home territory (its non-dependent provinces). */
  readonly homeTerritoryName: string;
  readonly selectable: boolean;
  readonly population1900Estimate: number | null;
  readonly confidence: "low" | "medium" | "high";
  readonly notes: string;
}

/**
 * Static identity of one market (D-119; a price zone, S1 §41 P1). `kind` is `national` (one
 * country), `imperial` (a sovereign with its smaller colonies and protectorates), `shared` (a
 * customs union of several states) or `dependency` (a large dependency with its own market and
 * prices under its sovereign's customs administration). The member countries are the owners of
 * the market's provinces; `customsCountryId` is the administrator whose tariff schedule applies.
 */
export interface MarketMetaDef {
  readonly marketId: Id;
  readonly key: string;
  readonly name: string;
  readonly kind: "national" | "imperial" | "shared" | "dependency";
  readonly description: string;
  readonly customsCountryId: Id | null;
  /** Simulation countries owning provinces in this territory, ascending. */
  readonly memberCountryIds: readonly Id[];
}

/**
 * Static metadata of one dependent territory (D-118 §3): a set of provinces of its
 * sovereign with a colonial, protectorate or other dependent status. It is not a
 * separate entity in the world; it names and describes those provinces.
 */
export interface TerritoryMetaDef {
  readonly polityTag: string;
  /** Provinces of the territory, ascending; all owned by `sovereignCountryId` in 1900. */
  readonly provinceIds: readonly Id[];
  readonly historicalName: string;
  readonly status: CountryStatus;
  readonly sovereignCountryId: Id;
  readonly capitalName: string;
  readonly selectable: boolean;
  readonly confidence: "low" | "medium" | "high";
  readonly notes: string;
}

export interface EconomyScenarioDef {
  population: PopulationScenarioDef;
  definitions: EconomyDefinitions;
  buildingInstances: BuildingInstanceInitialDef[];
  markets: MarketInitialDef[];
  employment: EmploymentAssignmentInitialDef[];
  /** M4a-2 country identity plus M4c treasury/fiscal initial state. */
  countries?: CountryInitialDef[];
  /**
   * M11 static polity metadata. Optional so pre-M11 fixtures keep working.
   * These records are scenario content: they are not serialized with the world.
   */
  countryMeta?: CountryMetaDef[];
  marketMeta?: MarketMetaDef[];
  /** Dependent-territory metadata (D-118 §3). */
  territoryMeta?: TerritoryMetaDef[];
  /**
   * M12a permanent provincial geography and its initial political ownership.
   * Omitted for scenarios that predate M12a. Province geometry lives in the
   * app/data map bundle, never in the simulation; this is static content.
   */
  provinces?: ProvinceScenarioInput;
  currencies?: Currency[];
  currencyValuations?: CurrencyValuation[];
  /** M5a profit-allocation policy. Omitted means disabled defaults. */
  profitDistribution?: ProfitDistributionPolicy;
  /** M6 country-AI enable policy. Omitted means disabled defaults. */
  countryAI?: CountryAIPolicy;
  /**
   * E6a authored transport routes. Omitted or empty means trade is disabled and the
   * world keeps its pre-E6a behaviour (D-079).
   */
  tradeRoutes?: TradeRouteInitialDef[];
  /**
   * E6b monetary system. Omitted means disabled and the world keeps its pre-E6b
   * behaviour; the price index is still derived because it is pure measurement.
   */
  monetary?: MonetarySystemInput;
  /**
   * M10 diplomacy and warfare. Omitted means disabled and the world keeps its
   * pre-M10 behaviour (D-081).
   */
  military?: MilitarySystemInput;
  /**
   * Post-M7 player-control designation. The AI does not make fiscal decisions for
   * this country. Omitted or null means no designated player country (legacy
   * fixtures), and every country remains AI-eligible when the AI is enabled.
   */
  playerCountryId?: Id | null;
  /** P2b money coefficients (D-135); omitted means DEFAULT_MONEY_COEFFICIENTS. */
  moneyCoefficients?: MoneyCoefficients;
  /** P5 natural-resource deposits (D-143 §4); omitted means none. */
  deposits?: DepositInitialDef[];
}

/**
 * P7 (D-154, plan §4.1): the wage state of one customs territory (market). Arrays are
 * indexed by profession id and have one entry per profession definition.
 */
export interface LabourTerritoryState {
  marketId: Id;
  /** W_mp, the territory's reference wage, RUSD a year per worker. */
  referenceWageRUSDPerYear: number[];
  /** W_mp before the last monthly update (reporting the month's change). */
  previousReferenceWageRUSDPerYear: number[];
  /** The territory's consumer price index at the last update (1 at world creation). */
  priceIndexAtUpdate: number;
  /**
   * S1 §41 (D4): the wage curve's anchor, W⁰ by profession, RUSD a year: the reference wage at
   * the first monthly update. Empty until then.
   */
  anchorWageRUSDPerYear: number[];
  /** S1 §41 (D4): the unemployment rate u⁰ by profession at the same update. Empty until then. */
  anchorUnemploymentRate: number[];
}

/** P7 (plan §4.1, §4.2): the wage state of one province. */
export interface LabourProvinceState {
  provinceId: Id;
  /** d_rp, dimensionless, population-weighted mean 1 over the territory's provinces. */
  differential: number[];
  /**
   * The peasant alternative income a_r, RUSD a year per employed peasant, smoothed over
   * a year; 0 where the province has no peasant employment.
   */
  peasantAlternativeIncomeRUSDPerYear: number;
}

/** P7 (plan Q4): workers of one block employed by one public institution of a country. */
export interface InstitutionAssignment {
  id: Id;
  popBlockId: Id;
  countryId: Id;
  institution: InstitutionKind;
  workers: number;
}

/**
 * P7 (D-154, docs/P7_EMPLOYERS_PROPOSAL.md §4.1): servants of one block employed by a
 * household block of the same province. The employer pays the servants' wage from its
 * household cash; the service is the employer's consumption.
 */
export interface HouseholdAssignment {
  id: Id;
  employerBlockId: Id;
  popBlockId: Id;
  workers: number;
}

/** P7 (plan §4.3): a building's staffing ceiling, stored only where it is below 1. */
export interface StaffingCeiling {
  buildingId: Id;
  /** c in [0, 1). */
  ceiling: number;
}

/**
 * S1 F2 (plan §11.4, Q38): a building's utilisation shortfall since the last labour month,
 * Σ (1 − u) over the days it was held below its capacity by its margin or its stock cover,
 * days (0 < shortfall ≤ `LabourMarketState.utilisationDays`). The labour month reads the
 * mean utilisation ū = 1 − shortfall ÷ days.
 */
export interface UtilisationShortfall {
  buildingId: Id;
  shortfall: number;
}

/**
 * D-169 (P7 close, step 6): one country's part of a month's mobility and migration, by the
 * owner of the province where it happened when the phase ran (reporting only).
 */
export interface LabourCountryMonthReport {
  countryId: Id;
  /** People who changed profession inside a province of the country. */
  mobilityPeople: number;
  /** People who left a province of the country for another province, at home or abroad. */
  migrationOutPeople: number;
  /** People who arrived in a province of the country from another country. */
  immigrationPeople: number;
  blocksCreated: number;
  blocksRetired: number;
  /** Net people gained (positive) or lost per profession id in the country. */
  netByProfession: number[];
}

/** P7: one month's mobility and migration totals (bounded history, reporting only). */
export interface LabourMonthReport {
  dayIndex: Day;
  /** People who changed profession inside their province. */
  mobilityPeople: number;
  /** People who moved between provinces. */
  migrationPeople: number;
  blocksCreated: number;
  blocksRetired: number;
  /** Net people gained (positive) or lost per profession id, mobility and migration. */
  netByProfession: number[];
  /** D-169: the same month by country, ascending country id; a country with no movement is left out. */
  countries: LabourCountryMonthReport[];
}

/** P7 (D-154): the labour market. Disabled and empty only in worlds without an economy. */
export interface LabourMarketState {
  enabled: boolean;
  /** One per market, ascending market id. */
  territories: LabourTerritoryState[];
  /** One per province with a market, ascending province id. */
  provinces: LabourProvinceState[];
  /** Ascending id. */
  institutionEmployment: InstitutionAssignment[];
  nextInstitutionAssignmentId: Id;
  /** P7 (§4.1): households' servants, ascending id. */
  householdEmployment: HouseholdAssignment[];
  nextHouseholdAssignmentId: Id;
  /** Ascending building id; buildings at ceiling 1 are absent. */
  staffingCeilings: StaffingCeiling[];
  /** S1 F2 (Q38): market days since the last labour month, the denominator of ū. */
  utilisationDays: number;
  /** S1 F2 (Q38): ascending building id; buildings never held below capacity are absent. */
  utilisationShortfall: UtilisationShortfall[];
  /** Persisted allocator for blocks created by mobility and migration (plan §5.4). */
  nextPopBlockId: Id;
  /** Blocks removed by retirement; their accounts are kept for the ledger. Ascending. */
  retiredPopBlockIds: Id[];
  /** At most LABOUR_HISTORY_MONTHS reports, oldest first. */
  history: LabourMonthReport[];
}
