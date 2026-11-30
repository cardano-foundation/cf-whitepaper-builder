/**
 * Realistic OTHR drafts for tests and for Arelle validation of the exporter.
 * All names, addresses and identifiers are fictional; the LEIs are made-up
 * codes with valid ISO 17442 check digits.
 */
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import type { WhitepaperData } from '@/lib/types/whitepaper'

export const FIXTURE_LEIS = {
  offeror: '984500OTHRFIXTURE044',
  operator: '984500OPERATORFIX009',
  issuer: '984500ISSUERFIXT0004',
  casp: '984500CASPFIXTURE022',
} as const

const text = (label: string) =>
  `${label} for the Example Token white paper.\n\nThis paragraph is test content.`

const FIXED_TIMESTAMP = '2026-11-02T09:00:00.000Z'

function common(data: WhitepaperData): WhitepaperData {
  data.createdAt = FIXED_TIMESTAMP
  data.updatedAt = FIXED_TIMESTAMP
  data.generalInfo.notificationDate = '2026-11-20'
  data.summary.cryptoAssetCharacteristics = text('Characteristics')
  data.summary.keyOfferInfo = text('Key information about the offer')

  data.partB.isDifferentFromOfferor = false

  data.partD = {
    ...data.partD,
    projectName: 'Example Token Project',
    cryptoAssetName: 'Example Token',
    abbreviation: 'EXT',
    projectDescription: text('Project description'),
    personsInvolved: [
      {
        id: 1,
        type: 'DevelopmentTeam',
        name: 'Example Labs GmbH',
        businessAddress: 'Musterstrasse 1, 10115 Berlin',
        domicile: 'DE',
      },
      {
        id: 2,
        type: 'Advisor',
        name: 'Example Advisory AG',
        businessAddress: 'Beispielweg 2, 6300 Zug',
        domicile: 'CH',
      },
    ],
    utilityTokenClassification: false,
    pastMilestones: text('Past milestones'),
    futureMilestones: text('Future milestones'),
    resourceAllocation: text('Resource allocation'),
    plannedUseOfFunds: text('Planned use of funds'),
  }

  data.partF = {
    ...data.partF,
    cryptoAssetType: 'Other crypto-asset',
    tokenFunctionality: text('Functionality'),
    plannedFunctionalities: text('Planned application of functionalities'),
    submissionType: 'New',
    tokenCharacteristics: text('Characteristics'),
    commercialName: 'Example Token',
    issuerWebsite: 'https://example.com',
    startingDate: '2027-01-15',
    publicationDate: '2026-12-20',
    otherServices: text('Other services'),
    whitepaperLanguages: 'English',
    voluntaryDataFlag: false,
    personalDataFlag: true,
    leiEligibility: true,
    homeMemberState: 'DE',
    hostMemberStates: ['AT', 'FR', 'NL'],
  }

  data.partG = {
    ...data.partG,
    purchaserRightsObligations: text('Rights and obligations'),
    exerciseOfRights: text('Exercise of rights'),
    modificationConditions: text('Conditions for modification'),
    futurePublicOffers: text('Future public offers'),
    issuerRetainedTokens: 1_000_000,
    utilityTokenClassification: false,
    transferRestrictions: text('Transfer restrictions'),
    supplyAdjustmentProtocols: true,
    supplyAdjustmentMechanisms: text('Supply adjustment mechanisms'),
    tokenValueProtection: false,
    compensationSchemes: false,
    applicableLaw: 'German law',
    competentCourt: 'Courts of Berlin, Germany',
  }

  data.partH = {
    ...data.partH,
    distributedLedgerTechnology: text('Distributed ledger technology'),
    protocolsAndStandards: text('Protocols and standards'),
    technologyUsed: text('Technology used'),
    consensusMechanism: 'Proof of stake',
    incentiveMechanisms: text('Incentive mechanisms'),
    useDLT: false,
    audit: true,
    auditOutcome: text('Audit outcome'),
  }

  data.partI = {
    offerRelatedRisks: text('Offer-related risks'),
    issuerRelatedRisks: text('Issuer-related risks'),
    tokenRelatedRisks: text('Crypto-asset-related risks'),
    projectImplementationRisks: text('Project implementation risks'),
    technologyRelatedRisks: text('Technology-related risks'),
    mitigationMeasures: text('Mitigation measures'),
  }

  data.partJ = {
    ...data.partJ,
    sustainabilityName: 'Example Token Issuer GmbH',
    sustainabilityLEI: FIXTURE_LEIS.offeror,
    cryptoAssetNameSustainability: 'Example Token',
    consensusMechanism: 'Proof of stake, see H.4.',
    incentiveMechanisms: 'See H.5.',
    periodStart: '2025-01-01',
    periodEnd: '2025-12-31',
    energyConsumption: 125_000.5,
    energyConsumptionMethodology: text('Energy methodology'),
  }
  return data
}

/** Offeror (Part A) with an LEI, offer to the public, issuer = offeror. */
export function createOfferorDraft(): WhitepaperData {
  const data = common(createInitialWhitepaperData('OTHR'))
  data.generalInfo.responsiblePersonRole = 'offeror'

  data.partA = {
    ...data.partA,
    name: 'Example Token Issuer GmbH',
    legalForm: 'GmbH',
    registeredAddress: {
      address: 'Musterstrasse 1, 10115 Berlin',
      country: 'DE',
      subdivision: 'DE-BE',
    },
    headOffice: {
      address: 'Musterstrasse 1, 10115 Berlin',
      country: 'DE',
      subdivision: 'DE-BE',
    },
    registrationDate: '2019-03-01',
    legalEntityIdentifier: FIXTURE_LEIS.offeror,
    contactPhone: '+49 30 1234567',
    emailAddress: 'whitepaper@example.com',
    responseTimeDays: 14,
    managementBodyMembers: [
      {
        id: 1,
        identity: 'Erika Mustermann',
        businessAddress: 'Musterstrasse 1, 10115 Berlin',
        function: 'Managing director',
      },
      {
        id: 2,
        identity: 'Max Mustermann',
        businessAddress: 'Musterstrasse 1, 10115 Berlin',
        function: 'Chief financial officer',
      },
    ],
    businessActivity: text('Business activity'),
    establishedPastThreeYears: true,
    financialConditionThreeYears: text(
      'Financial condition for the past three years'
    ),
  }

  data.partE = {
    ...data.partE,
    publicOfferingType: 'OfferToPublic',
    reasonsForOffer: text('Reasons for the offer'),
    fundraisingTargetCurrency: 5_000_000,
    fundraisingTargetCurrencyCode: 'EUR',
    minSubscriptionCurrency: 500_000,
    minSubscriptionCurrencyCode: 'EUR',
    maxSubscriptionCurrency: 5_000_000,
    maxSubscriptionCurrencyCode: 'EUR',
    oversubscriptionAcceptance: true,
    oversubscriptionAllocation: text('Oversubscription allocation'),
    issuePrice: 0.25,
    issuePriceCurrency: 'EUR',
    subscriptionFeeCurrency: 0,
    subscriptionFeeCurrencyCode: 'EUR',
    priceMethod: text('Price determination'),
    totalOfferedTokens: 20_000_000,
    targetedHolders: 'All',
    holderRestrictions: text('Holder restrictions'),
    refundMechanism: text('Refund mechanism'),
    refundTimeline: 'Within 25 days after the end of the offer.',
    offerPhases: text('Offer phases'),
    earlyPurchaseDiscount: 'No early purchase discount is offered.',
    timeLimitedOffer: true,
    subscriptionPeriodStart: '2027-01-15',
    subscriptionPeriodEnd: '2027-03-15',
    safeguardingArrangements: text('Safeguarding arrangements'),
    paymentMethods: text('Payment methods'),
    reimbursementMethods: text('Reimbursement methods'),
    rightOfWithdrawal: text('Right of withdrawal'),
    transferOfTokens: text('Transfer of purchased tokens'),
    transferSchedule: '2027-03-31',
    purchaserRequirements: text('Technical requirements'),
    caspName: 'Example Placement CASP S.A.',
    caspIdentifier: FIXTURE_LEIS.casp,
    placementForm: 'WithoutFirmCommitment',
    involvedCosts: text('Involved costs'),
    offerExpenses: text('Offer expenses'),
    conflictsOfInterest: text('Conflicts of interest'),
    applicableLaw: 'German law',
    competentCourt: 'Courts of Berlin, Germany',
  }

  data.partF.digitalTokenIdentifier = '5ZJ7CQ0B4'
  data.partF.fungibleGroupIdentifier = 'N4K9W2D7P'
  data.partG.nonTradingRequest = false
  data.partG.purchaseSaleModalities = text('Purchase or sale modalities')
  return data
}

/**
 * Operator of a trading platform (Part C) without an LEI, admission to
 * trading of a utility token, energy consumption above 500 000 kWh.
 */
export function createOperatorDraft(): WhitepaperData {
  const data = common(createInitialWhitepaperData('OTHR'))
  data.generalInfo.responsiblePersonRole = 'tradingPlatformOperator'

  data.partC = {
    ...data.partC,
    name: 'Example Exchange B.V.',
    legalForm: 'B.V.',
    registeredAddress: {
      address: 'Voorbeeldstraat 10, 1011 AB Amsterdam',
      country: 'NL',
      subdivision: 'NL-NH',
    },
    headOffice: {
      address: 'Voorbeeldstraat 10, 1011 AB Amsterdam',
      country: 'NL',
      subdivision: 'NL-NH',
    },
    registrationDate: '2018-06-12',
    nationalIdentifier: 'KVK 12345678',
    parentCompany: 'Example Exchange Holding N.V.',
    parentCompanyBusinessActivity: text('Parent company business activity'),
    reasonForPreparation: text('Reason for preparing the white paper'),
    managementBodyMembers: [
      {
        id: 1,
        identity: 'Jan Jansen',
        businessAddress: 'Voorbeeldstraat 10, 1011 AB Amsterdam',
        function: 'Chief executive officer',
      },
    ],
    operatorBusinessActivity: text('Operator business activity'),
  }

  data.partD.utilityTokenClassification = true
  data.partD.keyFeaturesForUtility = text('Key features of goods or services')
  data.summary.utilityTokenInfo = text(
    'Further information about utility tokens'
  )

  data.partE = {
    ...data.partE,
    publicOfferingType: 'AdmissionToTrading',
    reasonsForOffer: text('Reasons for seeking admission to trading'),
    totalOfferedTokens: 100_000_000,
    targetedHolders: 'Retail',
    tradingPlatformName: 'Example Exchange',
    tradingPlatformMIC: 'XEXA',
    tradingPlatformAccess: text('Access to the trading platform'),
    involvedCosts: text('Costs of access'),
    offerExpenses: text('Expenses'),
    conflictsOfInterest: text('Conflicts of interest'),
    applicableLaw: 'Dutch law',
    competentCourt: 'Court of Amsterdam, the Netherlands',
  }

  data.partF.homeMemberState = 'NL'
  data.partF.hostMemberStates = []
  data.partG.utilityTokenClassification = true
  data.partG.keyFeaturesUtility = text('Key features of the utility token')
  data.partG.utilityTokenRedemption = text('Redemption of the utility token')
  data.partG.nonTradingRequest = true
  data.partH.useDLT = true
  data.partH.dltFunctionalityDescription = text('DLT functionality')

  data.partJ = {
    ...data.partJ,
    sustainabilityName: 'Example Exchange B.V.',
    sustainabilityLEI: 'KVK 12345678',
    energyConsumption: 2_750_000,
    renewableEnergyConsumption: 42.5,
    energyIntensity: 0.012,
    scope1GHGEmissions: 0,
    scope2GHGEmissions: 812.3,
    ghgIntensity: 0.004,
    keyEnergyMethodology: text('Key energy methodology'),
    keyGHGMethodology: text('Key GHG methodology'),
  }
  return data
}

/** Offeror with an LEI and a different issuer (Part B) with an LEI. */
export function createIssuerDiffersDraft(): WhitepaperData {
  const data = createOfferorDraft()
  data.partB = {
    ...data.partB,
    isDifferentFromOfferor: true,
    name: 'Example Token Foundation',
    legalForm: 'Foundation',
    registrationDate: '2017-09-30',
    legalEntityIdentifier: FIXTURE_LEIS.issuer,
    managementBodyMembers: [
      {
        id: 1,
        identity: 'Anna Beispiel',
        businessAddress: 'Beispielweg 2, 6300 Zug',
        function: 'President of the foundation board',
      },
    ],
    businessActivity: text('Issuer business activity'),
  }
  return data
}
