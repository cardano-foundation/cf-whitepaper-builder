'use client'

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useState,
} from 'react'

import { isWhitepaperDraft } from '@/lib/draft-io'
import { MAX_TABLE_ROWS, migrateDraft } from '@/lib/othr/draft-migration'
import {
  type OthrEvaluation,
  type OthrFieldState,
  evaluateOthr,
  getCompletionStats,
  getFieldState as getOthrFieldState,
} from '@/lib/othr/evaluate'
import { type Table2Issue, getTable2Issues } from '@/lib/othr/facts'
import {
  createEmptyMember,
  createEmptyPerson,
  createInitialWhitepaperData,
} from '@/lib/othr/initial-data'
import {
  getNavigationSections,
  getRepeatableItemCount,
  getTokenFieldStorageKey,
  getTokenSchema,
  isTokenFieldFilled,
} from '@/lib/token-config'
import {
  getRegulatoryTokenFieldError,
  isRegulatoryTokenFieldRequired,
} from '@/lib/token-validation'
import type {
  NavigationSectionId,
  RegulatoryTokenType,
  TokenFieldValue,
  TokenType,
} from '@/lib/types/token'
import type {
  ManagementBodyMember,
  PartA,
  PartB,
  PartC,
  ProjectPerson,
  SectionId,
  WhitepaperData,
} from '@/lib/types/whitepaper'
import { SECTIONS } from '@/lib/types/whitepaper'

export { createInitialWhitepaperData, isWhitepaperDraft }
export type { OthrFieldState }

/**
 * Normalises a parsed draft (any version) into the current shape. Drafts are
 * validated field by field; see lib/othr/draft-migration.ts. Use
 * parseDraftJson() from lib/draft-io.ts to also get the migration warnings.
 */
export function normalizeWhitepaperData(
  value: unknown,
  fallbackTokenType: TokenType = 'OTHR'
): WhitepaperData {
  return migrateDraft(value, fallbackTokenType).data
}

type EntitySection = 'partA' | 'partB' | 'partC'

// Action types
type WhitepaperAction =
  | { type: 'SET_DATA'; payload: WhitepaperData }
  | {
      type: 'UPDATE_SECTION'
      section: SectionId
      payload: Partial<WhitepaperData[SectionId]>
    }
  | { type: 'ADD_MANAGEMENT_MEMBER'; section: EntitySection }
  | {
      type: 'REMOVE_MANAGEMENT_MEMBER'
      section: EntitySection
      index: number
    }
  | {
      type: 'UPDATE_MANAGEMENT_MEMBER'
      section: EntitySection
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
  | {
      type: 'UPDATE_VARIANT_FIELD'
      fieldId: string
      value: TokenFieldValue
    }
  | {
      type: 'UPDATE_VARIANT_FIELDS'
      values: Record<string, TokenFieldValue>
    }
  | { type: 'SET_LOGO'; logoData: string | null }
  | { type: 'RESET' }

function nextId(items: readonly { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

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

    case 'UPDATE_VARIANT_FIELD':
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        variantFields: {
          ...state.variantFields,
          [action.fieldId]: action.value,
        },
      }

    case 'UPDATE_VARIANT_FIELDS':
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        variantFields: {
          ...state.variantFields,
          ...action.values,
        },
      }

    case 'ADD_MANAGEMENT_MEMBER': {
      const section = state[action.section] as PartA | PartB | PartC
      if (section.managementBodyMembers.length >= MAX_TABLE_ROWS) return state
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        [action.section]: {
          ...section,
          managementBodyMembers: [
            ...section.managementBodyMembers,
            createEmptyMember(nextId(section.managementBodyMembers)),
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
            i === action.index ? { ...m, ...action.payload, id: m.id } : m
          ),
        },
      }
    }

    case 'ADD_PROJECT_PERSON': {
      if (state.partD.personsInvolved.length >= MAX_TABLE_ROWS) return state
      return {
        ...state,
        updatedAt: new Date().toISOString(),
        partD: {
          ...state.partD,
          personsInvolved: [
            ...state.partD.personsInvolved,
            createEmptyPerson(nextId(state.partD.personsInvolved)),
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
            i === action.index ? { ...p, ...action.payload, id: p.id } : p
          ),
        },
      }

    case 'SET_LOGO': {
      if ((state.logoData ?? null) === action.logoData) return state
      const next: WhitepaperData = {
        ...state,
        updatedAt: new Date().toISOString(),
      }
      if (action.logoData) next.logoData = action.logoData
      else delete next.logoData
      return next
    }

    case 'RESET':
      return createInitialWhitepaperData(state.tokenType)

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

const NOT_APPLICABLE_FIELD: OthrFieldState = {
  applies: true,
  required: false,
  recommended: false,
}

// Context value type
interface WhitepaperContextValue {
  data: WhitepaperData
  /**
   * Increments whenever the whole draft is replaced (setData, reset). Use it
   * as a React key for local state that is initialised from the draft.
   */
  draftRevision: number
  updateSection: <T extends SectionId>(
    section: T,
    payload: Partial<WhitepaperData[T]>
  ) => void
  setData: (data: WhitepaperData) => void
  reset: () => void
  addManagementMember: (section: EntitySection) => void
  removeManagementMember: (section: EntitySection, index: number) => void
  updateManagementMember: (
    section: EntitySection,
    index: number,
    payload: Partial<ManagementBodyMember>
  ) => void
  addProjectPerson: () => void
  removeProjectPerson: (index: number) => void
  updateProjectPerson: (index: number, payload: Partial<ProjectPerson>) => void
  updateVariantField: (fieldId: string, value: TokenFieldValue) => void
  updateVariantFields: (values: Record<string, TokenFieldValue>) => void
  /** Sets or (with null) removes the export logo stored in the draft. */
  setLogoData: (logoData: string | null) => void
  getSectionStats: (sectionId: NavigationSectionId) => SectionStats
  getTotalStats: () => SectionStats
  /** Required fields that are missing or invalid, grouped by section. */
  getIncompleteFields: () => { section: string; fields: string[] }[]
  /**
   * OTHR: whether a form field applies, is required/recommended and its
   * validation error. Keys are mapping keys ('partA.name') or, for table
   * rows, '<list>.<index>.<field>' (see lib/othr/evaluate.ts).
   */
  getFieldState: (stateKey: string) => OthrFieldState
  /** OTHR: all export issues (errors first), the same as buildTable2Report().issues. */
  getOthrIssues: () => Table2Issue[]
}

const WhitepaperContext = createContext<WhitepaperContextValue | null>(null)

function getRegulatorySectionStats(
  data: WhitepaperData,
  tokenType: RegulatoryTokenType,
  sectionId: NavigationSectionId
): SectionStats {
  const section = getTokenSchema(tokenType)?.sections.find(
    (candidate) => candidate.id === sectionId
  )
  let filled = 0
  let total = 0
  for (const group of section?.groups ?? []) {
    // Same count as the form, the export issues and the exporter.
    const itemCount = getRepeatableItemCount(group, data.variantFields)
    for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
      for (const field of group.fields) {
        if (field.hidden) continue
        const storageKey = getTokenFieldStorageKey(
          field,
          group.repeatable ? itemIndex : undefined
        )
        const value = data.variantFields[storageKey]
        const isRequired = isRegulatoryTokenFieldRequired(
          tokenType,
          field,
          data.variantFields
        )
        const isFilled = isTokenFieldFilled(value)
        const error = isFilled
          ? getRegulatoryTokenFieldError(field, value)
          : undefined
        if (!isRequired) {
          // Optional values do not improve completion, but an invalid value
          // must prevent the document from appearing complete.
          if (error) total++
          continue
        }
        total++
        if (isFilled && !error) filled++
      }
    }
  }
  return {
    filled,
    total,
    percentage: total > 0 ? Math.round((filled / total) * 100) : 100,
  }
}

function getRegulatoryIncompleteFields(
  data: WhitepaperData,
  tokenType: RegulatoryTokenType
): { section: string; fields: string[] }[] {
  const result: { section: string; fields: string[] }[] = []
  const schema = getTokenSchema(tokenType)
  for (const section of schema?.sections ?? []) {
    const missing: string[] = []
    for (const group of section.groups) {
      // Same count as the form, the export issues and the exporter.
      const itemCount = getRepeatableItemCount(group, data.variantFields)
      for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
        for (const field of group.fields) {
          if (field.hidden) continue
          const storageKey = getTokenFieldStorageKey(
            field,
            group.repeatable ? itemIndex : undefined
          )
          const value = data.variantFields[storageKey]
          const isFilled = isTokenFieldFilled(value)
          const error = isFilled
            ? getRegulatoryTokenFieldError(field, value)
            : undefined
          const isRequired = isRegulatoryTokenFieldRequired(
            tokenType,
            field,
            data.variantFields
          )
          if ((isRequired && !isFilled) || error) {
            missing.push(
              group.repeatable
                ? `${group.repeatable.itemLabel} #${itemIndex + 1} — ${field.label}`
                : field.label
            )
          }
        }
      }
    }
    if (missing.length > 0) {
      result.push({ section: section.shortLabel, fields: missing })
    }
  }
  return result
}

/** OTHR: error-level issues grouped by section, labelled with field codes. */
export function groupOthrErrorsBySection(
  issues: readonly Table2Issue[]
): { section: string; fields: string[] }[] {
  const result: { section: string; fields: string[] }[] = []
  for (const section of SECTIONS) {
    const fields = issues
      .filter(
        (issue) => issue.severity === 'error' && issue.sectionId === section.id
      )
      .map((issue) => issue.label)
    if (fields.length > 0) {
      result.push({ section: section.shortLabel, fields: [...new Set(fields)] })
    }
  }
  return result
}

// Provider
export function WhitepaperProvider({
  children,
  initialTokenType = 'OTHR',
}: {
  children: ReactNode
  initialTokenType?: TokenType
}) {
  const [data, dispatch] = useReducer(
    whitepaperReducer,
    initialTokenType,
    createInitialWhitepaperData
  )
  const [draftRevision, setDraftRevision] = useState(0)

  const othrEvaluation = useMemo<OthrEvaluation | null>(
    () => (data.tokenType === 'OTHR' ? evaluateOthr(data) : null),
    [data]
  )
  const othrIssues = useMemo<Table2Issue[]>(
    () => (othrEvaluation ? getTable2Issues(othrEvaluation) : []),
    [othrEvaluation]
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
    dispatch({
      type: 'SET_DATA',
      payload: normalizeWhitepaperData(newData, newData.tokenType),
    })
    setDraftRevision((revision) => revision + 1)
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
    setDraftRevision((revision) => revision + 1)
  }, [])

  const addManagementMember = useCallback((section: EntitySection) => {
    dispatch({ type: 'ADD_MANAGEMENT_MEMBER', section })
  }, [])

  const removeManagementMember = useCallback(
    (section: EntitySection, index: number) => {
      dispatch({ type: 'REMOVE_MANAGEMENT_MEMBER', section, index })
    },
    []
  )

  const updateManagementMember = useCallback(
    (
      section: EntitySection,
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

  const updateVariantField = useCallback(
    (fieldId: string, value: TokenFieldValue) => {
      dispatch({ type: 'UPDATE_VARIANT_FIELD', fieldId, value })
    },
    []
  )

  const updateVariantFields = useCallback(
    (values: Record<string, TokenFieldValue>) => {
      dispatch({ type: 'UPDATE_VARIANT_FIELDS', values })
    },
    []
  )

  const setLogoData = useCallback((logoData: string | null) => {
    dispatch({ type: 'SET_LOGO', logoData })
  }, [])

  const getSectionStats = useCallback(
    (sectionId: NavigationSectionId): SectionStats => {
      if (data.tokenType !== 'OTHR') {
        return getRegulatorySectionStats(data, data.tokenType, sectionId)
      }
      if (!othrEvaluation || sectionId === 'partAA') {
        return { filled: 0, total: 0, percentage: 100 }
      }
      return getCompletionStats(othrEvaluation, sectionId)
    },
    [data, othrEvaluation]
  )

  const getTotalStats = useCallback((): SectionStats => {
    let totalFilled = 0
    let totalFields = 0

    for (const section of getNavigationSections(data.tokenType)) {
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
  }, [data.tokenType, getSectionStats])

  const getIncompleteFields = useCallback((): {
    section: string
    fields: string[]
  }[] => {
    if (data.tokenType !== 'OTHR') {
      return getRegulatoryIncompleteFields(data, data.tokenType)
    }
    return groupOthrErrorsBySection(othrIssues)
  }, [data, othrIssues])

  const getFieldState = useCallback(
    (stateKey: string): OthrFieldState =>
      othrEvaluation
        ? getOthrFieldState(othrEvaluation, stateKey)
        : NOT_APPLICABLE_FIELD,
    [othrEvaluation]
  )

  const getOthrIssues = useCallback(() => othrIssues, [othrIssues])

  const value = useMemo(
    () => ({
      data,
      draftRevision,
      updateSection,
      setData,
      reset,
      addManagementMember,
      removeManagementMember,
      updateManagementMember,
      addProjectPerson,
      removeProjectPerson,
      updateProjectPerson,
      updateVariantField,
      updateVariantFields,
      setLogoData,
      getSectionStats,
      getTotalStats,
      getIncompleteFields,
      getFieldState,
      getOthrIssues,
    }),
    [
      data,
      draftRevision,
      updateSection,
      setData,
      reset,
      addManagementMember,
      removeManagementMember,
      updateManagementMember,
      addProjectPerson,
      removeProjectPerson,
      updateProjectPerson,
      updateVariantField,
      updateVariantFields,
      setLogoData,
      getSectionStats,
      getTotalStats,
      getIncompleteFields,
      getFieldState,
      getOthrIssues,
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
