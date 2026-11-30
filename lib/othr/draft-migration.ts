/**
 * Deep validation, coercion and version migration of draft files.
 *
 * Everything is rebuilt from a blank draft of the current shape: only known
 * keys are read, each value is checked against the type of the blank value,
 * wrong types fall back to the blank value, strings are capped, member and
 * person ids are regenerated, and enumeration codes are checked against their
 * lists. Prototype keys (__proto__, constructor, prototype) are never copied.
 * Every change that affects user data is reported as a human-readable
 * warning.
 *
 * ART/EMT drafts keep their schema-driven `variantFields` map unchanged in
 * shape (string, number, boolean, null or string[] values).
 */
import { toPlainDecimalString } from '@/lib/export/ixbrl'
import { isIsoCountryCode } from '@/lib/iso-countries'
import { isValidLogoDataUri } from '@/lib/logo-data'
import { isCurrencyCode } from '@/lib/othr/currencies'
import { isMemberStateCode, isOneOf, sortMemberStates } from '@/lib/othr/enums'
import {
  createEmptyMember,
  createEmptyPerson,
  createInitialWhitepaperData,
} from '@/lib/othr/initial-data'
import { getMapping } from '@/lib/othr/mapping'
import {
  getRepeatableCountKey,
  getRepeatableItemCount,
  getTokenSchema,
  isTokenType,
} from '@/lib/token-config'
import type { TokenFieldValue, TokenType } from '@/lib/types/token'
import {
  type Address,
  DRAFT_VERSION,
  type ManagementBodyMember,
  PERSON_TYPES,
  PLACEMENT_FORMS,
  PUBLIC_OFFERING_TYPES,
  type ProjectPerson,
  RESPONSIBLE_PERSON_ROLES,
  SUBMISSION_TYPES,
  type SectionId,
  TARGETED_HOLDERS,
  type WhitepaperData,
} from '@/lib/types/whitepaper'
import { isValidIsoDateString } from '@/lib/validation/validators'

/** Longest text kept per field (characters). */
export const MAX_TEXT_LENGTH = 200_000
/** Most management body members or project persons kept per table. */
export const MAX_TABLE_ROWS = 200
/** Most items kept for an ART/EMT repeatable group. */
export const MAX_REPEATABLE_ITEMS = 200

export interface DraftMigrationResult {
  data: WhitepaperData
  warnings: string[]
}

const SECTION_IDS: readonly SectionId[] = [
  'generalInfo',
  'summary',
  'partA',
  'partB',
  'partC',
  'partD',
  'partE',
  'partF',
  'partG',
  'partH',
  'partI',
  'partJ',
]

const SECTION_NAMES: Record<SectionId, string> = {
  generalInfo: 'General information',
  summary: 'Summary',
  partA: 'Part A',
  partB: 'Part B',
  partC: 'Part C',
  partD: 'Part D',
  partE: 'Part E',
  partF: 'Part F',
  partG: 'Part G',
  partH: 'Part H',
  partI: 'Part I',
  partJ: 'Part J',
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/** Keys of earlier versions that a migration step reads explicitly. */
const LEGACY_KEYS: Partial<Record<SectionId, ReadonlySet<string>>> = {
  partA: new Set(['newlyEstablished']),
  partC: new Set(['isApplicable']),
}

/** Fixed statements: always true, whatever the file says. */
const FIXED_TRUE: Partial<Record<SectionId, ReadonlySet<string>>> = {
  generalInfo: new Set([
    'tableOfContent',
    'complianceStatement',
    'potentialRisksStatement',
    'compensationStatement',
  ]),
  summary: new Set(['warningStatement']),
}

/** Monetary amounts and the key of their ISO 4217 code. */
const CURRENCY_PAIRS: readonly [amount: string, currency: string][] = [
  ['fundraisingTargetCurrency', 'fundraisingTargetCurrencyCode'],
  ['minSubscriptionCurrency', 'minSubscriptionCurrencyCode'],
  ['maxSubscriptionCurrency', 'maxSubscriptionCurrencyCode'],
  ['subscriptionFeeCurrency', 'subscriptionFeeCurrencyCode'],
  ['issuePrice', 'issuePriceCurrency'],
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseMajorVersion(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const match = /^(\d+)(?:\.\d+){0,2}$/.exec(value.trim())
  return match ? Number(match[1]) : null
}

/** Major version of DRAFT_VERSION. */
export const DRAFT_MAJOR_VERSION = parseMajorVersion(DRAFT_VERSION) ?? 0

/** Major version of a draft's `version` field (1 when missing or unreadable). */
export function getDraftMajorVersion(value: unknown): number {
  return (isRecord(value) ? parseMajorVersion(value.version) : null) ?? 1
}

class Warnings {
  private readonly list: string[] = []
  add(message: string) {
    if (!this.list.includes(message)) this.list.push(message)
  }
  get all(): string[] {
    return this.list
  }
}

function fieldLabel(sectionId: SectionId, key: string): string {
  return (
    getMapping(`${sectionId}.${key}`)?.label ??
    `${SECTION_NAMES[sectionId]} (${key})`
  )
}

function readString(
  value: unknown,
  fallback: string,
  label: string,
  warnings: Warnings
): string {
  if (value === undefined || value === null) return fallback
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }
  if (typeof value === 'boolean') {
    warnings.add(
      `${label}: a yes/no value was found where text was expected and was removed.`
    )
    return fallback
  }
  if (typeof value !== 'string') {
    warnings.add(`${label}: an unreadable value was removed.`)
    return fallback
  }
  if (value.length > MAX_TEXT_LENGTH) {
    warnings.add(
      `${label}: the text was longer than ${MAX_TEXT_LENGTH.toLocaleString('en')} characters and was shortened.`
    )
    return value.slice(0, MAX_TEXT_LENGTH)
  }
  return value
}

function readNumber(
  value: unknown,
  label: string,
  warnings: Warnings
): number | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return value
    warnings.add(`${label}: an invalid number was removed.`)
    return null
  }
  if (typeof value === 'string') {
    const parsed = Number(value.trim())
    if (value.trim() !== '' && Number.isFinite(parsed)) return parsed
  }
  warnings.add(`${label}: an unreadable number was removed.`)
  return null
}

function readBoolean(
  value: unknown,
  label: string,
  warnings: Warnings
): boolean | null {
  if (value === undefined || value === null) return null
  if (typeof value === 'boolean') return value
  warnings.add(`${label}: an unreadable yes/no answer was removed.`)
  return null
}

function readCode<T extends string>(
  options: readonly { code: T }[],
  value: unknown,
  label: string,
  warnings: Warnings
): T | '' {
  if (value === undefined || value === null || value === '') return ''
  if (isOneOf(options, value)) return value
  warnings.add(
    `${label}: the value "${String(value).slice(0, 40)}" is not one of the options and was removed.`
  )
  return ''
}

function readAddress(
  value: unknown,
  label: string,
  warnings: Warnings
): Address {
  const source = isRecord(value) ? value : {}
  if (value !== undefined && !isRecord(value)) {
    warnings.add(`${label}: an unreadable address was removed.`)
  }
  const country = readString(
    source.country,
    '',
    `${label} (country)`,
    warnings
  ).trim()
  if (country && !isIsoCountryCode(country)) {
    warnings.add(
      `${label}: the country code "${String(country).slice(0, 10)}" is not an ISO 3166-1 code and was removed.`
    )
  }
  return {
    address: readString(source.address, '', label, warnings),
    country: isIsoCountryCode(country) ? country : '',
    subdivision: readString(
      source.subdivision,
      '',
      `${label} (sub-division)`,
      warnings
    ),
  }
}

function readRows<T>(
  value: unknown,
  label: string,
  warnings: Warnings,
  read: (item: Record<string, unknown>, id: number) => T,
  createEmpty: (id: number) => T
): T[] {
  if (value === undefined) return [createEmpty(1)]
  if (!Array.isArray(value)) {
    warnings.add(`${label}: the table could not be read and was reset.`)
    return [createEmpty(1)]
  }
  const items = value.filter(isRecord)
  if (items.length !== value.length) {
    warnings.add(`${label}: unreadable rows were removed.`)
  }
  if (items.length > MAX_TABLE_ROWS) {
    warnings.add(`${label}: only the first ${MAX_TABLE_ROWS} rows were kept.`)
  }
  const rows = items
    .slice(0, MAX_TABLE_ROWS)
    .map((item, index) => read(item, index + 1))
  return rows.length > 0 ? rows : [createEmpty(1)]
}

function readMembers(
  value: unknown,
  label: string,
  warnings: Warnings
): ManagementBodyMember[] {
  return readRows(
    value,
    label,
    warnings,
    (item, id) => ({
      id,
      identity: readString(item.identity, '', label, warnings),
      businessAddress: readString(item.businessAddress, '', label, warnings),
      function: readString(item.function, '', label, warnings),
    }),
    createEmptyMember
  )
}

function readPersons(value: unknown, warnings: Warnings): ProjectPerson[] {
  const label = 'D.5 Persons involved'
  return readRows(
    value,
    label,
    warnings,
    (item, id) => {
      let type = item.type
      if (type === 'Natural' || type === 'Legal') {
        warnings.add(
          'D.5 Persons involved: the type of person is now one of the ITS categories (advisor, development team, crypto-asset service provider, other person). The old natural/legal person answer was removed; choose a type for each person.'
        )
        type = ''
      }
      const domicile = readString(item.domicile, '', label, warnings).trim()
      if (domicile && !isIsoCountryCode(domicile)) {
        warnings.add(
          `${label}: the domicile "${String(domicile).slice(0, 10)}" is not an ISO 3166-1 code and was removed.`
        )
      }
      return {
        id,
        type: readCode(
          PERSON_TYPES,
          type,
          `${label} (type of person)`,
          warnings
        ),
        name: readString(item.name, '', label, warnings),
        businessAddress: readString(item.businessAddress, '', label, warnings),
        domicile: isIsoCountryCode(domicile) ? domicile : '',
      }
    },
    createEmptyPerson
  )
}

type FieldShape =
  | 'string'
  | 'number'
  | 'boolean'
  | 'address'
  | 'members'
  | 'persons'
  | 'memberStates'

function getShape(
  sectionId: SectionId,
  key: string,
  blank: unknown
): FieldShape {
  if (key === 'managementBodyMembers') return 'members'
  if (key === 'personsInvolved') return 'persons'
  if (key === 'hostMemberStates') return 'memberStates'
  if (key === 'registeredAddress' || key === 'headOffice') return 'address'
  if (typeof blank === 'string') return 'string'
  if (typeof blank === 'boolean') return 'boolean'
  if (typeof blank === 'number') return 'number'
  const mapping = getMapping(`${sectionId}.${key}`)
  if (mapping?.kind === 'number') return 'number'
  // Remaining nulls are yes/no answers (including E.15, now a fixed statement).
  return 'boolean'
}

function readSection(
  sectionId: SectionId,
  candidate: unknown,
  blank: Record<string, unknown>,
  warnings: Warnings
): Record<string, unknown> {
  const source = isRecord(candidate) ? candidate : {}
  if (candidate !== undefined && !isRecord(candidate)) {
    warnings.add(`${SECTION_NAMES[sectionId]} could not be read and was reset.`)
  }
  const result: Record<string, unknown> = {}
  for (const [key, blankValue] of Object.entries(blank)) {
    const value = source[key]
    const label = fieldLabel(sectionId, key)
    if (FIXED_TRUE[sectionId]?.has(key)) {
      result[key] = true
      continue
    }
    switch (getShape(sectionId, key, blankValue)) {
      case 'string':
        result[key] = readString(value, blankValue as string, label, warnings)
        break
      case 'number':
        result[key] = readNumber(value, label, warnings)
        break
      case 'boolean':
        // Non-null blanks (e.g. generalInfo.regulatoryStatement) are kept
        // when the file has no answer.
        result[key] =
          readBoolean(value, label, warnings) ??
          (typeof blankValue === 'boolean' ? blankValue : null)
        break
      case 'address':
        result[key] = readAddress(value, label, warnings)
        break
      case 'members':
        result[key] = readMembers(
          value,
          `${SECTION_NAMES[sectionId]} management body members`,
          warnings
        )
        break
      case 'persons':
        result[key] = readPersons(value, warnings)
        break
      case 'memberStates': {
        const list = Array.isArray(value) ? value : []
        if (value !== undefined && !Array.isArray(value)) {
          warnings.add(`${label}: the list could not be read and was cleared.`)
        }
        const valid = list.filter(isMemberStateCode)
        if (valid.length !== list.length) {
          warnings.add(
            `${label}: values that are not EU/EEA Member State codes were removed.`
          )
        }
        result[key] = sortMemberStates(valid)
        break
      }
    }
  }
  const unknownKeys = Object.keys(source).filter(
    (key) => !(key in blank) && !LEGACY_KEYS[sectionId]?.has(key)
  )
  if (unknownKeys.length > 0) {
    warnings.add(
      `${SECTION_NAMES[sectionId]}: ${unknownKeys.length} unknown ${unknownKeys.length === 1 ? 'entry was' : 'entries were'} ignored.`
    )
  }
  return result
}

/**
 * Removes '<field>::N' values of repeatable items beyond the stored item
 * count. The form, the export issues and the exporter ignore them, but they
 * would reappear as soon as the user adds an item.
 */
function dropHiddenRepeatableItems(
  tokenType: TokenType,
  data: WhitepaperData,
  warnings: Warnings
) {
  const values = data.variantFields
  let dropped = 0
  for (const section of getTokenSchema(tokenType)?.sections ?? []) {
    for (const group of section.groups) {
      if (!group.repeatable) continue
      const count = getRepeatableItemCount(group, values)
      const fieldIds = new Set(group.fields.map((field) => field.id))
      for (const key of Object.keys(values)) {
        const match = /^(.+)::(\d+)(?:__unit)?$/.exec(key)
        if (!match || !fieldIds.has(match[1])) continue
        if (Number(match[2]) > count) {
          if (!key.endsWith('__unit') && values[key] !== null) dropped++
          delete values[key]
        }
      }
    }
  }
  if (dropped > 0) {
    warnings.add(
      `${dropped} ${dropped === 1 ? 'value' : 'values'} of repeatable items beyond the number of items in the draft ${dropped === 1 ? 'was' : 'were'} removed.`
    )
  }
}

function readVariantFields(
  value: unknown,
  base: Record<string, TokenFieldValue>,
  warnings: Warnings
): Record<string, TokenFieldValue> {
  const result: Record<string, TokenFieldValue> = { ...base }
  if (value === undefined) return result
  if (!isRecord(value)) {
    warnings.add('The template fields could not be read and were reset.')
    return result
  }
  let dropped = 0
  for (const [fieldId, fieldValue] of Object.entries(value)) {
    if (UNSAFE_KEYS.has(fieldId) || fieldId.length > 200) {
      dropped++
      continue
    }
    if (typeof fieldValue === 'string') {
      if (fieldValue.length > MAX_TEXT_LENGTH) {
        warnings.add(
          `A text longer than ${MAX_TEXT_LENGTH.toLocaleString('en')} characters was shortened.`
        )
      }
      result[fieldId] = fieldValue.slice(0, MAX_TEXT_LENGTH)
    } else if (typeof fieldValue === 'number') {
      if (!Number.isFinite(fieldValue)) {
        dropped++
      } else if (fieldId.startsWith(getRepeatableCountKey(''))) {
        const count = Math.min(
          MAX_REPEATABLE_ITEMS,
          Math.max(0, Math.floor(fieldValue))
        )
        if (count !== fieldValue) {
          warnings.add(
            `A repeatable table had an invalid number of rows (${fieldValue}); it was set to ${count}.`
          )
        }
        result[fieldId] = count
      } else {
        result[fieldId] = fieldValue
      }
    } else if (typeof fieldValue === 'boolean' || fieldValue === null) {
      result[fieldId] = fieldValue
    } else if (Array.isArray(fieldValue)) {
      result[fieldId] = fieldValue
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.slice(0, MAX_TEXT_LENGTH))
    } else {
      dropped++
    }
  }
  if (dropped > 0) {
    warnings.add(
      `${dropped} unreadable template ${dropped === 1 ? 'value was' : 'values were'} removed.`
    )
  }
  return result
}

// ---------------------------------------------------------------------------
// Version steps
// ---------------------------------------------------------------------------

/**
 * Drafts before 3.0.0 stored A.15 inverted as `newlyEstablished` (true meant
 * "established less than three years ago" and showed A.17; false showed A.16)
 * and pre-set it to false.
 */
function migrateEstablished(
  legacyPartA: Record<string, unknown>,
  partA: WhitepaperData['partA'],
  warnings: Warnings
) {
  if (typeof legacyPartA.establishedPastThreeYears === 'boolean') return
  const legacy = legacyPartA.newlyEstablished
  if (legacy === true) {
    partA.establishedPastThreeYears = false
  } else if (legacy === false) {
    const hasThreeYears = partA.financialConditionThreeYears.trim() !== ''
    partA.establishedPastThreeYears = hasThreeYears ? true : null
    if (!hasThreeYears) {
      warnings.add(
        'A.15: earlier versions pre-set this answer, so it was cleared. Answer whether the offeror has been established for the past three years.'
      )
      return
    }
  } else {
    return
  }
  warnings.add(
    'A.15 now asks whether the offeror has been established for the past three years, as in the ITS. Your earlier answer was converted; please check it and the financial condition field shown (A.16 or A.17).'
  )
}

/** `value` times 10^places, computed on the decimal digits (no binary rounding). */
function shiftDecimal(value: number, places: number): number | null {
  const shifted = Number(`${toPlainDecimalString(value)}e${places}`)
  if (!Number.isFinite(shifted)) return null
  // Only keep results that convert back exactly.
  const back = Number(`${toPlainDecimalString(shifted)}e${-places}`)
  return back === value ? shifted : null
}

/**
 * Before 3.0.0 the form asked S.14 in tCO2e and S.27 in tonnes per
 * transaction. Delegated Regulation (EU) 2025/422 defines them in kgCO2e
 * and grams per transaction, which the form now asks for; the values are
 * converted so they keep their meaning.
 */
function migrateSustainabilityUnits(
  partJ: WhitepaperData['partJ'],
  warnings: Warnings
) {
  const conversions = [
    {
      key: 'ghgIntensity',
      places: 3,
      text: 'S.14 GHG intensity was asked in tCO2e per transaction in earlier versions and is now asked in kgCO2e per transaction (Delegated Regulation (EU) 2025/422). Your value was multiplied by 1,000; please check it.',
      failed:
        'S.14 GHG intensity is now asked in kgCO2e per transaction instead of tCO2e. Your value could not be converted exactly and was removed; please enter it again in kgCO2e.',
    },
    {
      key: 'wasteIntensity',
      places: 6,
      text: 'S.27 Waste intensity was asked in tonnes per transaction in earlier versions and is now asked in grams per transaction (Delegated Regulation (EU) 2025/422). Your value was multiplied by 1,000,000; please check it.',
      failed:
        'S.27 Waste intensity is now asked in grams per transaction instead of tonnes. Your value could not be converted exactly and was removed; please enter it again in grams.',
    },
  ] as const
  for (const conversion of conversions) {
    const value = partJ[conversion.key]
    if (value === null) continue
    const converted = shiftDecimal(value, conversion.places)
    partJ[conversion.key] = converted
    warnings.add(converted === null ? conversion.failed : conversion.text)
  }
}

/** Concepts that earlier versions asked in tonnes (unscaled tCO2e / t). */
const TONNE_BASED_INTENSITIES: Readonly<
  Record<string, { name: string; units: Readonly<Record<number, string>> }>
> = {
  'mica:GHGIntensity': {
    name: 'S.14 GHG intensity',
    units: { 3: 'kgCO2e per transaction' },
  },
  'mica:WasteIntensityAllTypes': {
    name: 'S.27 Waste intensity',
    units: { 6: 'grams per transaction' },
  },
}

/**
 * ART/EMT drafts before 3.0.0 entered S.14 and S.27 in the unscaled measure
 * (tCO2e, t). When the current schema asks for a smaller unit (a negative
 * `scale`, e.g. -3 for kgCO2e), the value is converted so it keeps its
 * meaning. Driven by the schema, so nothing changes while the schema still
 * uses scale 0.
 */
function migrateRegulatoryUnits(
  tokenType: TokenType,
  data: WhitepaperData,
  warnings: Warnings
) {
  for (const section of getTokenSchema(tokenType)?.sections ?? []) {
    for (const group of section.groups) {
      for (const field of group.fields) {
        const intensity = TONNE_BASED_INTENSITIES[field.qname]
        const places = -(field.scale ?? 0)
        if (!intensity || places <= 0) continue
        const { name } = intensity
        const unit = intensity.units[places] ?? 'a smaller unit'
        const value = data.variantFields[field.id]
        if (typeof value !== 'number') continue
        const converted = shiftDecimal(value, places)
        data.variantFields[field.id] = converted
        warnings.add(
          converted === null
            ? `${name} is now asked in a smaller unit. Your value could not be converted exactly and was removed; please enter it again.`
            : `${name} was asked in tonnes in earlier versions and is now asked in ${unit} (Delegated Regulation (EU) 2025/422). Your value was multiplied by ${(10 ** places).toLocaleString('en-US')}; please check it.`
        )
      }
    }
  }
}

/**
 * Before 3.0.0, G.9 was asked as "Has a non-trading request been made?",
 * the opposite of the ITS ('true' = admission to trading sought), and was
 * pre-set to false. The old answer is not trusted: G.9 is set to 'sought'
 * where the draft shows an admission to trading, and cleared otherwise.
 */
function migrateNonTradingRequest(
  legacyPartG: Record<string, unknown>,
  legacyOffering: unknown,
  data: WhitepaperData,
  warnings: Warnings
) {
  if (typeof legacyPartG.nonTradingRequest !== 'boolean') return
  const admission =
    legacyOffering === 'AdmissionToTrading' ||
    legacyOffering === 'Both' ||
    data.partE.tradingPlatformName.trim() !== '' ||
    data.partE.tradingPlatformMIC.trim() !== ''
  if (admission) {
    data.partG.nonTradingRequest = true
    warnings.add(
      "G.9 asks whether admission to trading is sought; earlier versions asked the opposite. It was set to 'Sought' because the draft describes an admission to trading (E.1, E.33 or E.34). Please check it."
    )
  } else {
    data.partG.nonTradingRequest = null
    warnings.add(
      'G.9 asks whether admission to trading is sought; earlier versions asked the opposite and pre-set the answer, so it was cleared. Please answer G.9 again.'
    )
  }
}

/** Yes/no answers that earlier versions pre-set to 'No' (F.15, F.16, F.17). */
const PRESET_FLAGS = [
  ['voluntaryDataFlag', 'F.15'],
  ['personalDataFlag', 'F.16'],
  ['leiEligibility', 'F.17'],
] as const

function clearPresetFlags(partF: WhitepaperData['partF'], warnings: Warnings) {
  const cleared: string[] = []
  for (const [key, code] of PRESET_FLAGS) {
    if (partF[key] === false) {
      partF[key] = null
      cleared.push(code)
    }
  }
  if (cleared.length > 0) {
    warnings.add(
      `${cleared.join(', ')}: earlier versions pre-set ${cleared.length === 1 ? 'this answer' : 'these answers'} to 'No', so ${cleared.length === 1 ? 'it was' : 'they were'} cleared. Please answer ${cleared.length === 1 ? 'it' : 'them'} explicitly.`
    )
  }
}

function migrateFromV2(
  candidate: Record<string, unknown>,
  data: WhitepaperData,
  warnings: Warnings
) {
  const legacyPartA = isRecord(candidate.partA) ? candidate.partA : {}
  const legacyPartG = isRecord(candidate.partG) ? candidate.partG : {}
  const legacyPartC = isRecord(candidate.partC) ? candidate.partC : {}
  const legacyPartE = isRecord(candidate.partE) ? candidate.partE : {}
  const legacyPartF = isRecord(candidate.partF) ? candidate.partF : {}
  const legacyGeneral = isRecord(candidate.generalInfo)
    ? candidate.generalInfo
    : {}

  migrateEstablished(legacyPartA, data.partA, warnings)

  // F.5 submission types
  const submission = legacyPartF.submissionType
  if (submission === 'Amendment') {
    data.partF.submissionType = 'Modify'
    warnings.add(
      "F.5: 'Amendment' was changed to 'Modify', the ITS term for a modified white paper."
    )
  } else if (submission === 'Withdrawal') {
    data.partF.submissionType = ''
    warnings.add(
      "F.5: 'Withdrawal' is not a type of submission in the ITS and was removed. Choose New, Modify, Error or Correction."
    )
  }

  // E.1 offer type
  const offering = legacyPartE.publicOfferingType
  if (offering === 'PublicOffer') {
    data.partE.publicOfferingType = 'OfferToPublic'
  } else if (offering === 'Both') {
    data.partE.publicOfferingType = 'OfferToPublic'
    warnings.add(
      "E.1: 'Both' is not an option in the ITS. It was set to 'Offer to the public', and G.9 records that admission to trading is also sought. Describe the trading platform in E.33 to E.36."
    )
  }

  // E.13 targeted holders
  if (legacyPartE.targetedHolders === 'Both') data.partE.targetedHolders = 'All'

  // E.32 placement form
  const placement = legacyPartE.placementForm
  if (placement === 'FirmCommitment') {
    data.partE.placementForm = 'WithFirmCommitment'
  } else if (placement === 'BestEfforts') {
    data.partE.placementForm = 'WithoutFirmCommitment'
    warnings.add(
      "E.32: 'Best efforts' was changed to 'Without a firm commitment basis'. Please check it."
    )
  } else if (placement === 'AllOrNone') {
    data.partE.placementForm = ''
    warnings.add(
      "E.32: 'All or none' is not a placement form in the ITS and was removed. Choose with or without a firm commitment basis, or not applicable."
    )
  }

  // Currencies were pre-set to EUR; keep them only where an amount exists.
  for (const [amount, currency] of CURRENCY_PAIRS) {
    const partE = data.partE as unknown as Record<string, unknown>
    if (partE[amount] === null && partE[currency] === 'EUR')
      partE[currency] = ''
  }

  // Part C applicability was a separate switch; the filing role decides now.
  const role = data.generalInfo.responsiblePersonRole
  const partCNamed = data.partC.name.trim() !== ''
  const partANamed = data.partA.name.trim() !== ''
  if (
    role === '' &&
    legacyPartC.isApplicable === true &&
    partCNamed &&
    !partANamed
  ) {
    data.generalInfo.responsiblePersonRole = 'tradingPlatformOperator'
    warnings.add(
      "02: Part C was marked as applicable and only Part C has a name, so 'Operator of a trading platform' was chosen as the person drawing up the white paper. Please check it."
    )
  }
  if (!('responsiblePersonRole' in legacyGeneral)) {
    warnings.add(
      'Choose who draws up the white paper in General information (02). It decides the wording of statement 02 and whether Part A or Part C is reported.'
    )
  }

  migrateNonTradingRequest(
    legacyPartG,
    legacyPartE.publicOfferingType,
    data,
    warnings
  )
  clearPresetFlags(data.partF, warnings)
  migrateSustainabilityUnits(data.partJ, warnings)

  if (data.partH.useDLT !== null) {
    warnings.add(
      'H.6 was explained incorrectly in earlier versions. It asks whether the DLT is operated by the issuer or a third party acting on its behalf. Please check the answer.'
    )
  }
}

// ---------------------------------------------------------------------------

/**
 * Normalises any parsed draft into the current shape and migrates older
 * versions. Never throws.
 */
export function migrateDraft(
  value: unknown,
  fallbackTokenType: TokenType = 'OTHR'
): DraftMigrationResult {
  const warnings = new Warnings()
  const candidate = isRecord(value) ? value : {}
  const tokenType = isTokenType(candidate.tokenType)
    ? candidate.tokenType
    : fallbackTokenType
  const major = getDraftMajorVersion(candidate)
  const base = createInitialWhitepaperData(tokenType)

  const sections: Record<string, unknown> = {}
  for (const sectionId of SECTION_IDS) {
    sections[sectionId] = readSection(
      sectionId,
      candidate[sectionId],
      base[sectionId] as unknown as Record<string, unknown>,
      warnings
    )
  }

  const data: WhitepaperData = {
    ...base,
    ...(sections as unknown as Pick<WhitepaperData, SectionId>),
    version: DRAFT_VERSION,
    createdAt: readTimestamp(candidate.createdAt) ?? base.createdAt,
    updatedAt: readTimestamp(candidate.updatedAt) ?? base.updatedAt,
    tokenType,
    variantFields: readVariantFields(
      candidate.variantFields,
      base.variantFields,
      warnings
    ),
  }

  dropHiddenRepeatableItems(tokenType, data, warnings)

  if (isValidLogoDataUri(candidate.logoData)) {
    data.logoData = candidate.logoData
  } else if (candidate.logoData !== undefined && candidate.logoData !== null) {
    warnings.add(
      'The logo in this draft is not a PNG, JPEG or GIF image of 1 MB or less, so it was removed. Upload it again in the Export dialog.'
    )
  }

  // Fixed ART/EMT statements are always true.
  for (const section of getTokenSchema(tokenType)?.sections ?? []) {
    for (const group of section.groups) {
      for (const field of group.fields) {
        if (field.type === 'booleanTrue') data.variantFields[field.id] = true
      }
    }
  }

  if (tokenType === 'OTHR' && major < 3) {
    migrateFromV2(candidate, data, warnings)
  } else if (major < 3) {
    migrateRegulatoryUnits(tokenType, data, warnings)
  }

  validateCodes(data, warnings)
  validateDates(data, warnings)

  return { data, warnings: warnings.all }
}

function readTimestamp(value: unknown): string | null {
  return typeof value === 'string' &&
    value.length <= 40 &&
    !Number.isNaN(Date.parse(value))
    ? value
    : null
}

/** Enumeration codes must be one of their options. */
function validateCodes(data: WhitepaperData, warnings: Warnings) {
  const g = data.generalInfo
  g.responsiblePersonRole = readCode(
    RESPONSIBLE_PERSON_ROLES,
    g.responsiblePersonRole,
    '02 Person drawing up the white paper',
    warnings
  )
  const e = data.partE
  e.publicOfferingType = readCode(
    PUBLIC_OFFERING_TYPES,
    e.publicOfferingType,
    'E.1 Public offering or admission to trading',
    warnings
  )
  e.targetedHolders = readCode(
    TARGETED_HOLDERS,
    e.targetedHolders,
    'E.13 Targeted holders',
    warnings
  )
  e.placementForm = readCode(
    PLACEMENT_FORMS,
    e.placementForm,
    'E.32 Placement form',
    warnings
  )
  const partE = e as unknown as Record<string, unknown>
  for (const [, currency] of CURRENCY_PAIRS) {
    const code = partE[currency]
    if (typeof code === 'string' && code !== '' && !isCurrencyCode(code)) {
      warnings.add(
        `Part E: the currency "${String(code).slice(0, 10)}" is not an ISO 4217 code and was removed.`
      )
      partE[currency] = ''
    }
  }
  const f = data.partF
  f.submissionType = readCode(
    SUBMISSION_TYPES,
    f.submissionType,
    'F.5 Type of submission',
    warnings
  )
  if (f.homeMemberState !== '' && !isMemberStateCode(f.homeMemberState)) {
    warnings.add(
      'F.18 Home Member State: the value is not an EU/EEA Member State and was removed.'
    )
    f.homeMemberState = ''
  }
  f.whitepaperType = 'OtherToken'
}

/** Dates that do not exist (2025-02-30) or are not YYYY-MM-DD are removed. */
function validateDates(data: WhitepaperData, warnings: Warnings) {
  for (const sectionId of SECTION_IDS) {
    const section = data[sectionId] as unknown as Record<string, unknown>
    for (const [key, value] of Object.entries(section)) {
      if (getMapping(`${sectionId}.${key}`)?.kind !== 'date') continue
      if (
        typeof value === 'string' &&
        value !== '' &&
        !isValidIsoDateString(value)
      ) {
        warnings.add(
          `${fieldLabel(sectionId, key)}: "${value.slice(0, 20)}" is not a valid date (YYYY-MM-DD) and was removed.`
        )
        section[key] = ''
      }
    }
  }
}
