// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  createVariantFieldDefaults,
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

import { isExportError } from './errors'
import { buildNationalIdentifierScheme } from './ixbrl'
import {
  LEI_SCHEME,
  escapeXml,
  formatXbrlNumber,
  generateRegulatoryTokenXHTML,
  isExportableValue,
  normalizeEnumerationSet,
  stripInvalidXmlChars,
  textToXhtmlParagraphs,
} from './regulatory-token-xhtml-generator'

const VALID_LEI = '529900T8BM49AURSDO55'
const IX = 'http://www.xbrl.org/2013/inlineXBRL'
const MS = 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#'

function sampleValue(field: TokenFieldSchema): TokenFieldValue {
  const options = getTokenFieldOptions(field)
  const label = field.label.toLowerCase()
  switch (field.type) {
    case 'booleanTrue':
      return true
    case 'boolean':
      return Number(field.id.split('.')[1]) % 2 === 0
    case 'date':
      return field.id === 'art.124' ? '2026-06-30' : '2026-03-15'
    case 'lei':
      return VALID_LEI
    case 'enumeration':
      return options[Math.min(1, options.length - 1)].code
    case 'enumerationSet':
      return [options[5].code, options[2].code, options[5].code]
    case 'integer':
      return 12
    case 'monetary':
      return 1500000.5
    case 'percent':
      return 45.5
    case 'energy':
      return 1234.56
    case 'ghgEmissions':
      return 0.0004
    case 'decimal':
    case 'mass':
    case 'volume':
      return 12.5
    case 'textBlock':
      return `First paragraph of ${field.id} & <b>not bold</b>.\nSecond line.\n\nSecond paragraph.`
    default:
      if (label.includes('digital token identifier')) return 'ABCDEF123'
      if (label.includes('fungible group identifier')) return 'ABCDEF123'
      if (label.includes('market identifier code (mic)')) return 'XAMS'
      return `Value of ${field.id}`
  }
}

function completeDraft(tokenType: RegulatoryTokenType): WhitepaperData {
  const schema = getTokenSchema(tokenType)
  if (!schema) throw new Error('missing schema')
  const values = createVariantFieldDefaults(tokenType)
  for (const section of schema.sections) {
    for (const group of section.groups) {
      const count = group.repeatable ? 2 : 1
      if (group.repeatable) {
        values[getRepeatableCountKey(group.repeatable.key)] = count
      }
      for (let index = 0; index < count; index++) {
        for (const field of group.fields) {
          values[
            getTokenFieldStorageKey(field, group.repeatable ? index : undefined)
          ] = sampleValue(field)
        }
      }
    }
  }
  return {
    version: '2.0.0',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    tokenType,
    variantFields: values,
  } as unknown as WhitepaperData
}

function parse(xml: string): Document {
  const document = new DOMParser().parseFromString(xml, 'application/xhtml+xml')
  const error = document.getElementsByTagName('parsererror')[0]
  if (error) throw new Error(error.textContent ?? 'parser error')
  return document
}

function facts(document: Document): Element[] {
  return [
    ...Array.from(document.getElementsByTagNameNS(IX, 'nonNumeric')),
    ...Array.from(document.getElementsByTagNameNS(IX, 'nonFraction')),
  ]
}

function factByName(document: Document, qname: string): Element {
  const fact = facts(document).find((el) => el.getAttribute('name') === qname)
  if (!fact) throw new Error(`no fact ${qname}`)
  return fact
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe.each(['ART', 'EMT'] as const)('%s export', (tokenType) => {
  const schema = getTokenSchema(tokenType)!
  const fields = schema.sections.flatMap((section) =>
    section.groups.flatMap((group) => group.fields)
  )
  const fieldByQname = new Map(fields.map((field) => [field.qname, field]))
  const xml = generateRegulatoryTokenXHTML(completeDraft(tokenType))
  const document = parse(xml)

  it('is well-formed XHTML', () => {
    expect(document.documentElement.localName).toBe('html')
  })

  it('gives every fact a unique id', () => {
    const ids = facts(document).map((fact) => fact.getAttribute('id'))
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('uses escape="true" exactly for text-block concepts', () => {
    for (const fact of document.getElementsByTagNameNS(IX, 'nonNumeric')) {
      const field = fieldByQname.get(fact.getAttribute('name') ?? '')
      const isTextBlock =
        field?.dataType === 'dtr-types:textBlockItemType' ||
        schema.sections.some(
          (section) => section.blockTag?.qname === fact.getAttribute('name')
        )
      expect(fact.getAttribute('escape'), fact.getAttribute('name') ?? '').toBe(
        isTextBlock ? 'true' : 'false'
      )
    }
  })

  it('writes text blocks as escaped paragraphs', () => {
    const field = fields.find((candidate) => candidate.type === 'textBlock')!
    const fact = factByName(document, field.qname)
    const paragraphs = fact.getElementsByTagName('p')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0].textContent).toContain('& <b>not bold</b>.')
    expect(paragraphs[0].getElementsByTagName('br')).toHaveLength(1)
    expect(fact.getElementsByTagName('b')).toHaveLength(0)
  })

  it('puts enumerations in ix:hidden and links the visible label', () => {
    const hidden = document.getElementsByTagNameNS(IX, 'hidden')[0]
    const hiddenFacts = Array.from(hidden.children)
    expect(hiddenFacts.length).toBeGreaterThan(0)
    for (const fact of hiddenFacts) {
      const field = fieldByQname.get(fact.getAttribute('name') ?? '')
      expect(['enumeration', 'enumerationSet']).toContain(field?.type)
    }
    const linked = Array.from(document.querySelectorAll('[style]'))
      .map((el) => /-ix-hidden:\s*([\w-]+)/.exec(el.getAttribute('style')!))
      .filter((match): match is RegExpExecArray => Boolean(match))
      .map((match) => match[1])
    expect([...linked].sort()).toEqual(
      hiddenFacts.map((fact) => fact.getAttribute('id')).sort()
    )
    for (const el of document.querySelectorAll('[style*="-ix-hidden"]')) {
      expect(el.textContent).not.toMatch(/^https?:/)
    }
  })

  it('sorts and de-duplicates host member states', () => {
    const field = fields.find(
      (candidate) => candidate.type === 'enumerationSet'
    )!
    const fact = factByName(document, field.qname)
    const values = (fact.textContent ?? '').split(' ')
    expect(values).toEqual([...new Set(values)].sort())
    expect(values).toHaveLength(2)
  })

  it('tags booleans with fixed-true / fixed-false around Yes / No', () => {
    for (const field of fields.filter((f) => f.type === 'boolean')) {
      const fact = facts(document).find(
        (el) => el.getAttribute('name') === field.qname
      )
      if (!fact) continue
      const yes = fact.textContent === 'Yes'
      expect(fact.getAttribute('format')).toBe(
        yes ? 'ixt4:fixed-true' : 'ixt4:fixed-false'
      )
      expect(['Yes', 'No']).toContain(fact.textContent)
    }
  })

  it('exports energy at the value typed, in kWh', () => {
    const fact = factByName(document, 'mica:EnergyConsumption')
    expect(fact.getAttribute('scale')).toBe('0')
    expect(fact.getAttribute('unitRef')).toBe('UTR_KWH')
    expect(fact.getAttribute('decimals')).toBe('2')
    expect(fact.textContent).toBe('1234.56')
  })

  it('files S.14 in kgCO2e and S.27 in grams through scale -3 / -6', () => {
    const ghg = factByName(document, 'mica:GHGIntensity')
    expect(ghg.getAttribute('unitRef')).toBe('UTR_TCO2E')
    expect(ghg.getAttribute('scale')).toBe('-3')
    // 0.0004 kg: 4 fraction digits + 3 = 7 decimals in tonnes.
    expect(ghg.getAttribute('decimals')).toBe('7')
    expect(ghg.textContent).toBe('0.0004')
    expect(ghg.nextSibling?.textContent).toMatch(/^ kgCO2e per transaction/)

    const waste = factByName(document, 'mica:WasteIntensityAllTypes')
    expect(waste.getAttribute('unitRef')).toBe('UTR_TONNE')
    expect(waste.getAttribute('scale')).toBe('-6')
    expect(waste.getAttribute('decimals')).toBe('7')
    expect(waste.textContent).toBe('12.5')
    expect(waste.nextSibling?.textContent).toMatch(/^ g per transaction/)
  })

  it('declares percentages as fractions with matching decimals', () => {
    const fact = factByName(
      document,
      'mica:RenewableEnergyConsumptionPercentage'
    )
    expect(fact.getAttribute('scale')).toBe('-2')
    expect(fact.getAttribute('decimals')).toBe('3')
  })

  it('derives the periods from the date of notification', () => {
    expect(xml).toContain(
      '<xbrli:startDate>2026-01-01</xbrli:startDate><xbrli:endDate>2026-03-15</xbrli:endDate>'
    )
    expect(xml).toContain('<xbrli:instant>2026-03-15</xbrli:instant>')
    expect(xml).not.toMatch(/2035-12-31|2025-01-01/)
    const notification = factByName(
      document,
      fields.find((field) => field.id === schema.notificationDateField)!.qname
    )
    const context = document.getElementById(
      notification.getAttribute('contextRef')!
    )
    expect(context?.textContent).toContain('2026-03-15')
  })

  it('identifies the issuer by LEI', () => {
    expect(xml).toContain(
      `<xbrli:identifier scheme="${LEI_SCHEME}">${VALID_LEI}</xbrli:identifier>`
    )
    expect(xml).not.toContain('UNKNOWN')
  })

  it('tags the whole sustainability section with the H.1 / G.1 block', () => {
    const section = schema.sections.find((candidate) => candidate.blockTag)!
    const block = factByName(document, section.blockTag!.qname)
    expect(
      block.getElementsByTagNameNS(IX, 'nonFraction').length
    ).toBeGreaterThan(5)
  })

  it('tags the table of contents heading with I.00', () => {
    const toc = fields.find((field) => field.hidden)!
    const fact = factByName(document, toc.qname)
    expect(fact.getAttribute('format')).toBe('ixt4:fixed-true')
    expect(fact.textContent).toBe('Table of contents')
  })

  it('puts General information, with the I.02 statement, before the table of contents', () => {
    // MiCA Art. 51(3) (EMT) and Art. 6(3) (OTHR): the statement must be on
    // the first page, and the print style breaks the page after the TOC.
    const statement = xml.indexOf(`id="fact-${tokenType.toLowerCase()}-9"`)
    const toc = xml.indexOf('<div class="toc">')
    const partA = xml.indexOf('<div class="section" id="partA">')
    expect(statement).toBeGreaterThan(0)
    expect(statement).toBeLessThan(toc)
    expect(xml.indexOf('<div class="section" id="generalInfo">')).toBeLessThan(
      toc
    )
    expect(toc).toBeLessThan(partA)
    expect(xml).toContain('<a href="#generalInfo">')
    expect(document.querySelectorAll('#generalInfo')).toHaveLength(1)
    if (tokenType === 'EMT') {
      expect(
        factByName(
          document,
          'mica:StatementOnIssuerResponsibilityForWhitePaperContent'
        ).textContent
      ).toMatch(/not been approved by any competent authority/)
    }
  })

  it('states the beta status and generator in XML comments only', () => {
    expect(xml).toMatch(
      /<!-- Template: ESMA MiCA taxonomy 2025-03-31, Table [34]/
    )
    expect(xml).toContain('Template status: BETA')
    expect(document.body.textContent).not.toMatch(/beta/i)
    expect(xml).toContain(
      '<meta name="generator" content="MiCA White Paper Generator'
    )
  })
})

describe('entity identifier', () => {
  it('uses the national identifier when there is no valid LEI', () => {
    const data = completeDraft('EMT')
    const schema = getTokenSchema('EMT')!
    data.variantFields[schema.leiField!] = 'NOT-AN-LEI'
    data.variantFields[schema.alternateIdentifierField!] = 'HRB 12345'
    const xml = generateRegulatoryTokenXHTML(data)
    // The scheme is the expanded name of the concept holding the identifier.
    expect(xml).toContain(
      `<xbrli:identifier scheme="${MS}EmoneyTokenIssuersAnotherIdentifierRequiredPursuantToApplicableLaw">HRB 12345</xbrli:identifier>`
    )
    expect(xml).not.toContain('NOT-AN-LEI')
    expect(xml).not.toContain('http://esma.europa.eu/mica')
  })

  it('derives the ART national identifier scheme from its A.8 concept', () => {
    const data = completeDraft('ART')
    data.variantFields['art.29'] = ''
    data.variantFields['art.30'] = 'RCS B 1234'
    const xml = generateRegulatoryTokenXHTML(data)
    const scheme = buildNationalIdentifierScheme(
      'mica:AssetreferencedTokenIssuersOtherIdentifierRequiredPursuantToApplicableNationalLaw'
    )
    expect(scheme).toBe(
      `${MS}AssetreferencedTokenIssuersOtherIdentifierRequiredPursuantToApplicableNationalLaw`
    )
    expect(xml).toContain(
      `<xbrli:identifier scheme="${scheme}">RCS B 1234</xbrli:identifier>`
    )
  })

  it('refuses to export without an identifier instead of writing UNKNOWN', () => {
    const data = completeDraft('ART')
    const schema = getTokenSchema('ART')!
    data.variantFields[schema.leiField!] = ''
    data.variantFields[schema.alternateIdentifierField!] = '  '
    let thrown: unknown
    try {
      generateRegulatoryTokenXHTML(data)
    } catch (error) {
      thrown = error
    }
    expect(isExportError(thrown)).toBe(true)
    expect((thrown as Error).message).toMatch(/issuer identifier/)
  })
})

describe('edge-case values', () => {
  it('keeps the file well-formed with control characters and markup', () => {
    const data = completeDraft('ART')
    data.variantFields['art.13'] =
      'Pasted\u0001 text\u000b with <script>x</script> ]]> ￾'
    data.variantFields['art.17'] = 'Issuer\u0002 & Co'
    const xml = generateRegulatoryTokenXHTML(data)
    const document = parse(xml)
    expect(document.getElementsByTagName('script')).toHaveLength(0)
    expect(
      factByName(
        document,
        'mica:DescriptionOfCharacteristicsOfAssetreferencedTokenExplanatory'
      ).textContent
    ).toBe('Pasted text with <script>x</script> ]]> ')
  })

  it('writes tiny, huge and negative numbers without exponent notation', () => {
    const data = completeDraft('ART')
    data.variantFields['art.227'] = 0.0000001
    data.variantFields['art.102'] = 1e21
    data.variantFields['art.230'] = -5
    const document = parse(generateRegulatoryTokenXHTML(data))
    const tiny = factByName(document, 'mica:EnergyIntensity')
    expect(tiny.textContent).toBe('0.0000001')
    expect(tiny.getAttribute('decimals')).toBe('7')
    expect(
      factByName(
        document,
        'mica:FundraisingTargetForAssetreferencedTokenExpressedInUnits'
      ).textContent
    ).toBe('1000000000000000000000')
    const negative = factByName(document, 'mica:GHGIntensity')
    expect(negative.getAttribute('sign')).toBe('-')
    expect(negative.textContent).toBe('5')
  })

  it('leaves out integers, dates and A.11 values that are not valid XBRL', () => {
    const data = completeDraft('EMT')
    data.variantFields['emt.34'] = -1.5
    data.variantFields['emt.29'] = '2026-02-30'
    const document = parse(generateRegulatoryTokenXHTML(data))
    const names = facts(document).map((fact) => fact.getAttribute('name'))
    expect(names).not.toContain('mica:EmoneyTokenIssuersResponseTimeDays')
    expect(names).not.toContain('mica:EmoneyTokenIssuersRegistrationDate')

    const responseTime = getTokenSchema('EMT')!
      .sections.flatMap((section) => section.groups.flatMap((g) => g.fields))
      .find((candidate) => candidate.id === 'emt.34')!
    expect(isExportableValue(responseTime, 12)).toBe(true)
    expect(isExportableValue(responseTime, 999)).toBe(true)
    expect(isExportableValue(responseTime, 1000)).toBe(false)
    expect(isExportableValue(responseTime, 2.5)).toBe(false)
  })

  it('falls back to the export date when the notification date is impossible', () => {
    const data = completeDraft('ART')
    data.variantFields['art.8'] = '2026-02-30'
    const xml = generateRegulatoryTokenXHTML(data)
    expect(xml).not.toContain('2026-02-30')
    expect(
      facts(parse(xml)).map((fact) => fact.getAttribute('name'))
    ).not.toContain('mica:DateOfNotificationForAssetreferencedTokenWhitePaper')
  })

  it('exports only the repeatable items the stored count covers', () => {
    // Imported or hand-edited drafts can hold values beyond the count; the
    // form, completion and export issues never show them, so neither may
    // the export.
    const data = completeDraft('ART')
    const group = getTokenSchema('ART')!
      .sections.flatMap((section) => section.groups)
      .find((candidate) => candidate.fields.some((f) => f.id === 'art.34'))!
    data.variantFields[getRepeatableCountKey(group.repeatable!.key)] = 1
    data.variantFields['art.34::3'] = 'Ghost member'
    const xml = generateRegulatoryTokenXHTML(data)
    expect(xml).toContain('<h4>Member 1</h4>')
    expect(xml).not.toContain('<h4>Member 2</h4>')
    expect(xml).not.toContain('Ghost member')
  })

  it('stamps the app version and build id', () => {
    vi.stubEnv('NEXT_PUBLIC_APP_VERSION', '1.2.3')
    vi.stubEnv('NEXT_PUBLIC_BUILD_ID', 'abc--123')
    const xml = generateRegulatoryTokenXHTML(completeDraft('EMT'))
    expect(xml).toContain('MiCA White Paper Generator 1.2.3 (build abc-123)')
    parse(xml)
  })
})

describe('helpers', () => {
  it('formats numbers for ixt4:num-dot-decimal', () => {
    expect(formatXbrlNumber(1234.56)).toEqual({
      text: '1234.56',
      negative: false,
      decimals: 2,
    })
    expect(formatXbrlNumber(1e-7).text).toBe('0.0000001')
    expect(formatXbrlNumber(1.5e-10).text).toBe('0.00000000015')
    expect(formatXbrlNumber(1.5e21).text).toBe('1500000000000000000000')
    expect(formatXbrlNumber(-5)).toEqual({
      text: '5',
      negative: true,
      decimals: 0,
    })
    expect(formatXbrlNumber(45.5, -2).decimals).toBe(3)
    expect(formatXbrlNumber(1200).decimals).toBe(0)
  })

  it('orders enumeration sets by expanded name and removes duplicates', () => {
    expect(
      normalizeEnumerationSet([
        `${MS}GermanyMemberState`,
        `${MS}FranceMemberState`,
        `${MS}GermanyMemberState`,
        `${MS}AustriaMemberState`,
      ])
    ).toEqual([
      `${MS}AustriaMemberState`,
      `${MS}FranceMemberState`,
      `${MS}GermanyMemberState`,
    ])
    // Code-point order, as Arelle compares: upper case sorts before lower case.
    expect(normalizeEnumerationSet([`${MS}b`, `${MS}B`, `${MS}a`])).toEqual([
      `${MS}B`,
      `${MS}a`,
      `${MS}b`,
    ])
  })

  it('strips characters XML 1.0 does not allow', () => {
    expect(stripInvalidXmlChars('a\u0000b\u0008c\td\ne\rf\u000b￿g😀')).toBe(
      'abc\td\ne\rfg😀'
    )
    expect(stripInvalidXmlChars('x\uD800y')).toBe('xy')
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;'
    )
  })

  it('turns plain text into paragraphs and line breaks', () => {
    expect(textToXhtmlParagraphs('One\r\ntwo\n\n \nThree & four')).toBe(
      '<p>One<br />two</p><p>Three &amp; four</p>'
    )
    expect(textToXhtmlParagraphs('\n\n')).toBe('')
  })
})
