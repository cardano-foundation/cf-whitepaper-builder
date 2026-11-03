import { TOKEN_ENUM_OPTIONS, TOKEN_SCHEMAS } from './token-schemas'
import type {
  NavigationSectionMeta,
  RegulatoryTokenType,
  TokenFactPeriod,
  TokenFieldSchema,
  TokenFieldValue,
  TokenOption,
  TokenSchema,
  TokenType,
  TokenTypeMeta,
} from './types/token'
import { SECTIONS } from './types/whitepaper'

// The supplied data_T3/data_T4 sheets use one common duration period for all
// unlisted facts and an instant period for these exact rows.
const REGULATORY_INSTANT_FIELD_IDS = new Set([
  'art.8',
  'art.87',
  'art.88',
  'art.122',
  'art.123',
  'art.124',
  'art.143',
  'art.174',
  'art.177',
  'art.218',
  'art.219',
  'emt.8',
  'emt.82',
  'emt.83',
  'emt.95',
  'emt.143',
  'emt.144',
])

const REGULATORY_DURATION_PERIOD: TokenFactPeriod = {
  type: 'duration',
  startDate: '2025-01-01',
  endDate: '2035-12-31',
}

const REGULATORY_INSTANT_PERIOD: TokenFactPeriod = {
  type: 'instant',
  instant: '2035-12-31',
}

export const TOKEN_TYPE_OPTIONS: readonly TokenTypeMeta[] = [
  {
    code: 'OTHR',
    name: 'Other token',
    fullName: 'Other crypto-assets',
    description:
      'Crypto-assets other than asset-referenced tokens or e-money tokens.',
    tableNumber: 2,
  },
  {
    code: 'ART',
    name: 'Asset-referenced token',
    fullName: 'Asset-referenced tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing assets or rights.',
    tableNumber: 3,
    beta: true,
  },
  {
    code: 'EMT',
    name: 'E-money token',
    fullName: 'E-money tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing one official currency.',
    tableNumber: 4,
    beta: true,
  },
] as const

export function isTokenType(value: unknown): value is TokenType {
  return value === 'OTHR' || value === 'ART' || value === 'EMT'
}

export function getTokenTypeMeta(tokenType: TokenType): TokenTypeMeta {
  return (
    TOKEN_TYPE_OPTIONS.find((option) => option.code === tokenType) ??
    TOKEN_TYPE_OPTIONS[0]
  )
}

export function getTokenSchema(tokenType: TokenType): TokenSchema | undefined {
  return tokenType === 'OTHR'
    ? undefined
    : TOKEN_SCHEMAS[tokenType as RegulatoryTokenType]
}

export function getNavigationSections(
  tokenType: TokenType
): NavigationSectionMeta[] {
  const schema = getTokenSchema(tokenType)
  if (schema) return schema.sections
  return SECTIONS
}

export function getTokenFields(tokenType: TokenType): TokenFieldSchema[] {
  const schema = getTokenSchema(tokenType)
  if (!schema) return []
  return schema.sections.flatMap((section) =>
    section.groups.flatMap((group) => group.fields)
  )
}

export function getTokenFieldStorageKey(
  field: TokenFieldSchema,
  itemIndex?: number
): string {
  return itemIndex === undefined ? field.id : `${field.id}::${itemIndex + 1}`
}

export function getTokenFieldPeriod(field: TokenFieldSchema): TokenFactPeriod {
  return REGULATORY_INSTANT_FIELD_IDS.has(field.id)
    ? REGULATORY_INSTANT_PERIOD
    : REGULATORY_DURATION_PERIOD
}

export function getRepeatableCountKey(repeatableKey: string): string {
  return `__repeatable:${repeatableKey}`
}

export function getTokenField(
  tokenType: TokenType,
  fieldId: string | undefined
): TokenFieldSchema | undefined {
  if (!fieldId) return undefined
  return getTokenFields(tokenType).find((field) => field.id === fieldId)
}

export function getTokenFieldOptions(field: TokenFieldSchema): TokenOption[] {
  return field.optionSet ? (TOKEN_ENUM_OPTIONS[field.optionSet] ?? []) : []
}

export function getTokenOptionSet(optionSet: string): TokenOption[] {
  return TOKEN_ENUM_OPTIONS[optionSet] ?? []
}

export function createVariantFieldDefaults(
  tokenType: TokenType
): Record<string, TokenFieldValue> {
  const defaults: Record<string, TokenFieldValue> = {}
  const schema = getTokenSchema(tokenType)
  for (const section of schema?.sections ?? []) {
    for (const group of section.groups) {
      const itemIndexes = group.repeatable
        ? Array.from(
            { length: group.repeatable.initialItems },
            (_, index) => index
          )
        : [undefined]
      if (group.repeatable) {
        defaults[getRepeatableCountKey(group.repeatable.key)] =
          group.repeatable.initialItems
      }
      for (const itemIndex of itemIndexes) {
        for (const field of group.fields) {
          const storageKey = getTokenFieldStorageKey(field, itemIndex)
          if (field.type === 'booleanTrue') defaults[storageKey] = true
          if (field.type === 'enumerationSet') defaults[storageKey] = []
          if (
            field.type === 'enumeration' &&
            getTokenFieldOptions(field).length === 1
          ) {
            defaults[storageKey] = getTokenFieldOptions(field)[0].code
          }
          if (field.type === 'monetary') {
            defaults[`${storageKey}__unit`] = field.defaultUnit || 'EUR'
          }
        }
      }
    }
  }
  return defaults
}

export function isTokenFieldFilled(
  value: TokenFieldValue | undefined
): boolean {
  if (value === null || value === undefined || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'string') return value.trim().length > 0
  return true
}

export function getVariantDisplayValue(
  tokenType: TokenType,
  values: Record<string, TokenFieldValue>,
  fieldId: string | undefined
): string {
  if (!fieldId) return ''
  const value = values[fieldId]
  if (Array.isArray(value)) return value.join(', ')
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') {
    const field = getTokenField(tokenType, fieldId)
    if (field?.optionSet) {
      return (
        getTokenFieldOptions(field).find((option) => option.code === value)
          ?.name ?? value
      )
    }
  }
  return String(value)
}
