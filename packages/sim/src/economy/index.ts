/** Public M3/M4 economy contracts and validated state helpers. */

export * from "./types.js";
export * from "./constants.js";
export * from "./accounts.js";
export * from "./accountTable.js";
export * from "./lotList.js";
export * from "./dayScratch.js";
export * from "./currency.js";
export * from "./country.js";
export * from "./definitions.js";
export * from "./buildingJobs.js";
export * from "./inventory.js";
export * from "./accounting.js";
export * from "./validation.js";
export * from "./state.js";
export * from "./employment.js";
export * from "./production.js";
export * from "./agriculture.js";
export * from "./supplyResponse.js";
export * from "./utilisationRecord.js";
export * from "./spoilage.js";
export * from "./resourceState.js";
export * from "./resources.js";
export * from "./market.js";
export * from "./lotQuantity.js";
export * from "./settlement.js";
export * from "./migrationResult.js";
export * from "./aiState.js";
export * from "./ai.js";
export * from "./day.js";
export * from "./technology.js";
export * from "./labor.js";
export * from "./localWages.js";
export * from "./labourMarket.js";
export * from "./landIncome.js";
export * from "./labourInit.js";
export { cloneLabourMarketState, assertValidLabourMarketState, encodeLabourMarket, decodeLabourMarket, type SerializedLabourMarket } from "./labourState.js";
export * from "./reclassify.js";
export * from "./mobility.js";
export {
  assertValidTradePolicyState,
  shipmentFunding,
  assertValidTradeState,
  createTradePolicyState,
  createTradeState,
  freightCostPerUnit,
  isFirstCivilDayOfMonth,
  marketInfrastructureQuality,
  neutralTradePolicyState,
  routeCapacityRUSDPerDay,
  runTradeArrivals,
  runTradeDispatchPhase,
  transitDays,
  type TradeArrivalResult,
  type TradeCapacityUse,
  type TradeDispatchResult,
} from "./trade.js";
export {
  assertValidProvincePriceState,
  cloneProvincePriceState,
  createProvincePriceState,
  emptyProvincePriceState,
  provincePriceGoodIds,
  provincePriceReader,
  syncProvincePricesToMarkets,
  updateProvinceOfftake,
} from "./provincePrices.js";
export { clampToRange, producerOpeningHub, steppedPrice, stockFlowImbalance } from "./provincePriceRule.js";
export {
  assertValidProvinceGeography,
  carriageRateOf,
  CARRIAGE_ROUTE_NONE,
  CARRIAGE_ROUTE_OWN_MARKET,
  CARRIAGE_ROUTE_THROUGH_OTHERS,
  computeProvinceCarriage,
  INTERIM_CARRIAGE_RATES,
  type CarriageRates,
  type ProvinceCarriageTable,
} from "./carriage.js";
export {
  assertValidInfrastructureState,
  assertValidRailData,
  cloneInfrastructureState,
  createInfrastructureState,
  emptyInfrastructureState,
  linksFollowingInfrastructure,
  railCapacityTkmPerDay,
  railSignature,
} from "./infrastructure.js";
export { carriageTableFor } from "./provinceRound.js";
export {
  applyMonetaryPolicy,
  assertValidMonetaryState,
  assertValidPriceIndexState,
  authorityLiabilityRUSD,
  authorityReserveCoverMonths,
  authorityReservesRUSD,
  buildPriceIndexBasket,
  convertibilityState,
  createPriceIndexState,
  derivePriceIndexes,
  emptyMonetaryState,
  emptyPriceIndexState,
  externalCurrencyHoldingRUSD,
  isConvertibilitySuspended,
  managedRegimeEnabled,
  monetaryCurrencyForCountry,
  priceIndexCoverage,
  priceIndexInflation,
  runMonetaryPhase,
  validateMonetaryPolicy,
  type DerivedPriceIndexes,
  type MonetaryPhaseResult,
  type MonetaryPolicyInput,
  type MonetaryPolicyResult,
} from "./monetary.js";
/** D-140 / D-150: adopting and establishing currencies (player actions). */
export {
  adoptCurrencyEffect,
  applyAdoptCurrency,
  applyEstablishCurrency,
  validateAdoptCurrency,
  validateEstablishCurrency,
  type AdoptCurrencyEffect,
  type AdoptCurrencyInput,
  type EstablishCurrencyInput,
} from "./currencyActions.js";
/** D-140 / D-149: the mint window of metal-standard currencies. */
export {
  homeMetalPrice,
  issuerHomeMarketId,
  metalGoodId,
  mintPriceRUSDPerKg,
  mintStandingOffers,
  type MintFlow,
  type MintStandingOffer,
} from "./mint.js";
/**
 * M4b period close. Only the public close operation and its result type are
 * exported; the internal `period-close` posting helper stays module-private so
 * public callers cannot create arbitrary closing entries.
 */
export {
  closeFinancePeriod,
  compactFinanceHistory,
  governmentPeriodTotals,
  type FinanceCloseResult,
  type GovernmentPeriodTotals,
} from "./period.js";
export {
  postFinanceCorrection,
  type FinanceCorrectionRequest,
  type FinanceCorrectionResult,
} from "./corrections.js";
export {
  assertValidProfitDistributionPolicy,
  createProfitDistributionPolicy,
  runProfitDistributionPhase,
  type BuildingProfitAllocationResult,
  type ProfitDistributionResult,
} from "./profit.js";
export {
  createDebtPolicy,
  assertValidDebtPolicy,
  assertValidDebtContract,
  debtMaturityFor,
  debtOutstandingPrincipal,
} from "./debtPolicy.js";
export {
  issueGovernmentDebt,
  repayGovernmentDebt,
  validateDebtIssuance,
  validateDebtRepayment,
  runDebtPhase,
  type DebtContractResult,
  type DebtIssuanceInput,
  type DebtIssuanceResult,
  type DebtPhaseResult,
  type DebtRepaymentInput,
  type DebtRepaymentResult,
} from "./debt.js";
export {
  runBusinessTaxPhase,
  type BusinessTaxBuildingResult,
  type BusinessTaxCountryResult,
  type BusinessTaxPhaseResult,
} from "./businessTax.js";
export {
  runIndustrialSubsidyPhase,
  type IndustrialSubsidyBuildingResult,
  type IndustrialSubsidyCountryResult,
  type IndustrialSubsidyPhaseResult,
} from "./industrial.js";
export {
  setIndustrialPolicy,
  supportPublicEnterprise,
  validateIndustrialPolicyInput,
  validatePublicEnterpriseSupport,
  type PublicEnterpriseSupportInput,
} from "./industrialPolicy.js";
export {
  assertValidCountryPoliticsInput,
  assertValidPoliticsDefinitions,
  countryFranchise,
  countryPoliticsSummary,
  createCountryPoliticsState,
  createWorldPoliticsState,
  crisisPressure,
  effectiveTaxRateBounds,
  governmentStance,
  isFirstDayOfMonth,
  lawByKey,
  lawDefinition,
  lawSupport,
  regimeDefinition,
  refreshInstitution,
  refreshInterestGroups,
  runPoliticsDayStart,
  runUnrestPhase,
  taxCollectionEfficiency,
  constructionProgressFactor,
  productionStrikeFactor,
  type CountryPoliticsSummary,
} from "./politics.js";
export {
  lawEnactmentDuration,
  lawPrerequisitesMet,
  proposeLaw,
  setInstitutionFunding,
  validateInstitutionFunding,
  validateLawProposal,
  type InstitutionFundingResult,
  type LawProposalResult,
} from "./politicsActions.js";
export {
  cancelConstruction,
  hydroRoomPerDay,
  inheritedTechnique,
  runConstructionPhase,
  setConstructionPaused,
  startConstruction,
  validateConstructionCancel,
  validateConstructionPause,
  validateConstructionStart,
  type ConstructionPhaseResult,
  type ConstructionProjectInput,
  type ConstructionProjectResult,
  type ConstructionStartInput,
} from "./construction.js";
export {
  assertValidConstructionState,
  constructionCanProgress,
  constructionDailyWage,
  constructionIdleWorkers,
  constructionIdleWorkersAll,
  constructionIdleWorkersByBlock,
  constructionMaterialRemaining,
  constructionMaterialsProgress,
  constructionMaterialsReady,
  constructionPlannedJobs,
  constructionProjectIsLive,
  constructionProjectIsTerminal,
  constructionProjectProgress,
  constructionProjectRemaining,
  constructionWorkingCapital,
  dailyMaintenanceRUSDAtLevelOne,
  summarizeConstructionProject,
  type ConstructionProjectSummary,
} from "./constructionModel.js";
export {
  createReserveMeasure,
  expansionCostRUSD,
  openingProfitRuns,
  orderExpansions,
  runInvestmentMonth,
  runOpeningInvestment,
  updateProfitRuns,
  type InvestmentMonthResult,
} from "./investment.js";
export {
  runRefinanceMonth,
  workingCapitalCostPerDayRUSD,
  type RefinanceMonthResult,
  type RefinancedBuilding,
} from "./refinance.js";
export {
  accumulateBudgetMemo,
  addBudgetTotals,
  assertValidBudgetTotals,
  assertValidFinanceBudgetMemo,
  budgetTotalsFromMemo,
  emptyBudgetTotals,
  emptyFinanceBudgetMemo,
  readBudgetMemo,
} from "./budget.js";

export {
  activeWarBetween,
  applyMilitaryAction,
  areAtWar,
  armiesInProvince,
  armiesOfCountry,
  assertValidMilitaryState,
  controlledProvincesOf,
  countryById as militaryCountryById,
  createMilitaryState,
  emptyMilitaryState,
  militaryPeopleOutsideCivilian,
  militaryPersonnelTotal,
  recruitablePeople,
  provinceById as militaryProvinceById,
  provinceControllerCountryId,
  provinceSovereignCountryId,
  relationBetween,
  runMilitaryPhase,
  splitMilitaryCasualties,
  transferProvinceSovereignty,
  validateMilitaryAction,
  type AcceptPeaceInput,
  type DeclareWarInput,
  type DeployArmyInput,
  type MilitaryActionResult,
  type MilitaryBattleResult,
  type MilitaryPhaseResult,
  type MilitaryActionInput,
  type MilitaryPhaseOptions,
  type MilitaryValidation,
  type OfferPeaceInput,
  type RecruitArmyInput,
} from "./military.js";
export * from "./provinceTransfer.js";
export * from "./demographyFactors.js";
export * from "./demographyReport.js";
export * from "./householdDemand.js";
export * from "./demandDay.js";
