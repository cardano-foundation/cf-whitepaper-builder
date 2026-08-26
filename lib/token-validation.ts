import { getTokenFieldOptions, isTokenFieldFilled } from './token-config'
import type {
  RegulatoryTokenType,
  TokenFieldSchema,
  TokenFieldValue,
} from './types/token'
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
    'art.129',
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

export function getRegulatoryTokenFieldError(
  field: TokenFieldSchema,
  value: TokenFieldValue | undefined,
  values: VariantValues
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
  if (
    numericTypes.has(field.type) &&
    (typeof value !== 'number' || !Number.isFinite(value))
  ) {
    return 'Enter a valid number.'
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
  if (
    field.id === 'art.124' &&
    typeof value === 'string' &&
    typeof values['art.123'] === 'string' &&
    value <= values['art.123']
  ) {
    return 'The subscription end date must be later than the beginning date.'
  }
  return undefined
}
