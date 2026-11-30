import type { ExportIssue } from './export/export-issues'
import { ENERGY_THRESHOLD_KWH, namesNonEnglishLanguage } from './othr/rules'
import {
  getRepeatableItemCount,
  getTokenFieldOptions,
  getTokenFieldStorageKey,
  getTokenSchema,
  isTokenFieldFilled,
} from './token-config'
import type {
  RegulatoryTokenType,
  TokenFieldSchema,
  TokenFieldValue,
  TokenSchema,
} from './types/token'
import type { WhitepaperData } from './types/whitepaper'
import { validateDate, validateLEI } from './validation/validators'

type VariantValues = Record<string, TokenFieldValue>
type RequirementPredicate = (values: VariantValues) => boolean

const numericTypes = new Set<TokenFieldSchema['type']>([
  'integer',
  'decimal',
  'monetary',
  'percent',
  'energy',
  'ghgEmissions',
  'mass',
  'volume',
])

const absent = (values: VariantValues, fieldId: string) =>
  !isTokenFieldFilled(values[fieldId])
const present = (values: VariantValues, fieldId: string) =>
  isTokenFieldFilled(values[fieldId])
const isBoolean = (values: VariantValues, fieldId: string, expected: boolean) =>
  values[fieldId] === expected
const optionContains = (
  values: VariantValues,
  fieldId: string,
  fragment: string
) => typeof values[fieldId] === 'string' && values[fieldId].includes(fragment)

const whenAbsent =
  (fieldId: string): RequirementPredicate =>
  (values) =>
    absent(values, fieldId)
const whenPresent =
  (fieldId: string): RequirementPredicate =>
  (values) =>
    present(values, fieldId)
const whenBoolean =
  (fieldId: string, expected: boolean): RequirementPredicate =>
  (values) =>
    isBoolean(values, fieldId, expected)
const whenOptionContains =
  (fieldId: string, fragment: string): RequirementPredicate =>
  (values) =>
    optionContains(values, fieldId, fragment)

const artRules: Record<string, RequirementPredicate[]> = {}
const emtRules: Record<string, RequirementPredicate[]> = {}

function addRule(
  rules: Record<string, RequirementPredicate[]>,
  targets: string[],
  predicate: RequirementPredicate
) {
  for (const target of targets) {
    rules[target] = [...(rules[target] ?? []), predicate]
  }
}

// Table 3 (ART) conditional error rules. Advisory "should" rules remain in
// the field guidance but deliberately do not block a 100% completion state.
addRule(
  artRules,
  [
    'art.19',
    'art.21',
    'art.22',
    'art.23',
    'art.25',
    'art.26',
    'art.27',
    'art.30',
  ],
  whenAbsent('art.29')
)
addRule(artRules, ['art.29'], whenAbsent('art.30'))
addRule(artRules, ['art.44'], whenBoolean('art.43', true))
addRule(artRules, ['art.45'], whenBoolean('art.43', false))
addRule(
  artRules,
  ['art.48', 'art.49'],
  whenOptionContains('art.47', '#NoExemption')
)
addRule(
  artRules,
  ['art.50'],
  whenOptionContains('art.47', '#ExemptionInAccordanceWithArticle17')
)
addRule(artRules, ['art.52'], whenBoolean('art.51', true))
addRule(artRules, ['art.55'], whenBoolean('art.54', true))
// Part AA: persons other than the issuer (AA1ConditionalRuleAA2 ...
// AA4AA3ConditionalRuleAA31). AA.1/AA.1.2 and AA.3/AA.3.1 are an LEI or,
// failing that, a national identifier.
addRule(
  artRules,
  ['art.59'],
  (values) => present(values, 'art.57') || present(values, 'art.58')
)
addRule(
  artRules,
  ['art.57'],
  (values) => present(values, 'art.59') && absent(values, 'art.58')
)
addRule(
  artRules,
  ['art.58'],
  (values) => present(values, 'art.59') && absent(values, 'art.57')
)
addRule(
  artRules,
  ['art.62'],
  (values) => present(values, 'art.60') || present(values, 'art.61')
)
addRule(
  artRules,
  ['art.60'],
  (values) => present(values, 'art.62') && absent(values, 'art.61')
)
addRule(
  artRules,
  ['art.61'],
  (values) => present(values, 'art.62') && absent(values, 'art.60')
)
addRule(artRules, ['art.64', 'art.65', 'art.181'], whenAbsent('art.91'))
addRule(
  artRules,
  [
    'art.112',
    'art.115',
    'art.116',
    'art.117',
    'art.118',
    'art.119',
    'art.125',
    'art.126',
    'art.127',
    // art.129 (C.21 CASP name) is only a WARNING rule (C1ConditionalRuleC21),
    // see REGULATORY_WARNING_RULES below.
    'art.130',
    'art.131',
  ],
  whenOptionContains('art.99', '#OfferToPublic')
)
addRule(artRules, ['art.113'], whenBoolean('art.112', true))
addRule(
  artRules,
  ['art.133', 'art.134', 'art.137', 'art.138', 'art.139', 'art.140'],
  whenOptionContains('art.99', '#AdmissionToTrading')
)
for (const [units, dti] of [
  ['art.102', 'art.103'],
  ['art.106', 'art.107'],
  ['art.110', 'art.111'],
] as const) {
  addRule(artRules, [units], whenPresent(dti))
  addRule(artRules, [dti], whenPresent(units))
}
addRule(artRules, ['art.150'], whenBoolean('art.149', false))
addRule(artRules, ['art.153'], whenBoolean('art.152', true))
addRule(artRules, ['art.156'], whenBoolean('art.155', true))
addRule(artRules, ['art.158'], whenBoolean('art.157', true))
addRule(artRules, ['art.166'], whenPresent('art.165'))
addRule(artRules, ['art.176'], whenBoolean('art.175', true))
addRule(artRules, ['art.187'], whenBoolean('art.186', true))
addRule(artRules, ['art.190'], whenBoolean('art.189', true))
addRule(artRules, ['art.204'], whenBoolean('art.203', true))

// Table 4 (EMT) conditional error rules.
addRule(
  emtRules,
  [
    'emt.20',
    'emt.22',
    'emt.23',
    'emt.24',
    'emt.26',
    'emt.27',
    'emt.28',
    'emt.31',
    'emt.35',
  ],
  whenAbsent('emt.30')
)
addRule(emtRules, ['emt.30'], whenAbsent('emt.31'))
addRule(emtRules, ['emt.54'], whenBoolean('emt.53', true))
addRule(emtRules, ['emt.55'], whenBoolean('emt.53', false))
addRule(emtRules, ['emt.57', 'emt.58'], whenBoolean('emt.56', false))
addRule(
  emtRules,
  ['emt.60'],
  (values) => present(values, 'emt.62') && absent(values, 'emt.61')
)
addRule(
  emtRules,
  ['emt.61'],
  (values) => present(values, 'emt.62') && absent(values, 'emt.60')
)
addRule(
  emtRules,
  ['emt.62'],
  (values) => present(values, 'emt.60') || present(values, 'emt.61')
)
addRule(emtRules, ['emt.64', 'emt.65', 'emt.118'], whenAbsent('emt.86'))
addRule(
  emtRules,
  ['emt.97', 'emt.98', 'emt.99', 'emt.100'],
  whenOptionContains('emt.94', '#AdmissionToTrading')
)
addRule(emtRules, ['emt.112'], whenBoolean('emt.111', true))
addRule(emtRules, ['emt.114'], whenBoolean('emt.113', true))
addRule(emtRules, ['emt.125'], whenBoolean('emt.124', true))
addRule(emtRules, ['emt.128'], whenBoolean('emt.127', true))

// Delegated Regulation (EU) 2025/422, Art. 4(2): when the energy consumption
// (S.8) exceeds 500,000 kWh per year, the supplementary key indicators S.10 to
// S.14 and the methodologies S.15 and S.16 must also be disclosed. This rule
// comes from the regulation, not from ESMA's formula linkbase.
const exceedsEnergyThreshold =
  (energyFieldId: string): RequirementPredicate =>
  (values) => {
    const value = values[energyFieldId]
    return typeof value === 'number' && value > ENERGY_THRESHOLD_KWH
  }

/** S.10–S.16 field ids per token type that the energy threshold makes required. */
export const ENERGY_THRESHOLD_FIELDS: Record<
  RegulatoryTokenType,
  { energyField: string; fields: readonly string[] }
> = {
  ART: {
    energyField: 'art.221',
    fields: [
      'art.226',
      'art.227',
      'art.228',
      'art.229',
      'art.230',
      'art.232',
      'art.233',
    ],
  },
  EMT: {
    energyField: 'emt.146',
    fields: [
      'emt.151',
      'emt.152',
      'emt.153',
      'emt.154',
      'emt.155',
      'emt.157',
      'emt.158',
    ],
  },
}

addRule(
  artRules,
  [...ENERGY_THRESHOLD_FIELDS.ART.fields],
  exceedsEnergyThreshold(ENERGY_THRESHOLD_FIELDS.ART.energyField)
)
addRule(
  emtRules,
  [...ENERGY_THRESHOLD_FIELDS.EMT.fields],
  exceedsEnergyThreshold(ENERGY_THRESHOLD_FIELDS.EMT.energyField)
)

/** Hint for the fields that the 500,000 kWh threshold makes required. */
export const ENERGY_THRESHOLD_HINT =
  'Required when S.8 Energy consumption exceeds 500,000 kWh per year (Delegated Regulation (EU) 2025/422, Article 4(2)).'

export function isEnergyThresholdField(
  tokenType: RegulatoryTokenType,
  fieldId: string
): boolean {
  return ENERGY_THRESHOLD_FIELDS[tokenType].fields.includes(fieldId)
}

const conditionalRules: Record<
  RegulatoryTokenType,
  Record<string, RequirementPredicate[]>
> = {
  ART: artRules,
  EMT: emtRules,
}

export function isRegulatoryTokenFieldRequired(
  tokenType: RegulatoryTokenType,
  field: TokenFieldSchema,
  values: VariantValues
): boolean {
  if (field.required) return true
  return (conditionalRules[tokenType][field.id] ?? []).some((rule) =>
    rule(values)
  )
}

/**
 * Format and type errors of one value. Only single-value checks live here:
 * cross-field rules are either ERROR rules (isRegulatoryTokenFieldRequired) or
 * ESMA WARNING rules (REGULATORY_WARNING_RULES), which must not block
 * completion.
 */
export function getRegulatoryTokenFieldError(
  field: TokenFieldSchema,
  value: TokenFieldValue | undefined
): string | undefined {
  if (!isTokenFieldFilled(value)) return undefined
  if (
    (field.type === 'text' || field.type === 'textBlock') &&
    typeof value !== 'string'
  ) {
    return 'Enter a text value.'
  }
  if (field.type === 'boolean' && typeof value !== 'boolean') {
    return 'Select yes or no.'
  }
  if (field.type === 'booleanTrue' && value !== true) {
    return 'This fixed statement must be included.'
  }
  if (
    field.type === 'enumeration' &&
    (typeof value !== 'string' ||
      !getTokenFieldOptions(field).some((option) => option.code === value))
  ) {
    return 'Select a valid option.'
  }
  if (
    field.type === 'enumerationSet' &&
    (!Array.isArray(value) ||
      value.some(
        (selected) =>
          !getTokenFieldOptions(field).some(
            (option) => option.code === selected
          )
      ))
  ) {
    return 'Select only valid options.'
  }
  if (numericTypes.has(field.type)) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return 'Enter a valid number.'
    }
    // None of the Table 3/4 amounts, quantities, ratios or sustainability
    // indicators can be negative.
    if (value < 0) return 'Enter zero or a positive number.'
    if (field.type === 'percent' && value > 100) {
      return 'Enter a percentage from 0 to 100.'
    }
  }
  if (field.type === 'lei') {
    const validation = validateLEI(typeof value === 'string' ? value : '')
    if (!validation.valid) return validation.error
  }
  if (field.type === 'date') {
    const validation = validateDate(typeof value === 'string' ? value : '')
    if (!validation.valid) return validation.error
  }
  if (
    field.type === 'integer' &&
    (typeof value !== 'number' || !Number.isInteger(value))
  ) {
    return 'Enter a whole number.'
  }
  if (
    (field.label.toLowerCase().includes('digital token identifier') ||
      field.label.toLowerCase().includes('fungible group identifier')) &&
    (typeof value !== 'string' || !/^[A-Z0-9]{9}$/i.test(value))
  ) {
    return 'Enter exactly 9 alphanumeric characters.'
  }
  if (
    field.label.includes('market identifier code (MIC)') &&
    (typeof value !== 'string' || !/^[A-Z0-9]{4}$/i.test(value))
  ) {
    return 'Enter exactly 4 alphanumeric characters.'
  }
  if (
    field.label.includes('Response time (days)') &&
    (typeof value !== 'number' || value < 0 || value > 999)
  ) {
    return 'Enter a whole number from 0 to 999.'
  }
  return undefined
}

const FIELD_CODE = /^((?:[A-Z]{1,2}|S)\.\s?\d+(?:\.\d+)*)\s+(.*)$/

/** Splits 'A.7 Legal entity identifier' into its ITS code and label. */
export function splitFieldCode(label: string): { code: string; label: string } {
  const match = FIELD_CODE.exec(label.trim())
  if (!match) return { code: '', label: label.trim() }
  return { code: match[1].replace(/\s+/g, ''), label: match[2] }
}

// ---------------------------------------------------------------------------
// Warnings
// ---------------------------------------------------------------------------

/**
 * An ESMA rule the app reports as a warning: it never blocks completion or
 * the export, and the export dialog lists it.
 */
export interface RegulatoryWarningRule {
  /**
   * ESMA assertion id in mica-for-table_3.xml / mica-for-table_4.xml. Every
   * rule here has severity WARNING there, except the "where available" DTI
   * presence rules (see `esmaSeverity`).
   */
  ruleId: string
  /** Severity of the assertion in ESMA's formula linkbase. */
  esmaSeverity: 'WARNING' | 'ERROR'
  /** The (non-repeatable) field the warning is about; the dialog focuses it. */
  fieldId: string
  /** True when the draft breaks the rule. */
  violated: (
    reported: (fieldId: string) => boolean,
    values: VariantValues
  ) => boolean
  message: string
}

const OFFER_TO_PUBLIC = '#OfferToPublic'
const ADMISSION_TO_TRADING = '#AdmissionToTrading'

function presenceWarning(
  ruleId: string,
  fieldId: string,
  text: string
): RegulatoryWarningRule {
  return {
    ruleId,
    esmaSeverity: 'WARNING',
    fieldId,
    violated: (reported) => !reported(fieldId),
    message: text,
  }
}

/**
 * ESMA's ERROR presence rules for identifiers the ITS asks for only "where
 * available". As for OTHR F.13 and F.14 (lib/othr/rules.ts), the form does
 * not require them; an empty value is a warning that explains the ESMA rule.
 */
function whereAvailableWarning(
  ruleId: string,
  fieldId: string,
  code: string,
  table: 3 | 4,
  consequence = ''
): RegulatoryWarningRule {
  return {
    ruleId,
    esmaSeverity: 'ERROR',
    fieldId,
    violated: (reported) => !reported(fieldId),
    message: `${code} is empty. The ITS asks for it only where it is available, but ESMA's validation rule ${ruleId} expects it in every Table ${table} white paper, so the exported file will fail that rule.${consequence}`,
  }
}

function conditionalWarning(
  ruleId: string,
  fieldId: string,
  condition: (
    reported: (fieldId: string) => boolean,
    values: VariantValues
  ) => boolean,
  message: string
): RegulatoryWarningRule {
  return {
    ruleId,
    esmaSeverity: 'WARNING',
    fieldId,
    violated: (reported, values) =>
      condition(reported, values) && !reported(fieldId),
    message,
  }
}

const offersToPublic = (_: unknown, values: VariantValues) =>
  optionContains(values, 'art.99', OFFER_TO_PUBLIC)
const admitsToTrading = (_: unknown, values: VariantValues) =>
  optionContains(values, 'art.99', ADMISSION_TO_TRADING)

/**
 * Every WARNING assertion of ESMA's formula linkbase for Tables 3 and 4
 * (mica-for-table_3.xml: 14, mica-for-table_4.xml: 3), plus the "where
 * available" DTI presence rules. "Reported" means the exporter writes the
 * fact: the value is filled and valid.
 */
export const REGULATORY_WARNING_RULES: Record<
  RegulatoryTokenType,
  readonly RegulatoryWarningRule[]
> = {
  ART: [
    {
      ruleId: 'A7ConditionalRuleA9',
      esmaSeverity: 'WARNING',
      fieldId: 'art.31',
      violated: (reported) => reported('art.29') && reported('art.31'),
      message:
        'A.7 Legal entity identifier is provided, and ESMA says that A.9 Parent company should then not be reported. Check whether A.9 belongs in this white paper.',
    },
    conditionalWarning(
      'A9ConditionalRuleA12',
      'art.42',
      (reported) => reported('art.31'),
      'A.9 Parent company is provided, so A.12 Parent company business activity should also be provided.'
    ),
    presenceWarning(
      'B5PastMilestonesPresenceRule',
      'art.79',
      'B.5 Plans for the token: past milestones should be provided.'
    ),
    presenceWarning(
      'B5FutureMilestonesPresenceRule',
      'art.80',
      'B.5 Plans for the token: future milestones should be provided.'
    ),
    whereAvailableWarning(
      'B15PresenceRule',
      'art.91',
      'B.15 Digital token identifier',
      3,
      ' Without a DTI, B.1, B.2 and E.1 are required instead.'
    ),
    whereAvailableWarning(
      'B16PresenceRule',
      'art.92',
      'B.16 Functionally fungible group digital token identifier',
      3
    ),
    {
      ruleId: 'C1ConditionalRuleC2',
      esmaSeverity: 'WARNING',
      fieldId: 'art.102',
      violated: (reported, values) =>
        offersToPublic(reported, values) &&
        !reported('art.102') &&
        !reported('art.103'),
      message:
        'For an offer to the public, C.2 Fundraising target should be given in units or as a digital token identifier.',
    },
    conditionalWarning(
      'C1ConditionalRuleC13',
      'art.120',
      offersToPublic,
      'For an offer to the public, C.13 Offer phases should be provided.'
    ),
    conditionalWarning(
      'C1ConditionalRuleC14',
      'art.121',
      offersToPublic,
      'For an offer to the public, C.14 Early purchase discount should be provided.'
    ),
    conditionalWarning(
      'C1ConditionalRuleC15',
      'art.122',
      offersToPublic,
      'For an offer to the public, C.15 Time-limited offer should be answered.'
    ),
    conditionalWarning(
      'C15ConditionalRuleC16',
      'art.123',
      (_, values) => isBoolean(values, 'art.122', true),
      'C.15 says the offer is time-limited, so C.16 Subscription period beginning should be provided.'
    ),
    conditionalWarning(
      'C15ConditionalRuleC17',
      'art.124',
      (_, values) => isBoolean(values, 'art.122', true),
      'C.15 says the offer is time-limited, so C.17 Subscription period end should be provided.'
    ),
    {
      ruleId: 'C17ConditionalRuleC16',
      esmaSeverity: 'WARNING',
      fieldId: 'art.124',
      violated: (reported, values) =>
        reported('art.123') &&
        reported('art.124') &&
        String(values['art.124']).trim() <= String(values['art.123']).trim(),
      message:
        'C.17 Subscription period end should be later than C.16 Subscription period beginning.',
    },
    conditionalWarning(
      'C1ConditionalRuleC21',
      'art.129',
      offersToPublic,
      'For an offer to the public, C.21 CASP name should be provided.'
    ),
    conditionalWarning(
      'C1ConditionalRuleC26',
      'art.135',
      admitsToTrading,
      'For an admission to trading, C.26 Trading platforms access should be provided.'
    ),
    conditionalWarning(
      'C1ConditionalRuleC27',
      'art.136',
      admitsToTrading,
      'For an admission to trading, C.27 Involved costs should be provided.'
    ),
  ],
  EMT: [
    presenceWarning(
      'A9PresenceRule',
      'emt.32',
      'A.9 Contact telephone number should be provided.'
    ),
    presenceWarning(
      'A10PresenceRule',
      'emt.33',
      'A.10 E-mail address should be provided.'
    ),
    conditionalWarning(
      'A12ConditionalRuleA15',
      'emt.46',
      (reported) => reported('emt.35'),
      'A.12 Parent company is provided, so A.15 Parent company business activity should also be provided.'
    ),
    whereAvailableWarning(
      'B12PresenceRule',
      'emt.86',
      'B.12 Digital token identifier',
      4,
      ' Without a DTI, B.1, B.2 and E.1 are required instead.'
    ),
    whereAvailableWarning(
      'B13PresenceRule',
      'emt.87',
      'B.13 Functionally fungible group digital token identifier',
      4
    ),
  ],
}

interface FieldLocation {
  field: TokenFieldSchema
  sectionId: TokenSchema['sections'][number]['id']
}

const fieldLocations = new Map<
  RegulatoryTokenType,
  Map<string, FieldLocation>
>()

function getFieldLocations(schema: TokenSchema): Map<string, FieldLocation> {
  let locations = fieldLocations.get(schema.tokenType)
  if (!locations) {
    locations = new Map()
    for (const section of schema.sections) {
      for (const group of section.groups) {
        for (const field of group.fields) {
          locations.set(field.id, { field, sectionId: section.id })
        }
      }
    }
    fieldLocations.set(schema.tokenType, locations)
  }
  return locations
}

function isReported(
  locations: Map<string, FieldLocation>,
  values: VariantValues,
  fieldId: string
): boolean {
  const value = values[fieldId]
  if (!isTokenFieldFilled(value)) return false
  const location = locations.get(fieldId)
  return !location || !getRegulatoryTokenFieldError(location.field, value)
}

/** The ESMA warning rules the draft breaks, in rule order. */
export function getRegulatoryWarnings(
  tokenType: RegulatoryTokenType,
  values: VariantValues
): RegulatoryWarningRule[] {
  const schema = getTokenSchema(tokenType)
  if (!schema) return []
  const locations = getFieldLocations(schema)
  const reported = (fieldId: string) => isReported(locations, values, fieldId)
  return REGULATORY_WARNING_RULES[tokenType].filter((rule) =>
    rule.violated(reported, values)
  )
}

/** Warning messages for one field, for its hint in the form. */
export function getRegulatoryFieldWarnings(
  tokenType: RegulatoryTokenType,
  fieldId: string,
  values: VariantValues
): string[] {
  return getRegulatoryWarnings(tokenType, values)
    .filter((rule) => rule.fieldId === fieldId)
    .map((rule) => rule.message)
}

// ---------------------------------------------------------------------------
// Export issues
// ---------------------------------------------------------------------------

/** App rule id of a non-English language field (same id as for OTHR F.12). */
export const LANGUAGE_RULE_ID = 'APP-language'
const LANGUAGE_FIELD_QNAMES: ReadonlySet<string> = new Set([
  'mica:InformationAboutLanguagesUsedInAssetreferencedTokenWhitePaper',
  'mica:InformationAboutLanguagesUsedInEmoneyTokenWhitePaper',
])
const LANGUAGE_WARNING =
  'This field names a language other than English. This tool produces white papers in English only, and the exported file declares its language as English (xml:lang="en"), as the Reporting Manual requires the declared language to match the text (Guidance 2.4.2). Enter English; a white paper in another language needs its own file.'

/** App rule id of a missing issuer identifier (same id as for OTHR). */
export const ENTITY_IDENTIFIER_RULE_ID = 'APP-entity-identifier'
/** Rule id of the 500,000 kWh threshold (same id as for OTHR). */
export const ENERGY_THRESHOLD_RULE_ID = 'DR2025/422-Art4(2)'

function getIssuerIdentifierIssue(
  schema: TokenSchema,
  values: VariantValues
): ExportIssue | undefined {
  const lei = schema.leiField ? values[schema.leiField] : undefined
  const other = schema.alternateIdentifierField
    ? values[schema.alternateIdentifierField]
    : undefined
  const hasValidLei =
    typeof lei === 'string' && validateLEI(lei.trim().toUpperCase()).valid
  const hasOther = typeof other === 'string' && other.trim().length > 0
  if (hasValidLei || hasOther) return undefined
  return {
    code: '',
    label: 'Issuer identifier',
    severity: 'error',
    message:
      "The export needs the issuer's legal entity identifier (LEI) or, if it has none, its national identifier. Enter one of them in Part A.",
    sectionId: 'partA',
    ruleId: ENTITY_IDENTIFIER_RULE_ID,
    kind: 'app',
    ...(schema.leiField ? { fieldId: schema.leiField } : {}),
  }
}

/**
 * Everything the export dialog should tell the user about an ART or EMT draft
 * before export, as errors: required fields that are empty (including the
 * conditional ERROR rules of ESMA's formula linkbase and the 500,000 kWh
 * threshold of Delegated Regulation (EU) 2025/422), values that are invalid
 * and therefore not exported, and a missing issuer identifier (which blocks
 * the export). As warnings: the ESMA WARNING rules the draft breaks
 * (REGULATORY_WARNING_RULES). Returns [] for OTHR.
 */
export function getRegulatoryExportIssues(data: WhitepaperData): ExportIssue[] {
  if (data.tokenType === 'OTHR') return []
  const schema = getTokenSchema(data.tokenType)
  if (!schema) return []
  const values = data.variantFields
  const issues: ExportIssue[] = []

  const identifierIssue = getIssuerIdentifierIssue(schema, values)
  if (identifierIssue) issues.push(identifierIssue)

  for (const section of schema.sections) {
    for (const group of section.groups) {
      const groupCode = group.title ? splitFieldCode(group.title).code : ''
      const itemCount = getRepeatableItemCount(group, values)
      for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
        const repeatableIndex = group.repeatable ? itemIndex : undefined
        for (const field of group.fields) {
          if (field.hidden) continue
          const storageKey = getTokenFieldStorageKey(field, repeatableIndex)
          const value = values[storageKey]
          const required = isRegulatoryTokenFieldRequired(
            schema.tokenType,
            field,
            values
          )
          const filled = isTokenFieldFilled(value)
          const error = filled
            ? getRegulatoryTokenFieldError(field, value)
            : undefined
          if (!error && (filled || !required)) continue

          const split = splitFieldCode(field.label)
          const itemPrefix = group.repeatable
            ? `${group.repeatable.itemLabel} ${itemIndex + 1}: `
            : ''
          const groupPrefix =
            !split.code && group.title
              ? `${splitFieldCode(group.title).label}: `
              : ''
          const energyRule =
            !error &&
            !field.required &&
            isEnergyThresholdField(schema.tokenType, field.id)
          issues.push({
            code: split.code || groupCode,
            label: `${itemPrefix}${groupPrefix}${split.label}`,
            severity: 'error',
            message: error
              ? error
              : energyRule
                ? `Required field is empty. ${ENERGY_THRESHOLD_HINT}`
                : 'Required field is empty.',
            sectionId: section.id,
            fieldId: storageKey,
            ...(energyRule ? { ruleId: ENERGY_THRESHOLD_RULE_ID } : {}),
            // Schema-required fields and the conditional rules mirror ESMA
            // ERROR rules; the energy threshold comes from DR 2025/422.
            kind: error ? 'invalid' : energyRule ? 'legal' : 'esma',
          })
        }
      }
    }
  }

  const locations = getFieldLocations(schema)
  // The export declares xml:lang="en" (Reporting Manual Guidance 2.4.2), so
  // the language field must name English only (same rule as OTHR F.12).
  for (const [fieldId, location] of locations) {
    if (!LANGUAGE_FIELD_QNAMES.has(location.field.qname)) continue
    const value = values[fieldId]
    if (typeof value !== 'string' || !namesNonEnglishLanguage(value)) continue
    const split = splitFieldCode(location.field.label)
    issues.push({
      code: split.code,
      label: split.label,
      severity: 'warning',
      message: LANGUAGE_WARNING,
      sectionId: location.sectionId,
      fieldId,
      ruleId: LANGUAGE_RULE_ID,
      kind: 'app',
    })
  }
  for (const rule of getRegulatoryWarnings(schema.tokenType, values)) {
    const location = locations.get(rule.fieldId)
    if (!location) continue
    const split = splitFieldCode(location.field.label)
    issues.push({
      code: split.code,
      label: split.label,
      severity: 'warning',
      message:
        rule.esmaSeverity === 'WARNING'
          ? `${rule.message} (ESMA warning rule ${rule.ruleId}; the file passes ESMA validation with a warning.)`
          : rule.message,
      sectionId: location.sectionId,
      fieldId: rule.fieldId,
      ruleId: rule.ruleId,
      kind: 'esma',
    })
  }
  return issues
}
