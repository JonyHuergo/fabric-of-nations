/**
 * Simulation-wide constants.
 *
 * All values here are binding limits or M1 defaults, not tuning coefficients.
 * Tuning coefficients belong in the future calibrated constants module and must
 * carry documented units in the milestone that introduces them.
 */

/**
 * Version of the simulation behavior. A save is only compatible with the same
 * version.
 *
 * M5 adds multi-province/multi-market state semantics, the country
 * `immigrationOpen` policy field, migration, and geographic labor access. M5a
 * adds the persisted profit-allocation policy and retained-profit accounts.
 * M6 adds the country-AI enable policy, fixed-size per-country AI state, and
 * validated player/AI fiscal-policy actions. E2 adds the extended fiscal
 * schedule/eligibility/business-tax/reserve policy, the public-budget memo, and
 * the debt issuance/repayment/debt-policy actions. E3 adds public-construction
 * projects, idle-labor hiring, construction capitalization, completion into
 * state-owned buildings, and E4 materials/procurement, sectoral subsidies, and
 * public-enterprise capital support. M9 adds per-country technology/research and
 * education state, the derived age-specific literacy array, and the validated
 * research/education actions. E5 adds vocational qualification/training and
 * public-health allocation state, training payroll/stipend, and the labor/health
 * policy actions. E6a adds per-country trade policy, market customs administration,
 * authored transport routes, in-transit consignments, freight/customs postings, and
 * the trade-policy action. M12a adds permanent provincial ownership, effective
 * control, claims and special-status state plus the deterministic ownership and
 * control mutations. P6 (0.30.0, D-153) adds the linear expenditure system of
 * households, smoothed income and prices, saving by stratum, and the dwelling stock
 * with its depreciation, crowding mortality and unrest. P7 (0.31.0, D-154) adds the
 * labour market: monthly wages per customs territory and profession with provincial
 * differentials and floors, staffing ceilings, institutions as employers, own-province
 * work, mobility and migration through a conserving reclassification with block
 * creation and retirement, urbanisation and the minimum wage's coverage and compliance.
 * The P7 close (0.32.0, D-165) adds one rule for lot remainders (no dust lots), servants
 * paid from the cash held before today's wages exactly, and an exact income-tax check;
 * later steps of that stage (the fibre good, data v16) keep this version.
 * Statecraft S1 (0.33.0): the money sink is closed (F1): upkeep, freight and military
 * procurement are purchases from producers; F2 to F7c keep this version.
 * Statecraft S1 F7f (0.34.0, plan §23, Q90 and Q93): the staffing ceiling follows the
 * profitability rule alone (F2's utilisation cap removed); F7e lands in this version too.
 * Statecraft S1 F4 (0.35.0, plan §30, Q112): private owners expand their profitable buildings.
 */
export const SIM_VERSION = "0.35.0";

/**
 * Version of the serialized world schema. M5 added `Country.immigrationOpen`;
 * M5a adds `World.profitDistribution` and building retained-profit accounts.
 * M6 adds `World.countryAI` and `Country.ai`. Batch 3 adds compacted monthly
 * summary fiscal totals and changes the canonical history retained (D-065).
 * Batch 4 adds debt history aggregates, welfare-request memos, and bounded debt
 * contract storage (D-066). M7a adds annual finance summaries, controlled
 * correction records, and their allocators (D-072). E2 adds the extended fiscal
 * policy, per-period and annual budget totals, business-tax accounts, and the
 * month-to-date budget memo (D-073). E3 adds the construction project queue,
 * work-in-progress/public-capital accounts, construction posting kinds, and the
 * construction budget memo fields (D-074). E4 adds construction material requirements,
 * per-country industrial policy, subsidy/support budget fields, and the new
 * industrial posting kinds (D-075). M8 adds country regime/laws/transitions/
 * interest-groups/institutions, provincial unrest/infrastructure, world politics
 * event state, and administration payroll accounts (D-076). M9 adds per-country
 * technology/research and education state, world technology enablement, the
 * age-specific literacy array, and education payroll accounts (D-077). E5 adds
 * per-country labor/training and health-share state, block qualification, the
 * training payroll/stipend posting kinds, and the labor/health law fields (D-078).
 * E6a adds `Market.customsCountryId`, `Country.trade`, `World.trade`, the freight/
 * customs posting kinds and account subtypes, and the customs fiscal total (D-079).
 * M12a adds `World.provinces`: the authoritative, mutable ownership, control,
 * claim and special-status record of every permanent geographical province.
 * Province geometry and definitions are static scenario content and are never
 * serialized (D-103).
 * P2 (schema 28, D-118/D-120) removes the simulation-region layer: `regions`
 * becomes `provinceEconomies` (one record per permanent province, with land and
 * urban share), blocks, buildings, projects and armies reference provinces,
 * countries and markets no longer store territory, and occupation lives only on
 * province control. Older saves are reported as incompatible, never migrated.
 * P2b (schema 29, D-135) adds the province wage table
 * (`ProvinceEconomy.wageRUSDPerYearByProfession`), the building technique factor
 * (`BuildingInstance.technique`) and the scenario money coefficients
 * (`World.moneyCoefficients`). Schema-28 worlds carry the pre-P2b money scale and
 * are reported as incompatible (D-120).
 * P3 (schema 30, D-141) adds `FinancePeriodSummary.closingValuations`, the month-end
 * valuations the display converts history with, and 1900 worlds carry sourced currency
 * valuations and adopted arrangements. Schema-29 worlds are reported as incompatible.
 * P4 (schema 31, D-142) adds the cause-driven demographic state of every block
 * (`urbanShare`, the fertility and child/adult mortality residuals and levels, lagged
 * child mortality and food sufficiency) and `World.demography`, the per-country
 * annual demographic record. Schema-30 worlds are reported as incompatible.
 * P5 (schema 32, D-143) adds `World.resources` (natural-resource deposits with their
 * extraction and discovery) and `FinancePeriodSummary.countryClosingBalances`, and keeps
 * the account-level trial balance on the latest monthly summary only. Schema-31 worlds
 * are reported as incompatible (D-139 §3).
 * P5b (schema 33, D-146) adds `BuildingInstance.depositId` (the deposit an extraction
 * building works), `ProvinceEconomy.absLatitudeDeg` (crop bands) and three
 * industrial-policy sectors (mining, energy, services). Schema-32 worlds are reported
 * as incompatible. `ProvinceEconomy.hydroPotentialMWhPerYear` (C-12) joined schema 33
 * before any release as an optional encoded field (absent = null), so schema-33 worlds
 * without hydro data encode as before.
 * P6 (schema 34, D-153) adds the demand and housing state: per block the smoothed
 * income, the dwellings and their 1900 references; per province the 1900 persons per
 * dwelling; per market the smoothed prices. They are encoded on every record of a
 * world that has them and on none otherwise. Schema-33 worlds are reported as
 * incompatible (D-120).
 * P7 (schema 35, D-154) adds `World.labourMarket` (territory wages, provincial
 * differentials and alternative incomes, staffing ceilings, institution assignments, the
 * block-id allocator, retired blocks and the monthly history). It is encoded only when
 * the labour market is enabled; legacy worlds encode as before. Schema-34 worlds are
 * reported as incompatible (D-120).
 * The P7 close (schema 36, D-169) adds each country's part of the monthly labour report
 * (`LabourMonthReport.countries`). Saves of earlier schemas are rejected, never migrated
 * (D-155).
 * Statecraft S1 (schema 37): `TradeState.freightOwed` (transport services owed by
 * shippers) and no system-reserve account (F1). Schema-36 saves are rejected.
 * Statecraft S1 F4 (schema 38, plan §30, Q112): construction projects carry a kind (public
 * or an owner's expansion) and their last day of progress; the construction state keeps the
 * private buildings' runs of profitable months and the expansions' history. Schema-37 saves
 * are rejected.
 * Statecraft S1 §41 (schema 39): each labour territory carries its wage curve's anchors (the
 * reference wage and unemployment rate by profession at the first monthly update, D4).
 * Schema-38 saves are rejected.
 * Statecraft S1 §45.15 (schema 40, O6 step 2): `World.provincePrices`, each province's price,
 * smoothed offtake and range edge of each storable good, written when enabled. Schema-39 saves
 * are rejected.
 * Statecraft S1 §45.25 (schema 41, N2): `World.infrastructure`, each province's railway route
 * length and road level, written when enabled. Schema-40 saves are rejected.
 */
export const WORLD_SCHEMA_VERSION = 41;

/** Version of the save envelope itself. */
export const SAVE_FORMAT_VERSION = 2;

/**
 * Content/data version. M4a-2/M4b/M4c add runtime state but ship no new
 * scenario data, so the data package version stays `m3-economy-v1`. M5 ships
 * additional historical scenario content but changes no existing definition or
 * scenario meaning, so the version remains stable (D-053). M5a adds a
 * scenario-provided policy and account role but does not change existing
 * definition/scenario meanings, so it also remains stable (D-056). M6 adds a
 * scenario-provided AI enable policy without changing existing definitions, so
 * it remains stable (D-058). E3 changes the authored building definitions (public
 * ownership permission and construction crew) and therefore bumps the content
 * version to `m3-economy-v4` (D-074). E4 adds an explicit building sector and
 * construction-material requirements, so it bumps the content version to
 * `m3-economy-v5` (D-075). M8 adds political content definitions and scenario
 * regime/law/funding state, so it bumps the content version to
 * `m3-economy-v6` (D-076). M9 adds technology content definitions, research and
 * education scenario inputs, an academics profession, and technology-gated
 * building definitions, so it bumps the content version to `m3-economy-v7`
 * (D-077). E5 adds health/minimum-wage/hours law definitions, so it bumps the
 * content version to `m3-economy-v8` (D-078). E6a adds authored market customs
 * administrations, transport routes, and per-good transport costs, so it bumps the
 * content version to `m3-economy-v11` (D-079). M11 replaces the playable world
 * content (1900 catalog, markets, provinces, populations) and changes the
 * scenario-level metadata contract; the existing definitions' meanings are
 * unchanged, but the world content is incompatible with v11 saves, so it bumps
 * the content version to `m3-economy-v12` (D-086/D-088). P5b replaces the eight goods
 * with the 57-good catalogue (goods, buildings, need items, two technologies), so it
 * bumps the content version to `m3-economy-v13` (D-146, D-148); P6 to `m3-economy-v14` (D-153);
 * P7 to `m3-economy-v15` (D-154); the P7 close (the fibre good, good 60) to `m3-economy-v16` (D-166);
 * Statecraft S1 to `m3-economy-v17` (F1: the whole upkeep bought as goods and services) and
 * `m3-economy-v18` (F7: the opening calibration, from F7a's textile chain on),
 * `m3-economy-v19` (plan §40.10, C23: every block's opening savings from its P7 income) and
 * `m3-economy-v20` (plan §41: the opening stock at the cover target, storage, route capacity,
 * physical maintenance, markets as price zones: a market for each large dependency, and the
 * opening's jobless relabelled to vacant jobs and family farms, O1),
 * `m3-economy-v21` (plan §45.12, O6 step 1: the province transport table, the true coast flag,
 * province links and market hubs, read as static geography), `m3-economy-v22` (plan §45.17,
 * O6 step 2's data: the authored hubs of the large markets, each link's carriage mode, and each
 * carried good's tonnes per unit), `m3-economy-v23` (plan §45.22, O6 step 4: where each good's
 * 1900 price was observed, at the producer or at a market), `m3-economy-v24` (plan §45.25, N2:
 * each province's 1900 railway route length, and land links that are rail where both provinces
 * have railway) and `m3-economy-v25` (plan §45.26, Q225 (b): rail only where both provinces have
 * railway at least half the link's length; China's lines placed by the 1899 Year-Book).
 */
export const DEFAULT_DATA_VERSION = "m3-economy-v25";

/** Scenario identifier used by a world created without an explicit scenario. */
export const DEFAULT_SCENARIO_ID = "m3-empty";

/** First campaign year. Day index 0 is 1900-01-01. */
export const CAMPAIGN_START_YEAR = 1900;

/** Boundary year. Day index 36,524 is 2000-01-01 and is never processed as a campaign day. */
export const CAMPAIGN_END_YEAR = 2000;

/** First valid day index, corresponding to 1900-01-01. */
export const CAMPAIGN_START_DAY_INDEX = 0;

/**
 * Terminal day index, corresponding to 2000-01-01.
 *
 * Derivation: 100 Gregorian years * 365 days + 24 leap days (1904..1996) = 36,524.
 * 1900 is not a leap year (divisible by 100, not 400) and 2000 is not reached as
 * a processed day because the boundary is exactly 2000-01-01.
 */
export const CAMPAIGN_TERMINAL_DAY_INDEX = 36_524;

/** Number of daily ticks in a complete campaign (indices 0 through 36,523). */
export const CAMPAIGN_TICKS = 36_524;

/** Number of valid day indices, including both the start and the terminal boundary. */
export const VALID_DAY_INDEX_COUNT = 36_525;

/** Maximum number of warning strings retained in diagnostics. */
export const MAX_RECENT_WARNINGS = 32;

/** Maximum accepted length of a random-draw purpose identifier. */
export const MAX_PURPOSE_LENGTH = 128;

/** Maximum accepted length of a scenario identifier. */
export const MAX_SCENARIO_ID_LENGTH = 128;

/** Maximum accepted length of one diagnostic warning. */
export const MAX_WARNING_LENGTH = 500;

/** Prefix used by the save integrity checksum. Non-cryptographic. */
export const SAVE_CHECKSUM_PREFIX = "fnv1a32:";

/**
 * Provisional inclusive bounds for a currency's RUSD valuation. These are
 * numerical safety bounds, not historically calibrated economics.
 */
export const CURRENCY_RATE_MIN = 1e-12;
export const CURRENCY_RATE_MAX = 1e12;

/**
 * Dimensionless relative tolerance for currency valuation and cross-rate
 * comparisons. Money comparisons use the RUSD money tolerance instead.
 */
export const CURRENCY_RATE_RELATIVE_TOLERANCE = 1e-12;

/** Reserved key for the RUSD unit of account; never a registered currency. */
export const RUSD_CURRENCY_KEY = "rusd";

/** Official full name of the RUSD reference unit of account. */
export const RUSD_UNIT_NAME = "Reference US Dollars";

/** Official abbreviation of the reference unit of account. */
export const RUSD_UNIT_ABBREVIATION = "RUSD";

/** Maximum accepted length of a registered currency key. */
export const MAX_CURRENCY_KEY_LENGTH = 32;

/** Maximum accepted length of a currency name. */
export const MAX_CURRENCY_NAME_LENGTH = 64;

/** Maximum accepted length of a country tag. */
export const MAX_COUNTRY_TAG_LENGTH = 8;

/** Maximum accepted length of a country name. */
export const MAX_COUNTRY_NAME_LENGTH = 128;

/** Maximum accepted length of an external issuer key. */
export const MAX_FOREIGN_ISSUER_KEY_LENGTH = 64;

/** Maximum number of permanent province definitions in a scenario. */
export const MAX_PROVINCES = 4096;

/** Maximum length of a province key (the stable non-numeric identifier). */
export const MAX_PROVINCE_KEY_LENGTH = 96;

/** Maximum length of a province historical or display name. */
export const MAX_PROVINCE_NAME_LENGTH = 128;

/** Maximum length of a province note or transfer reason. */
export const MAX_PROVINCE_NOTE_LENGTH = 500;

/** Maximum number of formal claimants recorded on one province. */
export const MAX_PROVINCE_CLAIMS = 16;

/** Maximum number of provincial change records retained for audit. */
export const MAX_PROVINCE_TRANSFERS = 512;
