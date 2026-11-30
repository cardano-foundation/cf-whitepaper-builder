import type { ReportingPeriods } from './export/reporting-period'
import { TOKEN_ENUM_OPTIONS, TOKEN_SCHEMAS } from './token-schemas'
import type {
  NavigationSectionMeta,
  RegulatoryTokenType,
  TokenFactPeriod,
  TokenFieldGroup,
  TokenFieldSchema,
  TokenFieldValue,
  TokenOption,
  TokenSchema,
  TokenType,
} from './types/token'
import { SECTIONS } from './types/whitepaper'

export {
  TOKEN_TYPE_OPTIONS,
  getTokenTypeMeta,
  isBetaTokenType,
  isTokenType,
} from './token-types'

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

/**
 * XBRL context period of a fact: the taxonomy decides between instant and
 * duration (`field.periodType`), lib/export/reporting-period.ts decides the
 * dates (both shared with the OTHR exporter).
 */
export function getTokenFieldPeriod(
  field: TokenFieldSchema,
  periods: ReportingPeriods
): TokenFactPeriod {
  return field.periodType === 'instant'
    ? { type: 'instant', instant: periods.instant }
    : { type: 'duration', ...periods.duration }
}

export function getRepeatableCountKey(repeatableKey: string): string {
  return `__repeatable:${repeatableKey}`
}

/**
 * Number of items of a group: 1 for an ordinary group; for a repeatable group
 * the stored count (at least `minimumItems`), or `initialItems` when no count
 * is stored. The form, completion, the export issues and the exporter all use
 * this, so the file never contains an item the user cannot see, edit or have
 * validated: values stored under `<field>::N` beyond the count are ignored.
 */
export function getRepeatableItemCount(
  group: TokenFieldGroup,
  values: Record<string, TokenFieldValue>
): number {
  if (!group.repeatable) return 1
  const stored = values[getRepeatableCountKey(group.repeatable.key)]
  return typeof stored === 'number' && Number.isFinite(stored)
    ? Math.max(group.repeatable.minimumItems, Math.floor(stored))
    : group.repeatable.initialItems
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
  if (value === null || value === undefined) return ''
  const field = getTokenField(tokenType, fieldId)
  const options = field ? getTokenFieldOptions(field) : []
  const optionName = (code: string) =>
    options.find((option) => option.code === code)?.name ?? code
  if (Array.isArray(value)) return value.map(optionName).join(', ')
  if (typeof value === 'string') return optionName(value)
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

/**
 * Units of fields whose ITS unit has no UTR unit. DR 2025/422 defines S.14 in
 * kg CO2e and S.27 in grams per transaction; the facts are filed in tCO2e and
 * t with scale -3 and -6 (see the schema's `scale`). `input` is the unit next
 * to the form input, `visible` the unit printed after the value in the export.
 */
export const SCALED_UNIT_LABELS: Readonly<
  Record<string, { input: string; visible: string }>
> = {
  'mica:GHGIntensity': { input: 'kgCO2e', visible: 'kgCO2e per transaction' },
  'mica:WasteIntensityAllTypes': { input: 'g', visible: 'g per transaction' },
}
