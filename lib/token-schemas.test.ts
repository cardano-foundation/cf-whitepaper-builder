import { describe, expect, it } from 'vitest'

import { TOKEN_ENUM_OPTIONS, TOKEN_SCHEMAS } from './token-schemas'
import fixture from './token-schemas.fixture.json'
import type {
  RegulatoryTokenType,
  TokenFieldInputType,
  TokenFieldSchema,
} from './types/token'

// lib/token-schemas.fixture.json lists every reportable (non-abstract)
// concept of ESMA Tables 3 and 4 with its taxonomy type and period type, the
// members of the mica: enumeration domains, and the codes of the XBRL
// International currency and country taxonomies that mica_cor.xsd imports. It
// was extracted from the ESMA MiCA taxonomy package 2025-03-31
// (mica-pre-table_3.xml, mica-pre-table_4.xml, mica_cor.xsd, mica_cor-def.xml).

interface FixtureConcept {
  qname: string
  code: string
  dataType: string
  periodType: string
  enumDomain?: string
}

const tables = fixture.tables as Record<
  RegulatoryTokenType,
  { concepts: FixtureConcept[]; enumDomains: Record<string, string[]> }
>

const INPUT_TYPES_BY_DATA_TYPE: Record<string, TokenFieldInputType[]> = {
  'xbrli:stringItemType': ['text'],
  'dtr-types:textBlockItemType': ['textBlock'],
  'xbrli:booleanItemType': ['boolean', 'booleanTrue'],
  'xbrli:dateItemType': ['date'],
  'enum2:enumerationItemType': ['enumeration'],
  'enum2:enumerationSetItemType': ['enumerationSet'],
  'lei:leiItemType': ['lei'],
  'xbrli:integerItemType': ['integer'],
  'xbrli:decimalItemType': ['decimal'],
  'xbrli:monetaryItemType': ['monetary'],
  'dtr-types:percentItemType': ['percent'],
  'dtr-types:energyItemType': ['energy'],
  'dtr-types:ghgEmissionsItemType': ['ghgEmissions'],
  'dtr-types:massItemType': ['mass'],
  'dtr-types:volumeItemType': ['volume'],
}

function fieldsOf(tokenType: RegulatoryTokenType): TokenFieldSchema[] {
  return TOKEN_SCHEMAS[tokenType].sections.flatMap((section) =>
    section.groups.flatMap((group) => group.fields)
  )
}

describe.each(['ART', 'EMT'] as const)('%s schema', (tokenType) => {
  const fields = fieldsOf(tokenType)
  const concepts = new Map(
    tables[tokenType].concepts.map((concept) => [concept.qname, concept])
  )

  it('covers every reportable concept of the ESMA table exactly once', () => {
    const blockTags = TOKEN_SCHEMAS[tokenType].sections.flatMap((section) =>
      section.blockTag ? [section.blockTag.qname] : []
    )
    const reported = [...fields.map((field) => field.qname), ...blockTags]
    expect(new Set(reported).size).toBe(reported.length)
    expect([...reported].sort()).toEqual([...concepts.keys()].sort())
  })

  it('has unique field ids', () => {
    const ids = fields.map((field) => field.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('records the taxonomy data type and period type of every field', () => {
    for (const field of fields) {
      const concept = concepts.get(field.qname)
      expect(concept, field.id).toBeDefined()
      expect(field.dataType, field.id).toBe(concept?.dataType)
      expect(field.periodType, field.id).toBe(concept?.periodType)
      expect(INPUT_TYPES_BY_DATA_TYPE[field.dataType], field.id).toContain(
        field.type
      )
    }
  })

  it('offers exactly the taxonomy members for every enumeration', () => {
    for (const field of fields) {
      if (field.type !== 'enumeration' && field.type !== 'enumerationSet') {
        expect(field.optionSet === undefined || field.type === 'monetary').toBe(
          true
        )
        continue
      }
      const domain = concepts.get(field.qname)?.enumDomain ?? ''
      const codes = (TOKEN_ENUM_OPTIONS[field.optionSet ?? ''] ?? []).map(
        (option) => option.code
      )
      let expected: string[]
      if (domain === 'country:CountryDomain') {
        expected = fixture.countryCodes.map(
          (code) => `https://xbrl.org/2024/iso3166#${code}`
        )
      } else if (domain === 'currency:CurrencyDomain') {
        expected = fixture.currencyCodes.map(
          (code) => `http://www.xbrl.org/2003/iso4217#${code}`
        )
      } else if (tables[tokenType].enumDomains[domain]) {
        expected = tables[tokenType].enumDomains[domain]
      } else {
        // Single-member domains (the white paper type) are the domain itself.
        expected = [
          `https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#${domain.split(':')[1]}`,
        ]
      }
      expect([...codes].sort(), field.id).toEqual([...expected].sort())
    }
  })

  it('exports energy in kWh as typed (scale 0), S.14/S.27 scaled, and uses the UTR units', () => {
    const units: Partial<Record<TokenFieldInputType, string>> = {
      energy: 'utr:kWh',
      ghgEmissions: 'utr:tCO2e',
      mass: 'utr:t',
      volume: 'utr:m3',
      percent: 'xbrli:pure',
      decimal: 'xbrli:pure',
      integer: 'xbrli:pure',
    }
    for (const field of fields) {
      const unit = units[field.type]
      if (!unit) continue
      expect(field.unitRef, field.id).toBe(unit)
      // S.14 is entered in kgCO2e and S.27 in grams (DR 2025/422); the UTR
      // has no such units, so they are filed in t(CO2e) with a scale.
      const expectedScale =
        field.type === 'percent'
          ? -2
          : field.qname === 'mica:GHGIntensity'
            ? -3
            : field.qname === 'mica:WasteIntensityAllTypes'
              ? -6
              : 0
      expect(field.scale ?? 0, field.id).toBe(expectedScale)
    }
    expect(fields.filter((field) => field.type === 'energy')).toHaveLength(3)
  })

  it('has clean labels', () => {
    for (const field of fields) {
      expect(field.label, field.id).not.toMatch(/#\d+$|addess/)
      expect(field.label, field.id).not.toMatch(/^S\.\s\d/)
    }
  })

  it('keeps only its own sub-fields in a group titled with an ITS code', () => {
    // A titled group prints as an <h3> in the form and the export: fields
    // with a code of their own (A.6 under 'A.5 Head office') do not belong.
    const code = (label: string) =>
      /^((?:[A-Z]{1,2})\.\d+(?:\.\d+)*)\s/.exec(label)?.[1]
    for (const section of TOKEN_SCHEMAS[tokenType].sections) {
      for (const group of section.groups) {
        const groupCode = group.title ? code(group.title) : undefined
        if (!groupCode) continue
        for (const field of group.fields) {
          const fieldCode = code(field.label)
          if (fieldCode) expect(fieldCode, field.id).toBe(groupCode)
        }
      }
    }
  })

  it('wraps the sustainability section in the H.1 / G.1 block tag', () => {
    const section = TOKEN_SCHEMAS[tokenType].sections.find(
      (candidate) => candidate.blockTag
    )
    expect(section?.id).toBe(tokenType === 'ART' ? 'partH' : 'partG')
    expect(concepts.get(section?.blockTag?.qname ?? '')?.dataType).toBe(
      'dtr-types:textBlockItemType'
    )
  })
})

describe('ART Part AA', () => {
  it('collects AA.1 to AA.4 in their own section', () => {
    const section = TOKEN_SCHEMAS.ART.sections.find(
      (candidate) => candidate.id === 'partAA'
    )
    const codes = section?.groups
      .flatMap((group) => group.fields)
      .map((field) => field.label.split(' ')[0])
    expect(codes).toEqual(['AA.1', 'AA.1.2', 'AA.2', 'AA.3', 'AA.3.1', 'AA.4'])
  })
})

describe('currency options', () => {
  it('offers only current currencies, with names, for monetary amounts', () => {
    const options = TOKEN_ENUM_OPTIONS.CurrencyCode
    const codes = options.map((option) => option.code)
    for (const code of ['XXX', 'XTS', 'XAU', 'XAG', 'XDR', 'BOV']) {
      expect(codes).not.toContain(code)
    }
    for (const code of ['EUR', 'USD', 'CHF', 'XOF', 'XCG']) {
      expect(codes).toContain(code)
    }
    expect(options.find((option) => option.code === 'EUR')?.name).toBe(
      'EUR – Euro'
    )
    expect(codes).toEqual([...codes].sort())
  })
})
