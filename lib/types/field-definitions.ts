// Field definitions for tracking required vs optional fields
// Based on MiCA regulation requirements
// Note: Some fields may have conditional requirements based on other field values
import type { SectionId } from './whitepaper'

export interface FieldDefinition {
  path: string
  required: boolean
  // For conditional fields, specify the condition
  condition?: {
    dependsOn: string // Path to the field this depends on
    when: unknown // Value that makes this field required
  }
}

// Helper to define fields more concisely
const req = (path: string): FieldDefinition => ({ path, required: true })
const opt = (path: string): FieldDefinition => ({ path, required: false })

// Conditional field helper - required when dependsOn field equals 'when' value
const condWhen = (
  path: string,
  dependsOn: string,
  when: unknown
): FieldDefinition => ({
  path,
  required: false, // Base requirement is false, evaluated dynamically
  condition: { dependsOn, when },
})

// General Info fields - all regulatory statements are required
export const GENERAL_INFO_FIELDS: FieldDefinition[] = [
  req('notificationDate'),
  req('responsiblePersonRole'),
  req('complianceStatement'),
  req('potentialRisksStatement'),
  req('compensationStatement'),
]

// Summary fields
export const SUMMARY_FIELDS: FieldDefinition[] = [
  req('warningStatement'),
  req('cryptoAssetCharacteristics'),
  opt('utilityTokenInfo'),
  req('keyOfferInfo'),
]

// Part A - Offeror fields
export const PART_A_FIELDS: FieldDefinition[] = [
  req('name'),
  req('legalForm'),
  req('registeredAddress.address'),
  req('registeredAddress.country'),
  opt('registeredAddress.subdivision'),
  opt('headOffice.address'),
  opt('headOffice.country'),
  opt('headOffice.subdivision'),
  req('registrationDate'),
  req('legalEntityIdentifier'),
  opt('nationalIdentifier'),
  req('contactPhone'),
  req('emailAddress'),
  opt('responseTimeDays'),
  opt('parentCompany'),
  req('businessActivity'),
  opt('parentCompanyBusinessActivity'),
  opt('newlyEstablished'),
  opt('financialConditionThreeYears'),
  opt('financialConditionSinceRegistration'),
]

// Management body member fields (per member) - all required
export const MANAGEMENT_MEMBER_FIELDS: FieldDefinition[] = [
  req('identity'),
  req('businessAddress'),
  req('function'),
]

// Part B - Issuer fields
export const PART_B_FIELDS: FieldDefinition[] = [
  req('isDifferentFromOfferor'),
  // These become required when issuer is different from offeror
  condWhen('name', 'isDifferentFromOfferor', true),
  condWhen('legalForm', 'isDifferentFromOfferor', true),
  condWhen('registeredAddress.address', 'isDifferentFromOfferor', true),
  condWhen('registeredAddress.country', 'isDifferentFromOfferor', true),
  opt('registeredAddress.subdivision'),
  opt('headOffice.address'),
  opt('headOffice.country'),
  opt('headOffice.subdivision'),
  condWhen('registrationDate', 'isDifferentFromOfferor', true),
  condWhen('legalEntityIdentifier', 'isDifferentFromOfferor', true),
  opt('nationalIdentifier'),
  opt('parentCompany'),
  condWhen('businessActivity', 'isDifferentFromOfferor', true),
  opt('parentCompanyBusinessActivity'),
]

// Part C - Trading platform operator fields (conditionally required when applicable)
export const PART_C_FIELDS: FieldDefinition[] = [
  req('isApplicable'),
  condWhen('name', 'isApplicable', true),
  condWhen('legalForm', 'isApplicable', true),
  condWhen('registeredAddress.address', 'isApplicable', true),
  condWhen('registeredAddress.country', 'isApplicable', true),
  opt('registeredAddress.subdivision'),
  opt('headOffice.address'),
  opt('headOffice.country'),
  opt('headOffice.subdivision'),
  condWhen('registrationDate', 'isApplicable', true),
  condWhen('legalEntityIdentifier', 'isApplicable', true),
  opt('nationalIdentifier'),
  opt('parentCompany'),
  condWhen('reasonForPreparation', 'isApplicable', true),
  condWhen('operatorBusinessActivity', 'isApplicable', true),
  opt('parentCompanyBusinessActivity'),
  opt('otherPersonsDrawingWhitepaper'),
  opt('reasonForOtherPersonsDrawing'),
]

// Part D - Token project fields
export const PART_D_FIELDS: FieldDefinition[] = [
  req('projectName'),
  req('cryptoAssetName'),
  req('abbreviation'),
  req('projectDescription'),
  opt('utilityTokenClassification'),
  opt('keyFeaturesForUtility'),
  req('pastMilestones'),
  req('futureMilestones'),
  req('resourceAllocation'),
  req('plannedUseOfFunds'),
]

// Project person fields (per person)
export const PROJECT_PERSON_FIELDS: FieldDefinition[] = [
  req('type'),
  req('name'),
  req('businessAddress'),
  opt('domicile'),
]

// Part E - Public offer fields
export const PART_E_FIELDS: FieldDefinition[] = [
  req('publicOfferingType'),
  req('reasonsForOffer'),
  opt('fundraisingTargetCurrency'),
  opt('fundraisingTargetCurrencyCode'),
  opt('fundraisingTargetUnits'),
  opt('fundraisingTargetTokenId'),
  opt('minSubscriptionCurrency'),
  opt('minSubscriptionCurrencyCode'),
  opt('minSubscriptionUnits'),
  opt('minSubscriptionTokenId'),
  opt('maxSubscriptionCurrency'),
  opt('maxSubscriptionCurrencyCode'),
  opt('maxSubscriptionUnits'),
  opt('maxSubscriptionTokenId'),
  opt('oversubscriptionAcceptance'),
  opt('oversubscriptionAllocation'),
  req('issuePrice'),
  req('issuePriceCurrency'),
  opt('issuePriceOtherToken'),
  opt('subscriptionFeeCurrency'),
  opt('subscriptionFeeCurrencyCode'),
  opt('subscriptionFeeUnits'),
  opt('subscriptionFeeTokenId'),
  req('priceMethod'),
  req('totalOfferedTokens'),
  req('targetedHolders'),
  opt('holderRestrictions'),
  req('reimbursementNotice'),
  opt('refundMechanism'),
  opt('refundTimeline'),
  opt('offerPhases'),
  opt('earlyPurchaseDiscount'),
  req('timeLimitedOffer'),
  // Required when offer is time limited
  condWhen('subscriptionPeriodStart', 'timeLimitedOffer', true),
  condWhen('subscriptionPeriodEnd', 'timeLimitedOffer', true),
  req('safeguardingArrangements'),
  req('paymentMethods'),
  opt('reimbursementMethods'),
  req('rightOfWithdrawal'),
  req('transferOfTokens'),
  opt('transferSchedule'),
  opt('purchaserRequirements'),
  opt('caspName'),
  opt('caspIdentifier'),
  opt('placementForm'),
  opt('tradingPlatformName'),
  opt('tradingPlatformMIC'),
  opt('tradingPlatformAccess'),
  req('involvedCosts'),
  opt('offerExpenses'),
  req('conflictsOfInterest'),
  req('applicableLaw'),
  req('competentCourt'),
]

// Part F - Token information fields
export const PART_F_FIELDS: FieldDefinition[] = [
  req('cryptoAssetType'),
  req('tokenFunctionality'),
  opt('plannedFunctionalities'),
  req('whitepaperType'),
  opt('submissionType'),
  req('tokenCharacteristics'),
  req('commercialName'),
  req('issuerWebsite'),
  req('startingDate'),
  req('publicationDate'),
  opt('otherServices'),
  req('whitepaperLanguages'),
  opt('digitalTokenIdentifier'),
  opt('fungibleGroupIdentifier'),
  opt('voluntaryDataFlag'),
  opt('personalDataFlag'),
  opt('leiEligibility'),
  req('homeMemberState'),
]

// Part G - Rights and obligations fields
export const PART_G_FIELDS: FieldDefinition[] = [
  req('purchaserRightsObligations'),
  req('exerciseOfRights'),
  req('modificationConditions'),
  opt('futurePublicOffers'),
  opt('issuerRetainedTokens'),
  opt('utilityTokenClassification'),
  opt('keyFeaturesUtility'),
  opt('utilityTokenRedemption'),
  opt('nonTradingRequest'),
  opt('purchaseSaleModalities'),
  opt('transferRestrictions'),
  req('supplyAdjustmentProtocols'),
  // Required if supply adjustment protocols exist
  condWhen('supplyAdjustmentMechanisms', 'supplyAdjustmentProtocols', true),
  req('tokenValueProtection'),
  condWhen('tokenValueProtectionDescription', 'tokenValueProtection', true),
  req('compensationSchemes'),
  condWhen('compensationSchemesDescription', 'compensationSchemes', true),
  req('applicableLaw'),
  req('competentCourt'),
]

// Part H - Technology fields
export const PART_H_FIELDS: FieldDefinition[] = [
  req('distributedLedgerTechnology'),
  req('protocolsAndStandards'),
  req('technologyUsed'),
  req('consensusMechanism'),
  req('incentiveMechanisms'),
  req('useDLT'),
  condWhen('dltFunctionalityDescription', 'useDLT', true),
  req('audit'),
  condWhen('auditOutcome', 'audit', true),
]

// Part I - Risk fields - all required
export const PART_I_FIELDS: FieldDefinition[] = [
  req('offerRelatedRisks'),
  req('issuerRelatedRisks'),
  req('tokenRelatedRisks'),
  req('projectImplementationRisks'),
  req('technologyRelatedRisks'),
  req('mitigationMeasures'),
]

// Part J - Sustainability fields
export const PART_J_FIELDS: FieldDefinition[] = [
  opt('sustainabilityName'),
  opt('sustainabilityLEI'),
  opt('cryptoAssetNameSustainability'),
  req('consensusMechanism'),
  opt('incentiveMechanisms'),
  opt('periodStart'),
  opt('periodEnd'),
  opt('energyConsumption'),
  opt('energyConsumptionMethodology'),
  opt('renewableEnergyConsumption'),
  opt('energyIntensity'),
  opt('scope1GHGEmissions'),
  opt('scope2GHGEmissions'),
  opt('ghgIntensity'),
  opt('keyEnergyMethodology'),
  opt('keyGHGMethodology'),
  opt('energyMix'),
  opt('energyUseReductionAbsolute'),
  opt('energyUseReductionPercent'),
  opt('carbonIntensity'),
  opt('scope3GHGEmissions'),
  opt('ghgReductionTargets'),
  opt('weeeGeneration'),
  opt('nonRecycledWEEERatio'),
  opt('hazardousWaste'),
  opt('wasteAllTypes'),
  opt('nonRecycledWasteRatio'),
  opt('wasteIntensity'),
  opt('wasteReductionTargets'),
  opt('naturalResourcesImpact'),
  opt('naturalResourcesReductionTargets'),
  opt('waterUse'),
  opt('nonRecycledWaterRatio'),
  opt('otherEnergyMethodology'),
  opt('otherGHGMethodology'),
  opt('wasteMethodology'),
  opt('naturalResourcesMethodology'),
]

// Map section IDs to their field definitions
export const SECTION_FIELD_DEFINITIONS: Record<SectionId, FieldDefinition[]> = {
  generalInfo: GENERAL_INFO_FIELDS,
  summary: SUMMARY_FIELDS,
  partA: PART_A_FIELDS,
  partB: PART_B_FIELDS,
  partC: PART_C_FIELDS,
  partD: PART_D_FIELDS,
  partE: PART_E_FIELDS,
  partF: PART_F_FIELDS,
  partG: PART_G_FIELDS,
  partH: PART_H_FIELDS,
  partI: PART_I_FIELDS,
  partJ: PART_J_FIELDS,
}
