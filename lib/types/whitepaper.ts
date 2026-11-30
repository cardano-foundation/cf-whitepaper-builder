// MiCA white paper types shared by all supported token templates.
// The OTHR sections below follow Table 2 of Implementing Regulation (EU)
// 2024/2984 and the ESMA MiCA taxonomy 2025-03-31. lib/othr/mapping.ts maps
// every field to its taxonomy concept.
import type { TokenFieldValue, TokenType } from './token'

export type { TokenFieldValue, TokenType } from './token'

/**
 * Version stamped on saved drafts. Bump it whenever the stored shape or the
 * meaning of a stored value changes, and add a migration step in
 * lib/othr/draft-migration.ts.
 *
 * - 1.0.0: drafts saved by the first production release (OTHR only).
 * - 2.0.0: ART/EMT support (tokenType, variantFields, 02 role).
 * - 3.0.0: Table 2 alignment (taxonomy enumeration codes, all ISO countries,
 *   A.15 stored with the ITS meaning, unanswered yes/no questions as null).
 */
export const DRAFT_VERSION = '3.0.0'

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

/**
 * Home and host Member States (F.18, F.19): the EU Member States plus the EEA
 * states in the taxonomy domains mica:ListOfHomeMemberStatesDomain and
 * mica:ListOfHostMemberStatesDomain. Stored as ISO 3166-1 alpha-2 codes.
 */
export const MEMBER_STATES = [
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'HR', name: 'Croatia' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DK', name: 'Denmark' },
  { code: 'EE', name: 'Estonia' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'GR', name: 'Greece' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IS', name: 'Iceland' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IT', name: 'Italy' },
  { code: 'LV', name: 'Latvia' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'MT', name: 'Malta' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'NO', name: 'Norway' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RO', name: 'Romania' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'ES', name: 'Spain' },
  { code: 'SE', name: 'Sweden' },
] as const

export type MemberStateCode = (typeof MEMBER_STATES)[number]['code']

/** @deprecated Use MEMBER_STATES (F.18/F.19) or ISO_COUNTRIES (addresses). */
export const EU_COUNTRIES = MEMBER_STATES

/** ISO 3166-1 alpha-2 country code (see lib/iso-countries.ts). */
export type CountryCode = string

/** F.5 Type of submission (ITS codes NEWT, MODI, EROR, CORR). */
export const SUBMISSION_TYPES = [
  { code: 'New', name: 'New' },
  { code: 'Modify', name: 'Modify' },
  { code: 'Error', name: 'Error' },
  { code: 'Correction', name: 'Correction' },
] as const

export type SubmissionType = (typeof SUBMISSION_TYPES)[number]['code']

/** D.5 Type of person involved in the implementation of the project. */
export const PERSON_TYPES = [
  { code: 'Advisor', name: 'Advisor' },
  { code: 'DevelopmentTeam', name: 'Development team' },
  { code: 'CryptoAssetServiceProvider', name: 'Crypto-asset service provider' },
  {
    code: 'OtherPersonInvolvedInImplementation',
    name: 'Other person involved in implementation',
  },
] as const

export type PersonType = (typeof PERSON_TYPES)[number]['code']

/**
 * Who draws up the white paper (statement 02, Article 6(3) MiCA). This is also
 * the filing role: the offeror and the person seeking admission to trading
 * report Part A, the operator of a trading platform reports Part C. ESMA
 * accepts exactly one of the two parts (rule PartAConditionalRulePartC).
 */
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

/**
 * Statement 02 in accordance with Article 6(3) of Regulation (EU) 2023/1114,
 * worded for the selected role as in the ITS. Empty when no role is chosen.
 */
export function getResponsibilityStatement(
  role: ResponsiblePersonRole | ''
): string {
  const match = RESPONSIBLE_PERSON_ROLES.find((r) => r.code === role)
  if (!match) return ''
  return `This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The ${match.statementName} of the crypto-asset is solely responsible for the content of this crypto-asset white paper.`
}

// Statement 05 in accordance with Article 6(5), point (d), of Regulation (EU)
// 2023/1114. Only applies when the crypto-asset is a utility token (D.6).
export const UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT = `The utility token referred to in this white paper may not be exchangeable against the good or service promised in this white paper, especially in the case of a failure or discontinuation of the crypto-asset project.`

/** E.32 Placement form (ITS codes WITH, WOUT, NTAV). */
export const PLACEMENT_FORMS = [
  { code: 'WithFirmCommitment', name: 'With a firm commitment basis' },
  { code: 'WithoutFirmCommitment', name: 'Without a firm commitment basis' },
  { code: 'NotApplicable', name: 'Not applicable' },
] as const

export type PlacementForm = (typeof PLACEMENT_FORMS)[number]['code']

/** E.13 Targeted holders (ITS codes RETL, PROF, ALL). */
export const TARGETED_HOLDERS = [
  { code: 'Retail', name: 'Retail investors' },
  { code: 'Professional', name: 'Professional investors' },
  { code: 'All', name: 'All types of investors' },
] as const

export type TargetedHolders = (typeof TARGETED_HOLDERS)[number]['code']

/**
 * E.1 Public offering or admission to trading (ITS codes OTPC, ATTR). The
 * taxonomy accepts one value. A white paper for an offer to the public that
 * also seeks admission to trading reports 'Offer to the public' here, answers
 * G.9 with 'sought' and describes the trading platform in E.33 to E.36.
 */
export const PUBLIC_OFFERING_TYPES = [
  { code: 'OfferToPublic', name: 'Offer to the public' },
  { code: 'AdmissionToTrading', name: 'Admission to trading' },
] as const

export type PublicOfferingType = (typeof PUBLIC_OFFERING_TYPES)[number]['code']

// Whitepaper types
export const WHITEPAPER_TYPES = [
  { code: 'OtherToken', name: 'Other token (OTHR)' },
] as const

// Management body member
export interface ManagementBodyMember {
  id: number
  identity: string
  businessAddress: string
  function: string
}

// Person involved in project (D.5)
export interface ProjectPerson {
  id: number
  type: PersonType | ''
  name: string
  businessAddress: string
  /** ISO 3166-1 alpha-2 code of the domicile of the company */
  domicile: CountryCode
}

// Address structure
export interface Address {
  address: string
  /** ISO 3166-1 alpha-2 code */
  country: CountryCode
  subdivision: string
}

// General Information section (00-06)
export interface GeneralInfo {
  /** 00 is always reported; kept for draft compatibility */
  tableOfContent: boolean
  notificationDate: string
  responsiblePersonRole: ResponsiblePersonRole | ''
  /** Fixed statements 03, 04 and 06 are always reported */
  complianceStatement: boolean
  potentialRisksStatement: boolean
  /** Unused: 05 follows D.6. Kept for draft compatibility. */
  regulatoryStatement: boolean
  compensationStatement: boolean
}

// Summary section (07-10)
export interface Summary {
  /** Fixed warning 07 is always reported */
  warningStatement: boolean
  cryptoAssetCharacteristics: string
  utilityTokenInfo: string
  keyOfferInfo: string
}

// Part A - Offeror or person seeking admission to trading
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
  /**
   * A.15 as defined in the ITS: true = the offeror has been established for
   * the past three years (A.16 applies), false = it has not (A.17 applies).
   * Drafts before 3.0.0 stored the inverse as `newlyEstablished`.
   */
  establishedPastThreeYears: boolean | null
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

// Part C - Operator of the trading platform drawing up the white paper.
// Reported only when the filing role (02) is tradingPlatformOperator.
export interface PartC {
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

// Part E - Offer/Admission to Trading. Currency codes are ISO 4217.
export interface PartE {
  publicOfferingType: PublicOfferingType | ''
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
  targetedHolders: TargetedHolders | ''
  holderRestrictions: string
  /** E.15 is a fixed statement reported for offers to the public; kept for draft compatibility */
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
  placementForm: PlacementForm | ''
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
  /** F.4 is always 'Other crypto-asset token white paper' */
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
  homeMemberState: MemberStateCode | ''
  hostMemberStates: MemberStateCode[]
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
  /** G.9 Non-trading request: true = admission to trading is sought */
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
  /** H.6: true = DLT operated by the issuer or a third party on its behalf */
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

// Part J - Sustainability Indicators (Delegated Regulation (EU) 2025/422)
export interface PartJ {
  /** J.1 optional introduction to the sustainability indicators */
  adverseImpacts: string
  // Mandatory info
  sustainabilityName: string
  sustainabilityLEI: string
  cryptoAssetNameSustainability: string
  consensusMechanism: string
  incentiveMechanisms: string
  periodStart: string
  periodEnd: string
  // Mandatory key indicator (kWh per calendar year)
  energyConsumption: number | null
  energyConsumptionMethodology: string
  // Supplementary key indicators (mandatory above 500,000 kWh)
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
  // strongly typed sections below.
  variantFields: Record<string, TokenFieldValue>
  /**
   * Optional logo shown at the top of the export: a PNG, JPEG or GIF data URI
   * of at most 1 MB (isValidLogoDataUri in lib/logo-data.ts). Saved with the
   * draft and its autosave.
   */
  logoData?: string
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
    description:
      'Information about the trading platform operator drawing up the white paper',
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
