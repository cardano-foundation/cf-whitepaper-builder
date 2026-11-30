/**
 * Evaluates the OTHR mapping against a draft: which fields apply, which are
 * filled and valid, which facts will be reported, and which requirements are
 * open. The same evaluation drives buildTable2Report() (facts and issues),
 * the completion counters and the per-field state shown in the form, so they
 * cannot disagree.
 */
import {
  getCountryName,
  getCountryUri,
  isIsoCountryCode,
} from '@/lib/iso-countries'
import { getCurrencyUri, isCurrencyCode } from '@/lib/othr/currencies'
import {
  getMemberStateName,
  getMemberStateUri,
  isMemberStateCode,
  sortMemberStates,
} from '@/lib/othr/enums'
import {
  type RowList,
  TABLE2_MAPPING,
  type Table2Mapping,
} from '@/lib/othr/mapping'
import { APP_RULES, type Requirement, type RuleContext } from '@/lib/othr/rules'
import { TABLE2_NODES } from '@/lib/othr/table2-schema'
import type { Table2FactValue } from '@/lib/othr/types'
import type { SectionId, WhitepaperData } from '@/lib/types/whitepaper'
import {
  isValidIsoDateString,
  validateDTI,
  validateEmail,
  validateInteger,
  validateLEI,
  validateMIC,
  validatePhone,
  validateURL,
} from '@/lib/validation/validators'

export interface FieldEvaluation {
  mapping: Table2Mapping
  /** Unique per input: the mapping key, or '<list>.<index>.<field>' for rows */
  stateKey: string
  /** DOM id of the input (see getFieldId / getRowFieldId) */
  fieldId: string
  /** 1-based row number for typed-axis line items */
  row?: number
  /** ITS field code, e.g. 'A.3' */
  code: string
  /** Label including the row number for line items */
  label: string
  applies: boolean
  filled: boolean
  /** Validation error of a filled value; such values are not reported */
  error?: string
  /** Fact reported for this field, when it applies, is filled and is valid */
  fact: Table2FactValue | null
  /** Open or satisfied requirement while the field applies */
  requirement: Requirement | null
}

export interface OthrEvaluation {
  data: WhitepaperData
  fields: FieldEvaluation[]
  byStateKey: ReadonlyMap<string, FieldEvaluation>
  /** Mapping keys with at least one reported fact */
  reportedKeys: ReadonlySet<string>
}

const NODE_CODES: ReadonlyMap<string, string> = new Map(
  TABLE2_NODES.map((node) => [node.qname, node.code || node.parentCode])
)

export function getItsCode(qname: string): string {
  return NODE_CODES.get(qname) ?? ''
}

/** DOM id of a form input, derived from its key: 'partA.name' -> 'partA-name'. */
export function getFieldId(key: string): string {
  return key.replace(/\./g, '-')
}

/** DOM id of a line-item input, keyed on the item's stable id. */
export function getRowFieldId(
  list: RowList,
  itemId: number,
  field: string
): string {
  return `${getFieldId(list)}-${itemId}-${field}`
}

/** State key of a line-item input. */
export function getRowStateKey(
  list: RowList,
  index: number,
  field: string
): string {
  return `${list}.${index}.${field}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Resolves a dotted path against the draft. */
export function getPathValue(data: WhitepaperData, key: string): unknown {
  let current: unknown = data
  for (const part of key.split('.')) {
    if (!isRecord(current)) return undefined
    current = current[part]
  }
  return current
}

function getRowItems(
  data: WhitepaperData,
  list: RowList
): readonly Record<string, unknown>[] {
  const value = getPathValue(data, list)
  return Array.isArray(value) ? value.filter(isRecord) : []
}

interface Converted {
  filled: boolean
  error?: string
  fact: Table2FactValue | null
}

const EMPTY: Converted = { filled: false, fact: null }

function textFormatError(
  format: 'email' | 'phone' | 'url' | 'dti' | 'mic',
  value: string
): string | undefined {
  switch (format) {
    case 'email':
      return validateEmail(value).error
    case 'phone':
      return validatePhone(value).error
    case 'url':
      return validateURL(value).error
    case 'dti':
      return validateDTI(value).error
    case 'mic':
      return validateMIC(value).error
  }
}

function numberError(
  mapping: Extract<Table2Mapping, { kind: 'number' }>,
  value: number
): string | undefined {
  if (!Number.isFinite(value)) return 'Value must be a number'
  if (mapping.numberKind === 'integer') {
    // No implicit upper bound: E.12 and G.5 can exceed 2^53 tokens.
    return validateInteger(
      value,
      mapping.min ?? Number.NEGATIVE_INFINITY,
      mapping.max ?? Number.POSITIVE_INFINITY
    ).error
  }
  if (mapping.min !== undefined && value < mapping.min) {
    return mapping.min === 0
      ? 'Value cannot be negative'
      : `Value must be at least ${mapping.min}`
  }
  if (mapping.max !== undefined && value > mapping.max) {
    return mapping.numberKind === 'percent'
      ? 'Percentage must be between 0 and 100'
      : `Value must be at most ${mapping.max}`
  }
  return undefined
}

function convert(
  mapping: Table2Mapping,
  raw: unknown,
  data: WhitepaperData
): Converted {
  switch (mapping.kind) {
    case 'computed': {
      const fact = mapping.compute(data)
      return { filled: fact !== null, fact }
    }
    case 'text': {
      if (typeof raw !== 'string' || raw.trim() === '') return EMPTY
      const value = raw.trim()
      const error = mapping.format
        ? textFormatError(mapping.format, value)
        : undefined
      const normalized =
        mapping.format === 'dti' || mapping.format === 'mic'
          ? value.toUpperCase()
          : value
      return {
        filled: true,
        error,
        fact: error ? null : { kind: 'text', text: normalized },
      }
    }
    case 'markdown': {
      if (typeof raw !== 'string' || raw.trim() === '') return EMPTY
      return { filled: true, fact: { kind: 'markdown', markdown: raw.trim() } }
    }
    case 'lei': {
      if (typeof raw !== 'string' || raw.trim() === '') return EMPTY
      const error = validateLEI(raw).error
      return {
        filled: true,
        error,
        fact: error ? null : { kind: 'text', text: raw.trim().toUpperCase() },
      }
    }
    case 'date': {
      if (typeof raw !== 'string' || raw.trim() === '') return EMPTY
      const value = raw.trim()
      if (!isValidIsoDateString(value)) {
        return {
          filled: true,
          error: /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? 'This date does not exist'
            : 'Date must be in YYYY-MM-DD format',
          fact: null,
        }
      }
      return { filled: true, fact: { kind: 'date', iso: value } }
    }
    case 'boolean': {
      if (typeof raw !== 'boolean') return EMPTY
      return { filled: true, fact: { kind: 'boolean', value: raw } }
    }
    case 'number': {
      if (typeof raw !== 'number') return EMPTY
      let error = numberError(mapping, raw)
      let unit: string | undefined
      if (!error && mapping.numberKind === 'monetary') {
        const currency = mapping.currencyKey
          ? getPathValue(data, mapping.currencyKey)
          : undefined
        if (isCurrencyCode(currency)) unit = currency
        else error = APP_RULES['APP-currency']
      }
      return {
        filled: true,
        error,
        fact: error ? null : { kind: 'number', value: raw, unit },
      }
    }
    case 'enum': {
      if (typeof raw !== 'string' || raw === '') return EMPTY
      const option = mapping.options.find((candidate) => candidate.code === raw)
      const uri = mapping.uris[raw]
      if (!option || !uri) {
        return {
          filled: true,
          error: 'Choose one of the listed options',
          fact: null,
        }
      }
      return { filled: true, fact: { kind: 'enum', uri, label: option.name } }
    }
    case 'country': {
      if (typeof raw !== 'string' || raw === '') return EMPTY
      if (!isIsoCountryCode(raw)) {
        return {
          filled: true,
          error: 'Choose a country from the list',
          fact: null,
        }
      }
      return {
        filled: true,
        fact: {
          kind: 'enum',
          uri: getCountryUri(raw),
          label: getCountryName(raw),
        },
      }
    }
    case 'memberState': {
      if (typeof raw !== 'string' || raw === '') return EMPTY
      if (!isMemberStateCode(raw)) {
        return {
          filled: true,
          error: 'Choose a Member State from the list',
          fact: null,
        }
      }
      return {
        filled: true,
        fact: {
          kind: 'enum',
          uri: getMemberStateUri(raw),
          label: getMemberStateName(raw),
        },
      }
    }
    case 'memberStateSet': {
      if (!Array.isArray(raw)) return EMPTY
      const codes = sortMemberStates(raw.filter(isMemberStateCode))
      if (codes.length === 0) return EMPTY
      return {
        filled: true,
        fact: {
          kind: 'enumSet',
          options: codes.map((code) => ({
            uri: getMemberStateUri(code),
            label: getMemberStateName(code),
          })),
        },
      }
    }
    case 'currency': {
      if (typeof raw !== 'string' || raw === '') return EMPTY
      if (!isCurrencyCode(raw)) {
        return {
          filled: true,
          error: 'Choose a currency from the list',
          fact: null,
        }
      }
      return {
        filled: true,
        fact: { kind: 'enum', uri: getCurrencyUri(raw), label: raw },
      }
    }
  }
}

/** Evaluates every mapping entry (and every line item) against the draft. */
export function evaluateOthr(data: WhitepaperData): OthrEvaluation {
  const fields: FieldEvaluation[] = []

  for (const mapping of TABLE2_MAPPING) {
    const applies = mapping.applies ? mapping.applies(data) : true
    const code = getItsCode(mapping.qname)

    if (mapping.row) {
      const { list, field } = mapping.row
      getRowItems(data, list).forEach((item, index) => {
        const converted = applies ? convert(mapping, item[field], data) : EMPTY
        const itemId = typeof item.id === 'number' ? item.id : index + 1
        fields.push({
          mapping,
          stateKey: getRowStateKey(list, index, field),
          fieldId: getRowFieldId(list, itemId, field),
          row: index + 1,
          code,
          label: mapping.label.replace(':', ` #${index + 1}:`),
          applies,
          filled: converted.filled,
          error: converted.error,
          fact: applies ? converted.fact : null,
          requirement: null,
        })
      })
      continue
    }

    const converted = applies
      ? convert(mapping, getPathValue(data, mapping.key), data)
      : EMPTY
    fields.push({
      mapping,
      stateKey: mapping.key,
      fieldId: getFieldId(mapping.key),
      code,
      label: mapping.label,
      applies,
      filled: converted.filled,
      error: converted.error,
      fact: applies ? converted.fact : null,
      requirement: null,
    })
  }

  const reportedKeys = new Set(
    fields
      .filter((field) => field.fact !== null)
      .map((field) => field.mapping.key)
  )
  const ctx: RuleContext = { data, reported: (key) => reportedKeys.has(key) }

  for (const field of fields) {
    if (field.applies && field.mapping.requirement) {
      field.requirement = field.mapping.requirement(ctx)
    }
  }

  return {
    data,
    fields,
    byStateKey: new Map(fields.map((field) => [field.stateKey, field])),
    reportedKeys,
  }
}

// ---------------------------------------------------------------------------
// Form state and completion
// ---------------------------------------------------------------------------

export interface OthrFieldState {
  applies: boolean
  /** Required by an ERROR-level rule in the current state of the draft */
  required: boolean
  /** Recommended by a WARNING-level rule */
  recommended: boolean
  /** Validation error of the current value */
  error?: string
}

const UNKNOWN_FIELD: OthrFieldState = {
  applies: true,
  required: false,
  recommended: false,
}

export function getFieldState(
  evaluation: OthrEvaluation,
  stateKey: string
): OthrFieldState {
  const field = evaluation.byStateKey.get(stateKey)
  if (!field) return UNKNOWN_FIELD
  return {
    applies: field.applies,
    required: field.requirement?.severity === 'error',
    recommended: field.requirement?.severity === 'warning',
    error: field.error,
  }
}

export interface CompletionStats {
  filled: number
  total: number
  percentage: number
}

/**
 * Counts the required fields of a section: a field counts once while it
 * applies and an ERROR-level rule requires it, and it is complete only when a
 * valid value will be reported. An invalid optional value adds an incomplete
 * item, so a draft with invalid data never shows 100%.
 */
export function getCompletionStats(
  evaluation: OthrEvaluation,
  sectionId?: SectionId
): CompletionStats {
  let filled = 0
  let total = 0
  for (const field of evaluation.fields) {
    if (!field.applies) continue
    if (sectionId && field.mapping.sectionId !== sectionId) continue
    const isRequired = field.requirement?.severity === 'error'
    if (isRequired) {
      total++
      if (field.fact !== null) filled++
    } else if (field.error) {
      total++
    }
  }
  return {
    filled,
    total,
    percentage: total > 0 ? Math.round((filled / total) * 100) : 100,
  }
}
