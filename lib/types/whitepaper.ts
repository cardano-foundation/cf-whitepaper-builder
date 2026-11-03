// MiCA white paper types shared by all supported token templates
// Based on ESMA MiCA taxonomy 2025-03-31
import type { TokenFieldValue, TokenType } from './token'

export type { TokenFieldValue, TokenType } from './token'

// Field value types
export type FieldType =
  | 'text'
  | 'textBlock'
  | 'boolean'
  | 'booleanTrue' // Fixed true with pre-filled statement
  | 'date'
  | 'enumeration'
  | 'enumerationSet'
  | 'lei'
  | 'integer'
  | 'decimal'
  | 'monetary'
  | 'percent'
  | 'energy' // kWh
  | 'ghgEmissions' // tCO2e
  | 'mass' // tonnes
  | 'volume' // m3

// Country codes (EU member states + EEA)
export const EU_COUNTRIES = [
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'HR', name: 'Croatia' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czech Republic' },
  { code: 'DK', name: 'Denmark' },
  { code: 'EE', name: 'Estonia' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'GR', name: 'Greece' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IT', name: 'Italy' },
  { code: 'LV', name: 'Latvia' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'MT', name: 'Malta' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RO', name: 'Romania' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'ES', name: 'Spain' },
  { code: 'SE', name: 'Sweden' },
  // EEA
  { code: 'IS', name: 'Iceland' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'NO', name: 'Norway' },
] as const

export type CountryCode = (typeof EU_COUNTRIES)[number]['code']

// Submission types
export const SUBMISSION_TYPES = [
  { code: 'New', name: 'New' },
  { code: 'Amendment', name: 'Amendment' },
  { code: 'Withdrawal', name: 'Withdrawal' },
] as const

export type SubmissionType = (typeof SUBMISSION_TYPES)[number]['code']

// Person types
export const PERSON_TYPES = [
  { code: 'Natural', name: 'Natural person' },
  { code: 'Legal', name: 'Legal person' },
] as const

// Role of the person responsible for the white paper (General information, 02)
export const RESPONSIBLE_PERSON_ROLES = [
  { code: 'offeror', name: 'Offeror', statementName: 'offeror' },
  {
    code: 'admissionSeeker',
    name: 'Person seeking admission to trading',
    statementName: 'person seeking admission to trading',
  },
  {
    code: 'tradingPlatformOperator',
    name: 'Operator of a trading platform',
    statementName: 'operator of the trading platform',
  },
] as const

export type ResponsiblePersonRole =
  (typeof RESPONSIBLE_PERSON_ROLES)[number]['code']

// Statement in accordance with Article 6(3) of Regulation (EU) 2023/1114.
// The wording follows the ESMA template for each role.
export function getResponsibilityStatement(
  role: ResponsiblePersonRole | ''
): string {
  const match = RESPONSIBLE_PERSON_ROLES.find((r) => r.code === role)
  const subject = `The ${match?.statementName ?? 'offeror'} of the crypto-asset`
  return `This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. ${subject} is solely responsible for the content of this crypto-asset white paper.`
}

// Statement in accordance with Article 6(5), point (d), of Regulation (EU)
// 2023/1114. Only applies when the crypto-asset is a utility token (D.6).
export const UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT = `The utility token referred to in this white paper may not be exchangeable against the good or service promised in this white paper, especially in the case of a failure or discontinuation of the crypto-asset project.`

// Placement forms
export const PLACEMENT_FORMS = [
  { code: 'FirmCommitment', name: 'Firm commitment' },
  { code: 'BestEfforts', name: 'Best efforts' },
  { code: 'AllOrNone', name: 'All or none' },
] as const

// Targeted holders
export const TARGETED_HOLDERS = [
  { code: 'Retail', name: 'Retail investors' },
  { code: 'Professional', name: 'Professional investors' },
  { code: 'Both', name: 'Both retail and professional' },
] as const

// Public offering types
export const PUBLIC_OFFERING_TYPES = [
  { code: 'PublicOffer', name: 'Public offer' },
  { code: 'AdmissionToTrading', name: 'Admission to trading' },
  { code: 'Both', name: 'Both' },
] as const

// Whitepaper types
export const WHITEPAPER_TYPES = [
  { code: 'OtherToken', name: 'Other token (OTHR)' },
] as const

// Currency codes (common ones)
export const CURRENCIES = [
  { code: 'EUR', name: 'Euro' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'CHF', name: 'Swiss Franc' },
] as const

// Management body member
export interface ManagementBodyMember {
  id: number
  identity: string
  businessAddress: string
  function: string
}

// Person involved in project
export interface ProjectPerson {
  id: number
  type: string // Natural or Legal
  name: string
  businessAddress: string
  domicile: string // Country code
}

// Address structure
export interface Address {
  address: string
  country: CountryCode | ''
  subdivision: string
}

// General Information section (00-06)
export interface GeneralInfo {
  tableOfContent: boolean
  notificationDate: string
  responsiblePersonRole: ResponsiblePersonRole | ''
  complianceStatement: boolean
  potentialRisksStatement: boolean
  regulatoryStatement: boolean
  compensationStatement: boolean
}

// Summary section (07-10)
export interface Summary {
  warningStatement: boolean
  cryptoAssetCharacteristics: string
  utilityTokenInfo: string
  keyOfferInfo: string
}

// Part A - Offeror Information
export interface PartA {
  name: string
  legalForm: string
  registeredAddress: Address
  headOffice: Address
  registrationDate: string
  legalEntityIdentifier: string
  nationalIdentifier: string
  contactPhone: string
  emailAddress: string
  responseTimeDays: number | null
  parentCompany: string
  managementBodyMembers: ManagementBodyMember[]
  businessActivity: string
  parentCompanyBusinessActivity: string
  newlyEstablished: boolean | null
  financialConditionThreeYears: string
  financialConditionSinceRegistration: string
}

// Part B - Issuer Information (if different from offeror)
export interface PartB {
  isDifferentFromOfferor: boolean | null
  name: string
  legalForm: string
  registeredAddress: Address
  headOffice: Address
  registrationDate: string
  legalEntityIdentifier: string
  nationalIdentifier: string
  parentCompany: string
  managementBodyMembers: ManagementBodyMember[]
  businessActivity: string
  parentCompanyBusinessActivity: string
}

// Part C - Trading Platform Operator
export interface PartC {
  isApplicable: boolean | null
  name: string
  legalForm: string
  registeredAddress: Address
  headOffice: Address
  registrationDate: string
  legalEntityIdentifier: string
  nationalIdentifier: string
  parentCompany: string
  reasonForPreparation: string
  managementBodyMembers: ManagementBodyMember[]
  operatorBusinessActivity: string
  parentCompanyBusinessActivity: string
  otherPersonsDrawingWhitepaper: string
  reasonForOtherPersonsDrawing: string
}

// Part D - Token Project Information
export interface PartD {
  projectName: string
  cryptoAssetName: string
  abbreviation: string
  projectDescription: string
  personsInvolved: ProjectPerson[]
  utilityTokenClassification: boolean | null
  keyFeaturesForUtility: string
  pastMilestones: string
  futureMilestones: string
  resourceAllocation: string
  plannedUseOfFunds: string
}

// Part E - Offer/Admission to Trading
export interface PartE {
  publicOfferingType: string
  reasonsForOffer: string
  fundraisingTargetCurrency: number | null
  fundraisingTargetCurrencyCode: string
  fundraisingTargetUnits: number | null
  fundraisingTargetTokenId: string
  minSubscriptionCurrency: number | null
  minSubscriptionCurrencyCode: string
  minSubscriptionUnits: number | null
  minSubscriptionTokenId: string
  maxSubscriptionCurrency: number | null
  maxSubscriptionCurrencyCode: string
  maxSubscriptionUnits: number | null
  maxSubscriptionTokenId: string
  oversubscriptionAcceptance: boolean | null
  oversubscriptionAllocation: string
  issuePrice: number | null
  issuePriceCurrency: string
  issuePriceOtherToken: string
  subscriptionFeeCurrency: number | null
  subscriptionFeeCurrencyCode: string
  subscriptionFeeUnits: number | null
  subscriptionFeeTokenId: string
  priceMethod: string
  totalOfferedTokens: number | null
  targetedHolders: string
  holderRestrictions: string
  reimbursementNotice: boolean | null
  refundMechanism: string
  refundTimeline: string
  offerPhases: string
  earlyPurchaseDiscount: string
  timeLimitedOffer: boolean | null
  subscriptionPeriodStart: string
  subscriptionPeriodEnd: string
  safeguardingArrangements: string
  paymentMethods: string
  reimbursementMethods: string
  rightOfWithdrawal: string
  transferOfTokens: string
  transferSchedule: string
  purchaserRequirements: string
  caspName: string
  caspIdentifier: string
  placementForm: string
  tradingPlatformName: string
  tradingPlatformMIC: string
  tradingPlatformAccess: string
  involvedCosts: string
  offerExpenses: string
  conflictsOfInterest: string
  applicableLaw: string
  competentCourt: string
}

// Part F - Token Information
export interface PartF {
  cryptoAssetType: string
  tokenFunctionality: string
  plannedFunctionalities: string
  whitepaperType: string
  submissionType: SubmissionType | ''
  tokenCharacteristics: string
  commercialName: string
  issuerWebsite: string
  startingDate: string
  publicationDate: string
  otherServices: string
  whitepaperLanguages: string
  digitalTokenIdentifier: string
  fungibleGroupIdentifier: string
  voluntaryDataFlag: boolean | null
  personalDataFlag: boolean | null
  leiEligibility: boolean | null
  homeMemberState: CountryCode | ''
  hostMemberStates: CountryCode[]
}

// Part G - Rights and Obligations
export interface PartG {
  purchaserRightsObligations: string
  exerciseOfRights: string
  modificationConditions: string
  futurePublicOffers: string
  issuerRetainedTokens: number | null
  utilityTokenClassification: boolean | null
  keyFeaturesUtility: string
  utilityTokenRedemption: string
  nonTradingRequest: boolean | null
  purchaseSaleModalities: string
  transferRestrictions: string
  supplyAdjustmentProtocols: boolean | null
  supplyAdjustmentMechanisms: string
  tokenValueProtection: boolean | null
  tokenValueProtectionDescription: string
  compensationSchemes: boolean | null
  compensationSchemesDescription: string
  applicableLaw: string
  competentCourt: string
}

// Part H - Technology
export interface PartH {
  distributedLedgerTechnology: string
  protocolsAndStandards: string
  technologyUsed: string
  consensusMechanism: string
  incentiveMechanisms: string
  useDLT: boolean | null
  dltFunctionalityDescription: string
  audit: boolean | null
  auditOutcome: string
}

// Part I - Risks
export interface PartI {
  offerRelatedRisks: string
  issuerRelatedRisks: string
  tokenRelatedRisks: string
  projectImplementationRisks: string
  technologyRelatedRisks: string
  mitigationMeasures: string
}

// Part J - Sustainability Indicators
export interface PartJ {
  adverseImpacts: string
  // Mandatory info
  sustainabilityName: string
  sustainabilityLEI: string
  cryptoAssetNameSustainability: string
  consensusMechanism: string
  incentiveMechanisms: string
  periodStart: string
  periodEnd: string
  // Mandatory key indicator
  energyConsumption: number | null
  energyConsumptionMethodology: string
  // Supplementary key indicators
  renewableEnergyConsumption: number | null
  energyIntensity: number | null
  scope1GHGEmissions: number | null
  scope2GHGEmissions: number | null
  ghgIntensity: number | null
  keyEnergyMethodology: string
  keyGHGMethodology: string
  // Optional indicators
  energyMix: number | null
  energyUseReductionAbsolute: number | null
  energyUseReductionPercent: number | null
  carbonIntensity: number | null
  scope3GHGEmissions: number | null
  ghgReductionTargets: string
  weeeGeneration: number | null
  nonRecycledWEEERatio: number | null
  hazardousWaste: number | null
  wasteAllTypes: number | null
  nonRecycledWasteRatio: number | null
  wasteIntensity: number | null
  wasteReductionTargets: string
  naturalResourcesImpact: string
  naturalResourcesReductionTargets: string
  waterUse: number | null
  nonRecycledWaterRatio: number | null
  // Sources and methodologies
  otherEnergyMethodology: string
  otherGHGMethodology: string
  wasteMethodology: string
  naturalResourcesMethodology: string
}

// Complete whitepaper data
export interface WhitepaperData {
  // Meta
  version: string
  createdAt: string
  updatedAt: string
  tokenType: TokenType
  // Table 3 (ART) and Table 4 (EMT) use schema-driven fields. OTHR keeps the
  // original strongly typed sections below for backwards compatibility.
  variantFields: Record<string, TokenFieldValue>
  // Sections
  generalInfo: GeneralInfo
  summary: Summary
  partA: PartA
  partB: PartB
  partC: PartC
  partD: PartD
  partE: PartE
  partF: PartF
  partG: PartG
  partH: PartH
  partI: PartI
  partJ: PartJ
}

// Section identifiers for navigation
export type SectionId =
  | 'generalInfo'
  | 'summary'
  | 'partA'
  | 'partB'
  | 'partC'
  | 'partD'
  | 'partE'
  | 'partF'
  | 'partG'
  | 'partH'
  | 'partI'
  | 'partJ'

// Section metadata for TOC
export interface SectionMeta {
  id: SectionId
  label: string
  shortLabel: string
  description: string
}

export const SECTIONS: SectionMeta[] = [
  {
    id: 'generalInfo',
    label: 'General Information',
    shortLabel: 'General',
    description: 'Compliance statements and notification details',
  },
  {
    id: 'summary',
    label: 'Summary',
    shortLabel: 'Summary',
    description: 'Warning and key characteristics',
  },
  {
    id: 'partA',
    label: 'Part A - Offeror Information',
    shortLabel: 'Part A',
    description: 'Information about the offeror or person seeking admission',
  },
  {
    id: 'partB',
    label: 'Part B - Issuer Information',
    shortLabel: 'Part B',
    description: 'Information about the issuer (if different from offeror)',
  },
  {
    id: 'partC',
    label: 'Part C - Trading Platform Operator',
    shortLabel: 'Part C',
    description: 'Information about the trading platform operator',
  },
  {
    id: 'partD',
    label: 'Part D - Token Project',
    shortLabel: 'Part D',
    description: 'Information about the token project',
  },
  {
    id: 'partE',
    label: 'Part E - Offer/Admission',
    shortLabel: 'Part E',
    description: 'Information about the public offer or admission to trading',
  },
  {
    id: 'partF',
    label: 'Part F - Token Information',
    shortLabel: 'Part F',
    description: 'Technical and classification information about the token',
  },
  {
    id: 'partG',
    label: 'Part G - Rights & Obligations',
    shortLabel: 'Part G',
    description: 'Rights and obligations attached to the token',
  },
  {
    id: 'partH',
    label: 'Part H - Technology',
    shortLabel: 'Part H',
    description: 'Information on underlying technology',
  },
  {
    id: 'partI',
    label: 'Part I - Risks',
    shortLabel: 'Part I',
    description: 'Risk disclosures',
  },
  {
    id: 'partJ',
    label: 'Part J - Sustainability',
    shortLabel: 'Part J',
    description: 'Environmental and sustainability indicators',
  },
]

// Field definition for form generation
export interface FieldDefinition {
  key: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  hint?: string
  options?: { code: string; name: string }[]
  unit?: string
  fixedValue?: string // For booleanTrue fields
}
