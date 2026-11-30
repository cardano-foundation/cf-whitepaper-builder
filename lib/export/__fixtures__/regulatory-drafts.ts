/**
 * Synthetic ART (Table 3) and EMT (Table 4) drafts that fill every field of
 * the schema, for the export regression test (regulatory-pipeline.test.ts)
 * and for offline Arelle validation (scripts/validate-with-arelle.md).
 * Values are fictional; the LEI has valid ISO 17442 check digits.
 */
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import {
  getRepeatableCountKey,
  getTokenFieldOptions,
  getTokenFieldStorageKey,
  getTokenSchema,
} from '@/lib/token-config'
import type {
  RegulatoryTokenType,
  TokenFieldSchema,
  TokenFieldValue,
} from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'

export const REGULATORY_FIXTURE_LEI = '529900T8BM49AURSDO55'

export type RegulatorySampleMode = 'full' | 'hostile'

const HOSTILE_TEXT =
  'Para 1 & <b>bold</b> "q" \'a\' ]]> é ü €\nLine 2\r\n\r\nPara 2 <script>alert(1)</script> &amp; \u0001 \u000b ￾'

function sampleValue(
  field: TokenFieldSchema,
  mode: RegulatorySampleMode,
  index: number
): TokenFieldValue {
  const options = getTokenFieldOptions(field)
  const label = field.label.toLowerCase()
  switch (field.type) {
    case 'booleanTrue':
      return true
    case 'boolean':
      return index % 2 === 0
    case 'date':
      // C.17 (art.124), the end of the subscription period, must be later
      // than its start.
      if (field.id === 'art.124') return '2026-06-30'
      return field.periodType === 'instant' ? '2026-03-15' : '2026-03-20'
    case 'lei':
      return REGULATORY_FIXTURE_LEI
    case 'enumeration':
      return options[Math.min(1, options.length - 1)].code
    case 'enumerationSet':
      // Unordered with a duplicate: the exporter must normalise the set.
      return [options[5], options[2], options[5], options[9]]
        .filter((option) => option !== undefined)
        .map((option) => option.code)
    case 'integer':
      return 12
    case 'monetary':
      return 1_500_000.5
    case 'percent':
      return 45.5
    case 'energy':
      return 1234.56
    case 'ghgEmissions':
      return 0.0004
    case 'decimal':
      return 0.35
    case 'mass':
    case 'volume':
      return 12.5
    case 'textBlock':
      return mode === 'hostile'
        ? `${HOSTILE_TEXT} (${field.id})`
        : `First paragraph for ${field.id}.\nSecond line.\n\nSecond paragraph.`
    default:
      if (
        label.includes('digital token identifier') ||
        label.includes('fungible group identifier')
      ) {
        return 'ABCDEF123'
      }
      if (label.includes('market identifier code (mic)')) return 'XAMS'
      // The export is English-only (xml:lang="en").
      if (label.includes('language or languages')) return 'English'
      return mode === 'hostile'
        ? `Value ${field.id} & Co <x> "y" \u0002`
        : `Value ${field.id}`
  }
}

/** Every field of the token type's schema filled, two items per repeatable group. */
export function createRegulatorySample(
  tokenType: RegulatoryTokenType,
  mode: RegulatorySampleMode = 'full'
): WhitepaperData {
  const data = createInitialWhitepaperData(tokenType)
  const schema = getTokenSchema(tokenType)
  if (!schema) throw new Error(`No schema for ${tokenType}`)
  const values: Record<string, TokenFieldValue> = { ...data.variantFields }
  for (const section of schema.sections) {
    for (const group of section.groups) {
      const count = group.repeatable ? 2 : 1
      if (group.repeatable) {
        values[getRepeatableCountKey(group.repeatable.key)] = count
      }
      for (let item = 0; item < count; item++) {
        for (const field of group.fields) {
          const key = getTokenFieldStorageKey(
            field,
            group.repeatable ? item : undefined
          )
          if (field.type === 'monetary') values[`${key}__unit`] = 'USD'
          values[key] = sampleValue(field, mode, Number(field.id.split('.')[1]))
        }
      }
    }
  }
  data.variantFields = values
  return data
}
