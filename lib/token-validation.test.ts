import { describe, expect, it } from 'vitest'

import { createRegulatorySample } from './export/__fixtures__/regulatory-drafts'
import {
  createVariantFieldDefaults,
  getRepeatableCountKey,
  getRepeatableItemCount,
  getTokenField,
  getTokenFieldPeriod,
  getTokenSchema,
  getVariantDisplayValue,
} from './token-config'
import {
  ENERGY_THRESHOLD_FIELDS,
  ENERGY_THRESHOLD_RULE_ID,
  REGULATORY_WARNING_RULES,
  getRegulatoryExportIssues,
  getRegulatoryFieldWarnings,
  getRegulatoryTokenFieldError,
  isRegulatoryTokenFieldRequired,
  splitFieldCode,
} from './token-validation'
import type {
  TokenFieldGroup,
  TokenFieldSchema,
  TokenFieldValue,
} from './types/token'
import type { WhitepaperData } from './types/whitepaper'

const VALID_LEI = '529900T8BM49AURSDO55'

function field(tokenType: 'ART' | 'EMT', id: string): TokenFieldSchema {
  const found = getTokenField(tokenType, id)
  if (!found) throw new Error(`missing field ${id}`)
  return found
}

function draft(
  tokenType: 'ART' | 'EMT' | 'OTHR',
  values: Record<string, TokenFieldValue>
): WhitepaperData {
  return {
    tokenType,
    variantFields: values,
  } as unknown as WhitepaperData
}

describe('numeric values', () => {
  it('rejects negative amounts and indicators', () => {
    expect(getRegulatoryTokenFieldError(field('ART', 'art.221'), -1)).toMatch(
      /zero or a positive/
    )
    expect(
      getRegulatoryTokenFieldError(field('ART', 'art.221'), 0)
    ).toBeUndefined()
  })

  it('keeps percentages between 0 and 100', () => {
    const percent = field('EMT', 'emt.151')
    expect(getRegulatoryTokenFieldError(percent, 100)).toBeUndefined()
    expect(getRegulatoryTokenFieldError(percent, 100.5)).toMatch(/0 to 100/)
  })
})

describe('Part AA rules (ESMA AA1ConditionalRuleAA2 ...)', () => {
  const required = (id: string, values: Record<string, TokenFieldValue>) =>
    isRegulatoryTokenFieldRequired('ART', field('ART', id), values)

  it('requires the reason once another offeror is named', () => {
    expect(required('art.59', {})).toBe(false)
    expect(required('art.59', { 'art.57': VALID_LEI })).toBe(true)
    expect(required('art.59', { 'art.58': 'HRB 1' })).toBe(true)
  })

  it('requires an identifier for the offeror once a reason is given', () => {
    expect(required('art.57', { 'art.59': 'Reason' })).toBe(true)
    expect(required('art.58', { 'art.59': 'Reason' })).toBe(true)
    expect(required('art.57', { 'art.59': 'Reason', 'art.58': 'HRB 1' })).toBe(
      false
    )
    expect(
      required('art.58', { 'art.59': 'Reason', 'art.57': VALID_LEI })
    ).toBe(false)
  })

  it('applies the same pairing to the persons drawing up the white paper', () => {
    expect(required('art.62', { 'art.61': 'HRB 2' })).toBe(true)
    expect(required('art.60', { 'art.62': 'Reason' })).toBe(true)
    expect(
      required('art.61', { 'art.62': 'Reason', 'art.60': VALID_LEI })
    ).toBe(false)
  })
})

describe('splitFieldCode', () => {
  it('separates the ITS code from the label', () => {
    expect(splitFieldCode('A.7 Legal entity identifier')).toEqual({
      code: 'A.7',
      label: 'Legal entity identifier',
    })
    expect(splitFieldCode('AA.1.2 Other identifier').code).toBe('AA.1.2')
    expect(splitFieldCode('S.17 Energy mix').code).toBe('S.17')
    expect(splitFieldCode('Registered address')).toEqual({
      code: '',
      label: 'Registered address',
    })
  })
})

describe('getRegulatoryExportIssues', () => {
  it('returns nothing for OTHR drafts', () => {
    expect(getRegulatoryExportIssues(draft('OTHR', {}))).toEqual([])
  })

  it('reports the missing issuer identifier and empty required fields', () => {
    const issues = getRegulatoryExportIssues(
      draft('EMT', createVariantFieldDefaults('EMT'))
    )
    expect(issues[0]).toMatchObject({
      label: 'Issuer identifier',
      severity: 'error',
      sectionId: 'partA',
    })
    const notification = issues.find((issue) => issue.code === 'I.01')
    expect(notification).toMatchObject({
      label: 'Date of notification',
      message: 'Required field is empty.',
      sectionId: 'generalInfo',
    })
    // Fixed statements are filled automatically and never reported.
    expect(issues.some((issue) => issue.code === 'I.02')).toBe(false)
    // Repeatable items are named.
    expect(issues.some((issue) => issue.label.startsWith('Member 1: '))).toBe(
      true
    )
  })

  it('reports invalid values with the validation message', () => {
    const values = {
      ...createVariantFieldDefaults('ART'),
      'art.29': VALID_LEI,
      'art.221': -3,
    }
    const issues = getRegulatoryExportIssues(draft('ART', values))
    expect(issues.some((issue) => issue.label === 'Issuer identifier')).toBe(
      false
    )
    expect(issues.find((issue) => issue.code === 'S.8')).toMatchObject({
      message: 'Enter zero or a positive number.',
      sectionId: 'partH',
    })
  })

  it('accepts a national identifier instead of an LEI', () => {
    const issues = getRegulatoryExportIssues(
      draft('ART', { 'art.30': 'HRB 12345' })
    )
    expect(issues.some((issue) => issue.label === 'Issuer identifier')).toBe(
      false
    )
  })
})

describe('token-config', () => {
  const periods = {
    duration: { startDate: '2026-01-01', endDate: '2026-12-31' },
    instant: '2026-03-15',
    usedFallbackDate: false,
  }

  it('takes the period type from the taxonomy', () => {
    expect(getTokenFieldPeriod(field('ART', 'art.8'), periods)).toEqual({
      type: 'instant',
      instant: '2026-03-15',
    })
    expect(getTokenFieldPeriod(field('ART', 'art.13'), periods)).toEqual({
      type: 'duration',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    })
  })

  it('shows option names, not taxonomy URIs', () => {
    const values = {
      'emt.91': [
        'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FranceMemberState',
        'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustriaMemberState',
      ],
    }
    expect(getVariantDisplayValue('EMT', values, 'emt.91')).toBe(
      'France, Austria'
    )
  })
})

describe('energy threshold (Delegated Regulation (EU) 2025/422, Art. 4(2))', () => {
  it.each(['ART', 'EMT'] as const)(
    '%s: S.10-S.16 are required only above 500,000 kWh',
    (tokenType) => {
      const { energyField, fields: thresholdFields } =
        ENERGY_THRESHOLD_FIELDS[tokenType]
      for (const id of thresholdFields) {
        const schemaField = field(tokenType, id)
        expect(schemaField.label).toMatch(/^S\.1[0-6] /)
        expect(
          isRegulatoryTokenFieldRequired(tokenType, schemaField, {
            [energyField]: 500_000,
          })
        ).toBe(false)
        expect(
          isRegulatoryTokenFieldRequired(tokenType, schemaField, {
            [energyField]: 500_001,
          })
        ).toBe(true)
      }
      expect(field(tokenType, energyField).label).toMatch(/^S\.8 /)
    }
  )

  it('cites Delegated Regulation 2025/422 as the rule, not ESMA', () => {
    const issues = getRegulatoryExportIssues(
      draft('EMT', {
        ...createRegulatorySample('EMT').variantFields,
        'emt.146': 900_000,
        'emt.151': null,
      })
    )
    expect(issues.find((issue) => issue.fieldId === 'emt.151')).toMatchObject({
      severity: 'error',
      ruleId: ENERGY_THRESHOLD_RULE_ID,
    })
  })
})

const OFFER_TO_PUBLIC =
  'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferToPublic'
const ADMISSION_TO_TRADING =
  'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AdmissionToTrading'

describe('ESMA warning rules (mica-for-table_3/4.xml)', () => {
  const warningIds = (
    tokenType: 'ART' | 'EMT',
    values: Record<string, TokenFieldValue>
  ) =>
    getRegulatoryExportIssues(draft(tokenType, values))
      .filter((issue) => issue.severity === 'warning')
      .map((issue) => issue.ruleId)

  it('covers every WARNING assertion of Tables 3 and 4', () => {
    // 14 WARNING assertions in mica-for-table_3.xml, 3 in mica-for-table_4.xml.
    const esmaWarnings = (tokenType: 'ART' | 'EMT') =>
      REGULATORY_WARNING_RULES[tokenType]
        .filter((rule) => rule.esmaSeverity === 'WARNING')
        .map((rule) => rule.ruleId)
        .sort()
    expect(esmaWarnings('ART')).toEqual(
      [
        'A7ConditionalRuleA9',
        'A9ConditionalRuleA12',
        'B5FutureMilestonesPresenceRule',
        'B5PastMilestonesPresenceRule',
        'C15ConditionalRuleC16',
        'C15ConditionalRuleC17',
        'C17ConditionalRuleC16',
        'C1ConditionalRuleC13',
        'C1ConditionalRuleC14',
        'C1ConditionalRuleC15',
        'C1ConditionalRuleC2',
        'C1ConditionalRuleC21',
        'C1ConditionalRuleC26',
        'C1ConditionalRuleC27',
      ].sort()
    )
    expect(esmaWarnings('EMT')).toEqual(
      ['A10PresenceRule', 'A12ConditionalRuleA15', 'A9PresenceRule'].sort()
    )
    for (const tokenType of ['ART', 'EMT'] as const) {
      for (const rule of REGULATORY_WARNING_RULES[tokenType]) {
        const target = field(tokenType, rule.fieldId)
        // A warning never makes its field required (no blocked completion).
        expect(target.required, rule.ruleId).toBe(false)
      }
    }
  })

  it('reports exactly the warning Arelle reports for the complete ART sample', () => {
    // Arelle on ART-full.xhtml: errors=0, warnings=1 (A7ConditionalRuleA9).
    const issues = getRegulatoryExportIssues(createRegulatorySample('ART'))
    expect(issues.filter((issue) => issue.severity === 'error')).toEqual([])
    expect(issues.map((issue) => issue.ruleId)).toEqual(['A7ConditionalRuleA9'])
    expect(issues[0]).toMatchObject({
      code: 'A.9',
      sectionId: 'partA',
      fieldId: 'art.31',
    })
    expect(getRegulatoryExportIssues(createRegulatorySample('EMT'))).toEqual([])
  })

  it('treats C.21 CASP name as a warning, not a required field', () => {
    const values = { 'art.29': VALID_LEI, 'art.99': OFFER_TO_PUBLIC }
    expect(
      isRegulatoryTokenFieldRequired('ART', field('ART', 'art.129'), values)
    ).toBe(false)
    // C.22 and C.23 are ESMA ERROR rules and stay required.
    expect(
      isRegulatoryTokenFieldRequired('ART', field('ART', 'art.130'), values)
    ).toBe(true)
    expect(warningIds('ART', values)).toContain('C1ConditionalRuleC21')
    expect(
      warningIds('ART', { ...values, 'art.129': 'Example CASP' })
    ).not.toContain('C1ConditionalRuleC21')
  })

  it('warns, without an error, when C.17 is not after C.16', () => {
    const subscription = field('ART', 'art.124')
    const values = {
      'art.29': VALID_LEI,
      'art.122': true,
      'art.123': '2026-06-30',
      'art.124': '2026-06-01',
    }
    expect(
      getRegulatoryTokenFieldError(subscription, '2026-06-01')
    ).toBeUndefined()
    expect(warningIds('ART', values)).toContain('C17ConditionalRuleC16')
    expect(
      getRegulatoryFieldWarnings('ART', 'art.124', values).join(' ')
    ).toMatch(/later than C\.16/)
    expect(
      warningIds('ART', { ...values, 'art.124': '2026-07-01' })
    ).not.toContain('C17ConditionalRuleC16')
  })

  it('applies the conditional rules only when their condition holds', () => {
    const base = { 'art.29': VALID_LEI }
    expect(warningIds('ART', base)).not.toContain('C1ConditionalRuleC26')
    expect(
      warningIds('ART', { ...base, 'art.99': ADMISSION_TO_TRADING })
    ).toEqual(
      expect.arrayContaining(['C1ConditionalRuleC26', 'C1ConditionalRuleC27'])
    )
    expect(warningIds('ART', { ...base, 'art.31': 'Parent' })).toEqual(
      expect.arrayContaining(['A7ConditionalRuleA9', 'A9ConditionalRuleA12'])
    )
    // An invalid LEI is not exported, so A7ConditionalRuleA9 cannot fire.
    expect(
      warningIds('ART', { 'art.29': 'NOT-AN-LEI', 'art.31': 'Parent' })
    ).not.toContain('A7ConditionalRuleA9')
    expect(warningIds('EMT', { 'emt.35': 'Parent' })).toEqual(
      expect.arrayContaining([
        'A9PresenceRule',
        'A10PresenceRule',
        'A12ConditionalRuleA15',
      ])
    )
  })

  it('treats the "where available" DTIs like OTHR F.13/F.14', () => {
    for (const [tokenType, ids, rules] of [
      ['ART', ['art.91', 'art.92'], ['B15PresenceRule', 'B16PresenceRule']],
      ['EMT', ['emt.86', 'emt.87'], ['B12PresenceRule', 'B13PresenceRule']],
    ] as const) {
      const values = createRegulatorySample(tokenType).variantFields
      for (const id of ids) {
        values[id] = ''
        expect(field(tokenType, id).label).toMatch(/where available$/)
        expect(
          isRegulatoryTokenFieldRequired(
            tokenType,
            field(tokenType, id),
            values
          )
        ).toBe(false)
      }
      const issues = getRegulatoryExportIssues(draft(tokenType, values))
      expect(issues.filter((issue) => issue.severity === 'error')).toEqual([])
      const warnings = issues.filter((issue) => issue.severity === 'warning')
      for (const rule of rules) {
        const warning = warnings.find((issue) => issue.ruleId === rule)
        expect(warning?.message).toContain(`ESMA's validation rule ${rule}`)
      }
    }
  })

  it('tags every warning with its ESMA rule id', () => {
    for (const issue of getRegulatoryExportIssues(
      draft('ART', { 'art.29': VALID_LEI, 'art.99': OFFER_TO_PUBLIC })
    )) {
      if (issue.severity !== 'warning') continue
      expect(issue.ruleId).toMatch(/Rule/)
      expect(issue.fieldId).toBeTruthy()
    }
  })
})

describe('language of the white paper (xml:lang="en")', () => {
  it.each([
    ['ART', 'art.90'],
    ['EMT', 'emt.85'],
  ] as const)('%s warns when %s names another language', (tokenType, id) => {
    expect(field(tokenType, id).placeholder).toBe('English')
    const sample = createRegulatorySample(tokenType)
    const languageIssues = (value: string) =>
      getRegulatoryExportIssues({
        ...sample,
        variantFields: { ...sample.variantFields, [id]: value },
      }).filter((issue) => issue.ruleId === 'APP-language')
    expect(languageIssues('English')).toEqual([])
    const [issue] = languageIssues('English, German')
    expect(issue).toMatchObject({
      severity: 'warning',
      fieldId: id,
      kind: 'app',
    })
  })
})

describe('getRepeatableItemCount', () => {
  const group = getTokenSchema('ART')!
    .sections.flatMap((section) => section.groups)
    .find((candidate) => candidate.repeatable)! as TokenFieldGroup &
    Required<Pick<TokenFieldGroup, 'repeatable'>>
  const countKey = getRepeatableCountKey(group.repeatable.key)

  it('uses the stored count and ignores values beyond it', () => {
    expect(
      getRepeatableItemCount(group, { [countKey]: 1, 'art.34::3': 'Ghost' })
    ).toBe(1)
    expect(getRepeatableItemCount(group, { [countKey]: 2.7 })).toBe(2)
  })

  it('falls back to the initial items and respects the minimum', () => {
    expect(getRepeatableItemCount(group, {})).toBe(
      group.repeatable.initialItems
    )
    expect(getRepeatableItemCount(group, { [countKey]: -4 })).toBe(
      group.repeatable.minimumItems
    )
    expect(getRepeatableItemCount({ fields: [] }, {})).toBe(1)
  })

  it('does not validate items beyond the stored count', () => {
    const values = {
      ...createRegulatorySample('ART').variantFields,
      [countKey]: 1,
      'art.34::3': 'Ghost member',
    }
    expect(
      getRegulatoryExportIssues(draft('ART', values)).some((issue) =>
        issue.label.startsWith('Member 3')
      )
    ).toBe(false)
  })
})
