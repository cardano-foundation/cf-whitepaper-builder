'use client'

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react'

import type {
  Address,
  GeneralInfo,
  ManagementBodyMember,
  PartA,
  PartB,
  PartC,
  PartD,
  PartE,
  PartF,
  PartG,
  PartH,
  PartI,
  PartJ,
  ProjectPerson,
  SectionId,
  Summary,
  WhitepaperData,
} from '@/lib/types/whitepaper'
import { SECTIONS } from '@/lib/types/whitepaper'
import {
  MANAGEMENT_MEMBER_FIELDS,
  PROJECT_PERSON_FIELDS,
  SECTION_FIELD_DEFINITIONS,
} from '@/lib/types/field-definitions'

// Initial empty address
const emptyAddress: Address = {
  address: '',
  country: '',
  subdivision: '',
}

// Initial empty management body member
const createEmptyMember = (id: number): ManagementBodyMember => ({
  id,
  identity: '',
  businessAddress: '',
  function: '',
})

// Initial empty project person
const createEmptyPerson = (id: number): ProjectPerson => ({
  id,
  type: '',
  name: '',
  businessAddress: '',
  domicile: '',
})

// Create initial whitepaper data
export function createInitialWhitepaperData(): WhitepaperData {
  const now = new Date().toISOString()
  return {
    version: '1.0.0',
    createdAt: now,
    updatedAt: now,
    generalInfo: {
      tableOfContent: true,
      notificationDate: '',
      complianceStatement: true,
      potentialRisksStatement: true,
      regulatoryStatement: false,
      compensationStatement: true,
    },
    summary: {
      warningStatement: true,
      cryptoAssetCharacteristics: '',
      utilityTokenInfo: '',
      keyOfferInfo: '',
    },
    partA: {
      name: '',
      legalForm: '',
      registeredAddress: { ...emptyAddress },
      headOffice: { ...emptyAddress },
      registrationDate: '',
      legalEntityIdentifier: '',
      nationalIdentifier: '',
      contactPhone: '',
      emailAddress: '',
      responseTimeDays: null,
      parentCompany: '',
      managementBodyMembers: [createEmptyMember(1)],
      businessActivity: '',
      parentCompanyBusinessActivity: '',
      newlyEstablished: false,
      financialConditionThreeYears: '',
      financialConditionSinceRegistration: '',
    },
    partB: {
      isDifferentFromOfferor: false,
      name: '',
      legalForm: '',
      registeredAddress: { ...emptyAddress },
      headOffice: { ...emptyAddress },
      registrationDate: '',
      legalEntityIdentifier: '',
      nationalIdentifier: '',
      parentCompany: '',
      managementBodyMembers: [createEmptyMember(1)],
      businessActivity: '',
      parentCompanyBusinessActivity: '',
    },
    partC: {
      isApplicable: true,
      name: '',
      legalForm: '',
      registeredAddress: { ...emptyAddress },
      headOffice: { ...emptyAddress },
      registrationDate: '',
      legalEntityIdentifier: '',
      nationalIdentifier: '',
      parentCompany: '',
      reasonForPreparation: '',
      managementBodyMembers: [createEmptyMember(1)],
      operatorBusinessActivity: '',
      parentCompanyBusinessActivity: '',
      otherPersonsDrawingWhitepaper: '',
      reasonForOtherPersonsDrawing: '',
    },
    partD: {
      projectName: '',
      cryptoAssetName: '',
      abbreviation: '',
      projectDescription: '',
      personsInvolved: [createEmptyPerson(1)],
      utilityTokenClassification: false,
      keyFeaturesForUtility: '',
      pastMilestones: '',
      futureMilestones: '',
      resourceAllocation: '',
      plannedUseOfFunds: '',
    },
    partE: {
      publicOfferingType: '',
      reasonsForOffer: '',
      fundraisingTargetCurrency: null,
      fundraisingTargetCurrencyCode: 'EUR',
      fundraisingTargetUnits: null,
      fundraisingTargetTokenId: '',
      minSubscriptionCurrency: null,
      minSubscriptionCurrencyCode: 'EUR',
      minSubscriptionUnits: null,
      minSubscriptionTokenId: '',
      maxSubscriptionCurrency: null,
      maxSubscriptionCurrencyCode: 'EUR',
      maxSubscriptionUnits: null,
      maxSubscriptionTokenId: '',
      oversubscriptionAcceptance: false,
      oversubscriptionAllocation: '',
      issuePrice: null,
      issuePriceCurrency: 'EUR',
      issuePriceOtherToken: '',
      subscriptionFeeCurrency: null,
      subscriptionFeeCurrencyCode: 'EUR',
      subscriptionFeeUnits: null,
      subscriptionFeeTokenId: '',
      priceMethod: '',
      totalOfferedTokens: null,
      targetedHolders: '',
      holderRestrictions: '',
      reimbursementNotice: false,
      refundMechanism: '',
      refundTimeline: '',
      offerPhases: '',
      earlyPurchaseDiscount: '',
      timeLimitedOffer: false,
      subscriptionPeriodStart: '',
      subscriptionPeriodEnd: '',
      safeguardingArrangements: '',
      paymentMethods: '',
      reimbursementMethods: '',
      rightOfWithdrawal: '',
      transferOfTokens: '',
      transferSchedule: '',
      purchaserRequirements: '',
      caspName: '',
      caspIdentifier: '',
      placementForm: '',
      tradingPlatformName: '',
      tradingPlatformMIC: '',
      tradingPlatformAccess: '',
      involvedCosts: '',
      offerExpenses: '',
      conflictsOfInterest: '',
      applicableLaw: '',
      competentCourt: '',
    },
    partF: {
      cryptoAssetType: '',
      tokenFunctionality: '',
      plannedFunctionalities: '',
      whitepaperType: 'OtherToken',
      submissionType: '',
      tokenCharacteristics: '',
      commercialName: '',
      issuerWebsite: '',
      startingDate: '',
      publicationDate: '',
      otherServices: '',
      whitepaperLanguages: '',
      digitalTokenIdentifier: '',
      fungibleGroupIdentifier: '',
      voluntaryDataFlag: false,
      personalDataFlag: false,
      leiEligibility: false,
      homeMemberState: '',
      hostMemberStates: [],
    },
    partG: {
      purchaserRightsObligations: '',
      exerciseOfRights: '',
      modificationConditions: '',
      futurePublicOffers: '',
      issuerRetainedTokens: null,
      utilityTokenClassification: false,
      keyFeaturesUtility: '',
      utilityTokenRedemption: '',
      nonTradingRequest: false,
      purchaseSaleModalities: '',
      transferRestrictions: '',
      supplyAdjustmentProtocols: false,
      supplyAdjustmentMechanisms: '',
      tokenValueProtection: false,
      tokenValueProtectionDescription: '',
      compensationSchemes: false,
      compensationSchemesDescription: '',
      applicableLaw: '',
      competentCourt: '',
    },
    partH: {
      distributedLedgerTechnology: '',
      protocolsAndStandards: '',
      technologyUsed: '',
      consensusMechanism: '',
      incentiveMechanisms: '',
      useDLT: false,
      dltFunctionalityDescription: '',
      audit: false,
      auditOutcome: '',
    },
    partI: {
      offerRelatedRisks: '',
      issuerRelatedRisks: '',
      tokenRelatedRisks: '',
      projectImplementationRisks: '',
      technologyRelatedRisks: '',
      mitigationMeasures: '',
    },
    partJ: {
      adverseImpacts: '',
      sustainabilityName: '',
      sustainabilityLEI: '',
      cryptoAssetNameSustainability: '',
      consensusMechanism: '',
      incentiveMechanisms: '',
      periodStart: '',
      periodEnd: '',
      energyConsumption: null,
      energyConsumptionMethodology: '',
      renewableEnergyConsumption: null,
      energyIntensity: null,
      scope1GHGEmissions: null,
      scope2GHGEmissions: null,
      ghgIntensity: null,
      keyEnergyMethodology: '',
      keyGHGMethodology: '',
      energyMix: null,
      energyUseReductionAbsolute: null,
      energyUseReductionPercent: null,
      carbonIntensity: null,
      scope3GHGEmissions: null,
      ghgReductionTargets: '',
      weeeGeneration: null,
      nonRecycledWEEERatio: null,
      hazardousWaste: null,
      wasteAllTypes: null,
      nonRecycledWasteRatio: null,
      wasteIntensity: null,
      wasteReductionTargets: '',
      naturalResourcesImpact: '',
      naturalResourcesReductionTargets: '',
      waterUse: null,
      nonRecycledWaterRatio: null,
      otherEnergyMethodology: '',
      otherGHGMethodology: '',
      wasteMethodology: '',
      naturalResourcesMethodology: '',
    },
  }
}

// Action types
type WhitepaperAction =
  | { type: 'SET_DATA'; payload: WhitepaperData }
  | {
      type: 'UPDATE_SECTION'
      section: SectionId
      payload: Partial<WhitepaperData[SectionId]>
    }
  | { type: 'ADD_MANAGEMENT_MEMBER'; section: 'partA' | 'partB' | 'partC' }
  | {
      type: 'REMOVE_MANAGEMENT_MEMBER'
      section: 'partA' | 'partB' | 'partC'
      index: number
    }
  | {
      type: 'UPDATE_MANAGEMENT_MEMBER'
      section: 'partA' | 'partB' | 'partC'
      index: number
      payload: Partial<ManagementBodyMember>
    }
  | { type: 'ADD_PROJECT_PERSON' }
  | { type: 'REMOVE_PROJECT_PERSON'; index: number }
  | {
      type: 'UPDATE_PROJECT_PERSON'
      index: number
      payload: Partial<ProjectPerson>
    }
  | { type: 'RESET' }

// Reducer
function whitepaperReducer(
  state: WhitepaperData,
  action: WhitepaperAction
): WhitepaperData {
  switch (action.type) {
    case 'SET_DATA':
      return action.payload

    case 'UPDATE_SECTION':
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        [action.section]: {
          ...state[action.section],
          ...action.payload,
        },
      }

    case 'ADD_MANAGEMENT_MEMBER': {
      const section = state[action.section] as PartA | PartB | PartC
      const newId =
        Math.max(...section.managementBodyMembers.map((m) => m.id), 0) + 1
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        [action.section]: {
          ...section,
          managementBodyMembers: [
            ...section.managementBodyMembers,
            createEmptyMember(newId),
          ],
        },
      }
    }

    case 'REMOVE_MANAGEMENT_MEMBER': {
      const section = state[action.section] as PartA | PartB | PartC
      if (section.managementBodyMembers.length <= 1) return state
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        [action.section]: {
          ...section,
          managementBodyMembers: section.managementBodyMembers.filter(
            (_, i) => i !== action.index
          ),
        },
      }
    }

    case 'UPDATE_MANAGEMENT_MEMBER': {
      const section = state[action.section] as PartA | PartB | PartC
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        [action.section]: {
          ...section,
          managementBodyMembers: section.managementBodyMembers.map((m, i) =>
            i === action.index ? { ...m, ...action.payload } : m
          ),
        },
      }
    }

    case 'ADD_PROJECT_PERSON': {
      const newId =
        Math.max(...state.partD.personsInvolved.map((p) => p.id), 0) + 1
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        partD: {
          ...state.partD,
          personsInvolved: [
            ...state.partD.personsInvolved,
            createEmptyPerson(newId),
          ],
        },
      }
    }

    case 'REMOVE_PROJECT_PERSON': {
      if (state.partD.personsInvolved.length <= 1) return state
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        partD: {
          ...state.partD,
          personsInvolved: state.partD.personsInvolved.filter(
            (_, i) => i !== action.index
          ),
        },
      }
    }

    case 'UPDATE_PROJECT_PERSON':
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        partD: {
          ...state.partD,
          personsInvolved: state.partD.personsInvolved.map((p, i) =>
            i === action.index ? { ...p, ...action.payload } : p
          ),
        },
      }

    case 'RESET':
      return createInitialWhitepaperData()

    default:
      return state
  }
}

// Section completion stats
export interface SectionStats {
  filled: number
  total: number
  percentage: number
}

// Resolve a dotted path (e.g. "registeredAddress.country") against section data
function getFieldValue(data: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.')
  let current: unknown = data
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current
}

// Convert a camelCase field path to a readable label
function fieldPathToLabel(path: string): string {
  return path
    .split('.')
    .map((part) =>
      part
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (c) => c.toUpperCase())
        .trim()
    )
    .join(' — ')
}

// Check whether a single value counts as "filled"
function isFieldFilled(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return false
  if (typeof value === 'boolean') return true
  if (typeof value === 'number') return true
  if (typeof value === 'string') return value.trim() !== ''
  return false
}

// Context value type
interface WhitepaperContextValue {
  data: WhitepaperData
  updateSection: <T extends SectionId>(
    section: T,
    payload: Partial<WhitepaperData[T]>
  ) => void
  setData: (data: WhitepaperData) => void
  reset: () => void
  addManagementMember: (section: 'partA' | 'partB' | 'partC') => void
  removeManagementMember: (
    section: 'partA' | 'partB' | 'partC',
    index: number
  ) => void
  updateManagementMember: (
    section: 'partA' | 'partB' | 'partC',
    index: number,
    payload: Partial<ManagementBodyMember>
  ) => void
  addProjectPerson: () => void
  removeProjectPerson: (index: number) => void
  updateProjectPerson: (index: number, payload: Partial<ProjectPerson>) => void
  getSectionStats: (sectionId: SectionId) => SectionStats
  getTotalStats: () => SectionStats
  getIncompleteFields: () => { section: string; fields: string[] }[]
}

const WhitepaperContext = createContext<WhitepaperContextValue | null>(null)

// Provider
export function WhitepaperProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(
    whitepaperReducer,
    null,
    createInitialWhitepaperData
  )

  const updateSection = useCallback(
    <T extends SectionId>(section: T, payload: Partial<WhitepaperData[T]>) => {
      dispatch({
        type: 'UPDATE_SECTION',
        section,
        payload: payload as Partial<WhitepaperData[SectionId]>,
      })
    },
    []
  )

  const setData = useCallback((newData: WhitepaperData) => {
    dispatch({ type: 'SET_DATA', payload: newData })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  const addManagementMember = useCallback(
    (section: 'partA' | 'partB' | 'partC') => {
      dispatch({ type: 'ADD_MANAGEMENT_MEMBER', section })
    },
    []
  )

  const removeManagementMember = useCallback(
    (section: 'partA' | 'partB' | 'partC', index: number) => {
      dispatch({ type: 'REMOVE_MANAGEMENT_MEMBER', section, index })
    },
    []
  )

  const updateManagementMember = useCallback(
    (
      section: 'partA' | 'partB' | 'partC',
      index: number,
      payload: Partial<ManagementBodyMember>
    ) => {
      dispatch({ type: 'UPDATE_MANAGEMENT_MEMBER', section, index, payload })
    },
    []
  )

  const addProjectPerson = useCallback(() => {
    dispatch({ type: 'ADD_PROJECT_PERSON' })
  }, [])

  const removeProjectPerson = useCallback((index: number) => {
    dispatch({ type: 'REMOVE_PROJECT_PERSON', index })
  }, [])

  const updateProjectPerson = useCallback(
    (index: number, payload: Partial<ProjectPerson>) => {
      dispatch({ type: 'UPDATE_PROJECT_PERSON', index, payload })
    },
    []
  )

  const getSectionStats = useCallback(
    (sectionId: SectionId): SectionStats => {
      const sectionData = data[sectionId] as unknown as Record<string, unknown>
      const fields = SECTION_FIELD_DEFINITIONS[sectionId]

      let filled = 0
      let total = 0

      for (const field of fields) {
        // Skip optional fields entirely
        if (!field.required && !field.condition) continue

        // For conditional fields, check if the condition is met
        if (field.condition) {
          const depValue = getFieldValue(sectionData, field.condition.dependsOn)
          if (depValue !== field.condition.when) continue
        }

        total++
        if (isFieldFilled(getFieldValue(sectionData, field.path))) {
          filled++
        }
      }

      // Add repeatable items (all member/person fields are required)
      if (
        sectionId === 'partA' ||
        (sectionId === 'partB' &&
          (sectionData as unknown as PartB).isDifferentFromOfferor === true) ||
        (sectionId === 'partC' &&
          (sectionData as unknown as PartC).isApplicable === true)
      ) {
        const section = sectionData as unknown as PartA | PartB | PartC
        for (const member of section.managementBodyMembers) {
          const memberData = member as unknown as Record<string, unknown>
          for (const f of MANAGEMENT_MEMBER_FIELDS) {
            if (!f.required) continue
            total++
            if (isFieldFilled(getFieldValue(memberData, f.path))) filled++
          }
        }
      }

      if (sectionId === 'partD') {
        const section = sectionData as unknown as PartD
        for (const person of section.personsInvolved) {
          const personData = person as unknown as Record<string, unknown>
          for (const f of PROJECT_PERSON_FIELDS) {
            if (!f.required) continue
            total++
            if (isFieldFilled(getFieldValue(personData, f.path))) filled++
          }
        }
      }

      return {
        filled,
        total,
        percentage: total > 0 ? Math.round((filled / total) * 100) : 100,
      }
    },
    [data]
  )

  const getTotalStats = useCallback((): SectionStats => {
    let totalFilled = 0
    let totalFields = 0

    for (const section of SECTIONS) {
      const stats = getSectionStats(section.id)
      totalFilled += stats.filled
      totalFields += stats.total
    }

    return {
      filled: totalFilled,
      total: totalFields,
      percentage:
        totalFields > 0 ? Math.round((totalFilled / totalFields) * 100) : 0,
    }
  }, [getSectionStats])

  const getIncompleteFields = useCallback((): {
    section: string
    fields: string[]
  }[] => {
    const result: { section: string; fields: string[] }[] = []

    for (const section of SECTIONS) {
      const sectionData = data[section.id] as unknown as Record<string, unknown>
      const fields = SECTION_FIELD_DEFINITIONS[section.id]
      const missing: string[] = []

      for (const field of fields) {
        if (!field.required && !field.condition) continue

        if (field.condition) {
          const depValue = getFieldValue(sectionData, field.condition.dependsOn)
          if (depValue !== field.condition.when) continue
        }

        if (!isFieldFilled(getFieldValue(sectionData, field.path))) {
          missing.push(fieldPathToLabel(field.path))
        }
      }

      // Check repeatable items
      if (
        section.id === 'partA' ||
        (section.id === 'partB' &&
          (sectionData as unknown as PartB).isDifferentFromOfferor === true) ||
        (section.id === 'partC' &&
          (sectionData as unknown as PartC).isApplicable === true)
      ) {
        const s = sectionData as unknown as PartA | PartB | PartC
        s.managementBodyMembers.forEach((member, i) => {
          const memberData = member as unknown as Record<string, unknown>
          for (const f of MANAGEMENT_MEMBER_FIELDS) {
            if (!f.required) continue
            if (!isFieldFilled(getFieldValue(memberData, f.path))) {
              missing.push(`Member #${i + 1} — ${fieldPathToLabel(f.path)}`)
            }
          }
        })
      }

      if (section.id === 'partD') {
        const s = sectionData as unknown as PartD
        s.personsInvolved.forEach((person, i) => {
          const personData = person as unknown as Record<string, unknown>
          for (const f of PROJECT_PERSON_FIELDS) {
            if (!f.required) continue
            if (!isFieldFilled(getFieldValue(personData, f.path))) {
              missing.push(`Person #${i + 1} — ${fieldPathToLabel(f.path)}`)
            }
          }
        })
      }

      if (missing.length > 0) {
        result.push({ section: section.shortLabel, fields: missing })
      }
    }

    return result
  }, [data])

  const value = useMemo(
    () => ({
      data,
      updateSection,
      setData,
      reset,
      addManagementMember,
      removeManagementMember,
      updateManagementMember,
      addProjectPerson,
      removeProjectPerson,
      updateProjectPerson,
      getSectionStats,
      getTotalStats,
      getIncompleteFields,
    }),
    [
      data,
      updateSection,
      setData,
      reset,
      addManagementMember,
      removeManagementMember,
      updateManagementMember,
      addProjectPerson,
      removeProjectPerson,
      updateProjectPerson,
      getSectionStats,
      getTotalStats,
      getIncompleteFields,
    ]
  )

  return (
    <WhitepaperContext.Provider value={value}>
      {children}
    </WhitepaperContext.Provider>
  )
}

// Hook
export function useWhitepaper() {
  const context = useContext(WhitepaperContext)
  if (!context) {
    throw new Error('useWhitepaper must be used within a WhitepaperProvider')
  }
  return context
}
