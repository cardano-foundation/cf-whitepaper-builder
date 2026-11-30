// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'

import type { Table2Report } from '@/lib/othr/facts'
import { TABLE2_NODES, TABLE2_SCHEMA_REF } from '@/lib/othr/table2-schema'
import type { Table2Fact } from '@/lib/othr/types'

import {
  FIXTURE_GENERATED_AT,
  OFFEROR_LEI,
  adversarialTable2Report,
  completeTable2Report,
  minimalTable2Report,
} from './__fixtures__/table2-report'
import { isExportError } from './errors'
import { LEI_SCHEME } from './ixbrl'
import { NATIONAL_IDENTIFIER_SCHEMES, renderTable2Xhtml } from './othr-renderer'
import { checkWellFormedXhtml } from './xhtml-wellformed'

const NS = {
  xhtml: 'http://www.w3.org/1999/xhtml',
  ix: 'http://www.xbrl.org/2013/inlineXBRL',
  xbrli: 'http://www.xbrl.org/2003/instance',
  xbrldi: 'http://xbrl.org/2006/xbrldi',
}

const NODES = new Map(TABLE2_NODES.map((node) => [node.qname, node]))
const OPTIONS = {
  generatedAt: FIXTURE_GENERATED_AT,
  appVersion: '1.2.3',
  buildId: 'abc123',
}

function render(report: Table2Report, options = {}): string {
  return renderTable2Xhtml(report, { ...OPTIONS, ...options })
}

function parse(xml: string): Document {
  const doc = new DOMParser().parseFromString(xml, 'application/xhtml+xml')
  expect(doc.getElementsByTagNameNS('*', 'parsererror')).toHaveLength(0)
  return doc
}

function facts(doc: Document): Element[] {
  return [
    ...Array.from(doc.getElementsByTagNameNS(NS.ix, 'nonNumeric')),
    ...Array.from(doc.getElementsByTagNameNS(NS.ix, 'nonFraction')),
  ]
}

function contextsById(doc: Document): Map<string, Element> {
  return new Map(
    Array.from(doc.getElementsByTagNameNS(NS.xbrli, 'context')).map((el) => [
      el.getAttribute('id') ?? '',
      el,
    ])
  )
}

function withFacts(report: Table2Report, extra: Table2Fact[]): Table2Report {
  const qnames = new Set(extra.map((fact) => `${fact.qname}#${fact.row ?? ''}`))
  return {
    ...report,
    facts: [
      ...report.facts.filter(
        (fact) => !qnames.has(`${fact.qname}#${fact.row ?? ''}`)
      ),
      ...extra,
    ],
  }
}

const complete = render(completeTable2Report())
const completeDoc = parse(complete)

describe('renderTable2Xhtml: document structure', () => {
  it('produces well-formed XHTML for every fixture', () => {
    for (const report of [
      completeTable2Report(),
      minimalTable2Report(),
      adversarialTable2Report(),
    ]) {
      expect(checkWellFormedXhtml(render(report))).toEqual({
        ok: true,
        checked: true,
      })
    }
  })

  it('declares the XML prolog, namespaces, language and schemaRef', () => {
    expect(complete.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(
      true
    )
    const root = completeDoc.documentElement
    expect(root.namespaceURI).toBe(NS.xhtml)
    expect(root.getAttribute('xml:lang')).toBe('en')
    expect(root.getAttribute('xmlns:mica')).toBe(
      'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/'
    )
    const schemaRef = completeDoc.getElementsByTagNameNS(
      'http://www.xbrl.org/2003/linkbase',
      'schemaRef'
    )
    expect(schemaRef).toHaveLength(1)
    expect(schemaRef[0].getAttribute('xlink:href')).toBe(TABLE2_SCHEMA_REF)
    const references = completeDoc.getElementsByTagNameNS(
      NS.ix,
      'references'
    )[0]
    expect(references.getAttribute('xml:lang')).toBe('en')
  })

  it('uses the report language and falls back to en for a malformed tag', () => {
    const minimal = parse(render(minimalTable2Report()))
    expect(minimal.documentElement.getAttribute('xml:lang')).toBe('de')
    const bad = { ...minimalTable2Report() }
    bad.meta = { ...bad.meta, language: 'English" onload="x' }
    expect(parse(render(bad)).documentElement.getAttribute('xml:lang')).toBe(
      'en'
    )
  })

  it('contains no script, base element, xml:base, event handlers or mailto links', () => {
    for (const xml of [complete, render(adversarialTable2Report())]) {
      expect(xml).not.toMatch(/<script/i)
      expect(xml).not.toMatch(/<base[\s>]/i)
      expect(xml).not.toContain('xml:base')
      expect(xml).not.toMatch(/\son[a-z]+\s*=\s*"/i)
      expect(xml).not.toMatch(/href="mailto:/i)
      expect(xml).not.toMatch(/href="javascript:/i)
    }
  })

  it('uses only XHTML 1.1 structure (no HTML5 sectioning elements)', () => {
    for (const name of [
      'main',
      'section',
      'nav',
      'header',
      'footer',
      'article',
    ]) {
      expect(completeDoc.getElementsByTagNameNS(NS.xhtml, name)).toHaveLength(0)
    }
  })

  it('stamps generator, version, build and generation time (finding 170)', () => {
    expect(complete).toContain(
      '<!-- MiCA White Paper Generator | version 1.2.3 | build abc123 | generated 2026-11-26T10:00:00.000Z |'
    )
    const meta = Array.from(
      completeDoc.getElementsByTagNameNS(NS.xhtml, 'meta')
    ).find((el) => el.getAttribute('name') === 'generator')
    expect(meta?.getAttribute('content')).toBe(
      'MiCA White Paper Generator 1.2.3 (build abc123)'
    )
  })

  it('cannot break out of the XML comment with a crafted version', () => {
    const xml = render(minimalTable2Report(), {
      appVersion: '1 --> <script>',
      buildId: '',
    })
    expect(xml).toContain('version 1-script')
    expect(xml).toContain('build dev')
    parse(xml)
  })

  it('places the Article 6(3) statement before the table of contents and Part A (finding 159)', () => {
    const statement = complete.indexOf(
      'name="mica:StatementEnsuringComplianceWithUnderlyingRegulation"'
    )
    const toc = complete.indexOf('class="toc"')
    const partA = complete.indexOf('id="sec_part_a"')
    expect(statement).toBeGreaterThan(0)
    expect(statement).toBeLessThan(toc)
    expect(toc).toBeLessThan(partA)
  })

  it('lists every rendered section in the table of contents', () => {
    const toc = completeDoc.getElementById('toc')
    const links = Array.from(
      toc?.getElementsByTagNameNS(NS.xhtml, 'a') ?? []
    ).map((a) => a.getAttribute('href'))
    expect(links).toContain('#sec_part_a')
    expect(links).toContain('#sec_summary')
    expect(links).toContain('#sec_part_j')
    // Part C is not reported in the complete fixture (Part A XOR Part C).
    expect(links).not.toContain('#sec_part_c')
    for (const href of links)
      expect(completeDoc.getElementById(href?.slice(1) ?? '')).not.toBeNull()
  })

  it('has print styles: A4 pages, a page per part, no dark backgrounds (finding 127)', () => {
    expect(complete).toContain('@page { size: A4;')
    expect(complete).toMatch(
      /@media print \{[\s\S]*\.section\.part \{ break-before: page;/
    )
    expect(complete).not.toMatch(/background:\s*#0[0-9a-f]{5}/i)
  })
})

describe('renderTable2Xhtml: facts', () => {
  const all = facts(completeDoc)

  it('tags every fact of the report exactly once (findings 2 and 41)', () => {
    const report = completeTable2Report()
    expect(all).toHaveLength(report.facts.length)
    const rendered = all.map((el) => el.getAttribute('name')).sort()
    const expected = report.facts.map((fact) => fact.qname).sort()
    expect(rendered).toEqual(expected)
  })

  it('only emits concepts that exist in Table 2 and are reportable (finding 1)', () => {
    for (const el of all) {
      const node = NODES.get(el.getAttribute('name') ?? '')
      expect(node, el.getAttribute('name') ?? '').toBeDefined()
      expect(node?.abstract).toBe(false)
    }
    const typedMembers = Array.from(
      completeDoc.getElementsByTagNameNS(NS.xbrldi, 'typedMember')
    )
    expect(typedMembers.length).toBeGreaterThan(0)
    for (const member of typedMembers) {
      const axis = member.getAttribute('dimension')
      const lineItem = TABLE2_NODES.find(
        (node) => node.typedAxis?.axis === axis
      )
      expect(lineItem).toBeDefined()
      expect(member.firstElementChild?.tagName).toBe(
        lineItem?.typedAxis?.domainElement
      )
      expect(member.firstElementChild?.textContent).toMatch(/^[1-9][0-9]*$/)
    }
  })

  it('gives every fact a unique id, and all ids in the document are unique (Guidance 2.2.7)', () => {
    for (const el of all)
      expect(el.getAttribute('id')).toMatch(/^[A-Za-z_][A-Za-z0-9_.-]*$/)
    const ids = Array.from(completeDoc.querySelectorAll('[id]')).map((el) =>
      el.getAttribute('id')
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('sets escape="true" exactly for text blocks (Guidance 2.2.6)', () => {
    for (const el of completeDoc.getElementsByTagNameNS(NS.ix, 'nonNumeric')) {
      const node = NODES.get(el.getAttribute('name') ?? '')
      expect(el.getAttribute('escape'), node?.qname).toBe(
        node?.dataType === 'textBlock' ? 'true' : 'false'
      )
    }
  })

  it('keeps Markdown structure inside text blocks', () => {
    const markdownFact = completeTable2Report().facts.find(
      (fact) => fact.value.kind === 'markdown'
    )
    const block = Array.from(
      completeDoc.getElementsByTagNameNS(NS.ix, 'nonNumeric')
    ).find((el) => el.getAttribute('name') === markdownFact?.qname)
    expect(
      block?.getElementsByTagNameNS(NS.xhtml, 'li').length
    ).toBeGreaterThan(0)
    expect(block?.getElementsByTagNameNS(NS.xhtml, 'table')).toHaveLength(1)
  })

  it('uses instant contexts for instant concepts and duration contexts otherwise (finding 3)', () => {
    const contexts = contextsById(completeDoc)
    for (const el of all) {
      const node = NODES.get(el.getAttribute('name') ?? '')
      const context = contexts.get(el.getAttribute('contextRef') ?? '')
      expect(context, el.getAttribute('name') ?? '').toBeDefined()
      const instant =
        context?.getElementsByTagNameNS(NS.xbrli, 'instant').length === 1
      expect(instant, node?.qname).toBe(node?.periodType === 'instant')
      const scenario = context?.getElementsByTagNameNS(NS.xbrli, 'scenario')[0]
      if (node?.typedAxis) {
        expect(scenario?.firstElementChild?.getAttribute('dimension')).toBe(
          node.typedAxis.axis
        )
      } else {
        expect(scenario).toBeUndefined()
      }
    }
    const notification = all.find(
      (el) =>
        el.getAttribute('name') ===
        'mica:DateOfNotificationForOtherTokenWhitePaper'
    )
    expect(
      contexts.get(notification?.getAttribute('contextRef') ?? '')?.textContent
    ).toContain('2026-11-02')
  })

  it('uses one entity identifier and scheme in every context, never a segment (Guidance 2.1.3/2.1.4)', () => {
    const identifiers = Array.from(
      completeDoc.getElementsByTagNameNS(NS.xbrli, 'identifier')
    )
    expect(identifiers.length).toBeGreaterThan(2)
    for (const el of identifiers) {
      expect(el.getAttribute('scheme')).toBe(LEI_SCHEME)
      expect(el.textContent).toBe(OFFEROR_LEI)
    }
    expect(
      completeDoc.getElementsByTagNameNS(NS.xbrli, 'segment')
    ).toHaveLength(0)
  })

  it('emits only used, deterministic contexts and units', () => {
    const refs = new Set(all.map((el) => el.getAttribute('contextRef')))
    expect(new Set(contextsById(completeDoc).keys())).toEqual(refs)
    const unitRefs = new Set(
      Array.from(completeDoc.getElementsByTagNameNS(NS.ix, 'nonFraction')).map(
        (el) => el.getAttribute('unitRef')
      )
    )
    const units = Array.from(
      completeDoc.getElementsByTagNameNS(NS.xbrli, 'unit')
    ).map((el) => el.getAttribute('id'))
    expect(new Set(units)).toEqual(unitRefs)
    expect(render(completeTable2Report())).toBe(complete)
  })

  it('formats numbers with the right unit, scale, decimals and transform (Guidance 1.4.1, 2.2.2)', () => {
    const measureOf = new Map(
      Array.from(completeDoc.getElementsByTagNameNS(NS.xbrli, 'unit')).map(
        (el) => [el.getAttribute('id'), el.textContent]
      )
    )
    const expectedMeasure: Record<string, RegExp> = {
      monetary: /^iso4217:[A-Z]{3}$/,
      energy: /^utr:kWh$/,
      ghgEmissions: /^utr:tCO2e$/,
      mass: /^utr:t$/,
      volume: /^utr:m3$/,
      integer: /^xbrli:pure$/,
      decimal: /^xbrli:pure$/,
      percent: /^xbrli:pure$/,
    }
    for (const el of completeDoc.getElementsByTagNameNS(NS.ix, 'nonFraction')) {
      const node = NODES.get(el.getAttribute('name') ?? '')
      const dataType = node?.dataType ?? ''
      expect(measureOf.get(el.getAttribute('unitRef'))).toMatch(
        expectedMeasure[dataType]
      )
      expect(el.getAttribute('format')).toBe('ixt4:num-dot-decimal')
      expect(el.getAttribute('decimals')).toMatch(/^-?\d+$/)
      expect(el.hasAttribute('precision')).toBe(false)
      expect(el.textContent).toMatch(/^\d{1,3}(,\d{3})*(\.\d+)?$/)
      const name = el.getAttribute('name')
      const expectedScale =
        name === 'mica:GHGIntensity'
          ? '-3'
          : name === 'mica:WasteIntensityAllTypes'
            ? '-6'
            : dataType === 'percent'
              ? '-2'
              : null
      expect(el.getAttribute('scale')).toBe(expectedScale)
    }
    const renewable = Array.from(
      completeDoc.getElementsByTagNameNS(NS.ix, 'nonFraction')
    ).find(
      (el) =>
        el.getAttribute('name') === 'mica:RenewableEnergyConsumptionPercentage'
    )
    expect(renewable?.textContent).toBe('42.5')
    expect(renewable?.getAttribute('decimals')).toBe('3')
  })

  it('reports negative and huge numbers without exponent notation', () => {
    const report = withFacts(minimalTable2Report(), [
      { qname: 'mica:EnergyConsumption', value: { kind: 'number', value: -5 } },
      {
        qname: 'mica:TotalNumberOfOfferedOrTradedOtherTokens',
        value: { kind: 'number', value: 1e21 },
      },
    ])
    const doc = parse(render(report))
    const byName = new Map(
      Array.from(doc.getElementsByTagNameNS(NS.ix, 'nonFraction')).map((el) => [
        el.getAttribute('name'),
        el,
      ])
    )
    const energy = byName.get('mica:EnergyConsumption')
    expect(energy?.getAttribute('sign')).toBe('-')
    expect(energy?.textContent).toBe('5')
    expect(energy?.parentElement?.textContent).toBe('-5 kWh')
    expect(
      byName.get('mica:TotalNumberOfOfferedOrTradedOtherTokens')?.textContent
    ).toBe('1,000,000,000,000,000,000,000')
  })

  it('scales S.14 (kgCO2e) and S.27 (g) into tCO2e and t (DR 2025/422)', () => {
    const report = withFacts(minimalTable2Report(), [
      { qname: 'mica:GHGIntensity', value: { kind: 'number', value: 12.5 } },
      {
        qname: 'mica:WasteIntensityAllTypes',
        value: { kind: 'number', value: 3.5 },
      },
      { qname: 'mica:EnergyConsumption', value: { kind: 'number', value: 7 } },
    ])
    const doc = parse(render(report))
    const units = new Map(
      Array.from(doc.getElementsByTagNameNS(NS.xbrli, 'unit')).map((el) => [
        el.getAttribute('id'),
        el.textContent,
      ])
    )
    const byName = new Map(
      Array.from(doc.getElementsByTagNameNS(NS.ix, 'nonFraction')).map((el) => [
        el.getAttribute('name'),
        el,
      ])
    )
    const ghg = byName.get('mica:GHGIntensity')
    expect(units.get(ghg?.getAttribute('unitRef') ?? null)).toBe('utr:tCO2e')
    expect(ghg?.getAttribute('scale')).toBe('-3')
    // 12.5 kg = 0.0125 t: accurate to 0.0001 t.
    expect(ghg?.getAttribute('decimals')).toBe('4')
    expect(ghg?.textContent).toBe('12.5')
    expect(ghg?.parentElement?.textContent).toBe('12.5 kgCO2e per transaction')

    const waste = byName.get('mica:WasteIntensityAllTypes')
    expect(units.get(waste?.getAttribute('unitRef') ?? null)).toBe('utr:t')
    expect(waste?.getAttribute('scale')).toBe('-6')
    expect(waste?.getAttribute('decimals')).toBe('7')
    expect(waste?.parentElement?.textContent).toBe('3.5 g per transaction')

    const energy = byName.get('mica:EnergyConsumption')
    expect(energy?.hasAttribute('scale')).toBe(false)
  })

  it.each<[string, boolean, string]>([
    ['mica:NontradingRequestIndicatorRelatedToOtherTokens', true, 'Sought'],
    [
      'mica:NontradingRequestIndicatorRelatedToOtherTokens',
      false,
      'Not sought',
    ],
    [
      'mica:NewlyEstablishedOfferorsIndicator',
      true,
      'Yes – established for the past three years',
    ],
    [
      'mica:UseOfDistributedLedgerTechnologyIndicatorForOtherToken',
      false,
      'No, DLT not operated by the issuer or a third-party acting on the issuer’s behalf',
    ],
    [
      'mica:StatementAboutExchangeabilityForOtherToken',
      false,
      'Not applicable',
    ],
    ['mica:OtherTokenVoluntaryDataFlagIndicator', true, 'Voluntary'],
    ['mica:LEIEligibilityIndicatorForOtherToken', false, 'Not eligible'],
    ['mica:AuditIndicatorForOtherToken', true, 'Yes'],
  ])('shows the ITS value text of %s = %s', (qname, value, expected) => {
    const report = withFacts(minimalTable2Report(), [
      { qname, value: { kind: 'boolean', value } },
    ])
    const doc = parse(render(report))
    const el = Array.from(doc.getElementsByTagNameNS(NS.ix, 'nonNumeric')).find(
      (candidate) => candidate.getAttribute('name') === qname
    )
    expect(el?.textContent).toBe(expected)
    expect(el?.getAttribute('format')).toBe(
      value ? 'ixt4:fixed-true' : 'ixt4:fixed-false'
    )
  })

  it('shows ITS field names instead of ESMA label typos and legacy wording', () => {
    const labels = Array.from(completeDoc.getElementsByTagName('*'))
      .filter((el) =>
        /\b(field-label|group-title)\b/.test(el.getAttribute('class') ?? '')
      )
      .concat(Array.from(completeDoc.getElementsByTagName('h2')))
      .map((el) => el.textContent ?? '')
    expect(
      labels.filter((label) => /offerror|other tokens?\b/i.test(label))
    ).toEqual([])
    expect(complete).toContain(
      'Issuer different from offeror or person seeking admission to trading'
    )
    expect(complete).toContain('Crypto-asset service provider (CASP) name')
    expect(complete).toContain('Issuer retained crypto-assets')
  })

  it('renders booleans as Yes/No with fixed transforms and statements with fixed-true', () => {
    const byName = new Map(all.map((el) => [el.getAttribute('name'), el]))
    const newly = byName.get('mica:NewlyEstablishedOfferorsIndicator')
    expect(newly?.getAttribute('format')).toBe('ixt4:fixed-false')
    // ITS value text, not a bare 'No' under ESMA's label 'Newly established'.
    expect(newly?.textContent).toBe(
      'No – not established for the past three years'
    )
    const issuer = byName.get(
      'mica:IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading'
    )
    expect(issuer?.getAttribute('format')).toBe('ixt4:fixed-true')
    expect(issuer?.textContent).toBe('Yes')
    const statement = byName.get('mica:StatementAboutPotentialRisks')
    expect(statement?.getAttribute('format')).toBe('ixt4:fixed-true')
    expect(statement?.textContent).toContain('may lose its value')
    const toc = byName.get('mica:TableOfContentForOtherTokenWhitePaper')
    expect(toc?.getAttribute('format')).toBe('ixt4:fixed-true')
    expect(toc?.textContent).toBe('Table of contents')
    expect(complete).not.toMatch(/>(true|false)</)
  })

  it('puts enumerations in ix:hidden and links one visible label with -ix-hidden (Guidance 2.3.1)', () => {
    const hidden = completeDoc.getElementsByTagNameNS(NS.ix, 'hidden')[0]
    const hiddenFacts = Array.from(
      hidden.getElementsByTagNameNS(NS.ix, 'nonNumeric')
    )
    const enumNodes = TABLE2_NODES.filter(
      (node) =>
        node.dataType === 'enumeration' || node.dataType === 'enumerationSet'
    )
    const enumNames = new Set(enumNodes.map((node) => node.qname))
    // Every hidden fact is an enumeration, and no enumeration is tagged outside ix:hidden.
    for (const el of hiddenFacts)
      expect(enumNames.has(el.getAttribute('name') ?? '')).toBe(true)
    for (const el of all) {
      if (enumNames.has(el.getAttribute('name') ?? ''))
        expect(el.parentElement).toBe(hidden)
    }
    for (const el of hiddenFacts) {
      const id = el.getAttribute('id')
      const visible = Array.from(
        completeDoc.querySelectorAll('[style]')
      ).filter(
        (candidate) => candidate.getAttribute('style') === `-ix-hidden:${id}`
      )
      expect(visible, id ?? '').toHaveLength(1)
      expect(
        visible[0].getElementsByTagNameNS(NS.ix, 'nonNumeric')
      ).toHaveLength(0)
      expect(visible[0].textContent).not.toMatch(/^https?:/)
    }
  })

  it('orders and de-duplicates enumeration sets', () => {
    const host = Array.from(
      completeDoc.getElementsByTagNameNS(NS.ix, 'nonNumeric')
    ).find(
      (el) => el.getAttribute('name') === 'mica:OtherTokenHostMemberStates'
    )
    const base = 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#'
    expect(host?.textContent).toBe(
      `${base}AustriaMemberState ${base}FranceMemberState ${base}SpainMemberState`
    )
    const visible = completeDoc.querySelector(
      `[style="-ix-hidden:${host?.getAttribute('id')}"]`
    )
    expect(visible?.textContent).toBe('Austria, France, Spain')
  })

  it('renders repeatable tables as one card per row', () => {
    const cards = Array.from(
      completeDoc.querySelectorAll('.repeatable .row-card')
    )
    expect(cards.map((card) => card.firstElementChild?.textContent)).toEqual([
      'Member 1',
      'Member 2',
      'Member 1',
      'Member 2',
      'Person 1',
      'Person 2',
    ])
  })
})

describe('renderTable2Xhtml: omissions and escaping', () => {
  it('omits absent and empty facts instead of inventing values (findings 6, 47)', () => {
    const doc = parse(render(minimalTable2Report()))
    const names = facts(doc).map((el) => el.getAttribute('name'))
    expect(names).not.toContain('mica:OfferorsLegalForm')
    expect(names).not.toContain('mica:OtherTokenDigitalTokenIdentifierCode')
    expect(names).not.toContain('mica:OtherTokenTypeOfSubmission')
    expect(names).toHaveLength(minimalTable2Report().facts.length - 1)
  })

  it('escapes every interpolated value (finding 62)', () => {
    const xml = render(adversarialTable2Report())
    const doc = parse(xml)
    expect(doc.getElementsByTagNameNS(NS.xhtml, 'script')).toHaveLength(0)
    expect(doc.getElementsByTagNameNS(NS.xhtml, 'img')).toHaveLength(0)
    expect(doc.getElementsByTagNameNS(NS.xhtml, 'iframe')).toHaveLength(0)
    expect(
      doc.getElementsByTagNameNS(NS.xhtml, 'title')[0].textContent
    ).toContain('<script>')
    expect(xml).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/)
    for (const el of Array.from(doc.getElementsByTagName('*'))) {
      for (const attr of Array.from(el.attributes))
        expect(attr.name.startsWith('on')).toBe(false)
    }
  })

  it('embeds only safe logos', () => {
    const png =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    expect(render(minimalTable2Report(), { logoData: png })).toContain(
      'class="cover-logo"'
    )
    for (const logo of [
      'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      `${png}" onerror="x`,
      'https://x/a.png',
    ]) {
      expect(render(minimalTable2Report(), { logoData: logo })).not.toContain(
        'cover-logo"'
      )
    }
  })
})

describe('renderTable2Xhtml: identifiers and errors', () => {
  it('throws an ExportError naming A.6/A.7 when there is no identifier', () => {
    const report = minimalTable2Report()
    report.meta = { ...report.meta, entityIdentifier: null }
    try {
      render(report)
      expect.unreachable()
    } catch (error) {
      expect(isExportError(error)).toBe(true)
      expect((error as Error).message).toMatch(/A\.6.*A\.7/)
    }
  })

  it('rejects an invalid LEI instead of exporting it', () => {
    const report = completeTable2Report()
    report.meta = {
      ...report.meta,
      entityIdentifier: { scheme: 'lei', value: 'UNKNOWN' },
    }
    expect(() => render(report)).toThrow(/not a valid ISO 17442 LEI/)
  })

  it('uses the national-identifier scheme of the party that draws up the paper', () => {
    const offeror = parse(render(minimalTable2Report()))
    const identifier = offeror.getElementsByTagNameNS(NS.xbrli, 'identifier')[0]
    expect(identifier.getAttribute('scheme')).toBe(
      NATIONAL_IDENTIFIER_SCHEMES.offeror
    )
    expect(identifier.textContent).toBe('HRB 000000 B')

    // The party named by the filing role decides the scheme, even when
    // C.1 (operator name) is still missing.
    const operator = minimalTable2Report()
    operator.meta = {
      ...operator.meta,
      entityIdentifier: {
        scheme: 'national',
        value: 'HRB 999',
        party: 'operator',
      },
    }
    operator.facts = [
      {
        qname: 'mica:OtherTokenType',
        value: { kind: 'text', text: 'Utility token' },
      },
    ]
    const doc = parse(render(operator))
    expect(
      doc
        .getElementsByTagNameNS(NS.xbrli, 'identifier')[0]
        .getAttribute('scheme')
    ).toBe(NATIONAL_IDENTIFIER_SCHEMES.operator)

    // An operator-name fact alone does not change the scheme.
    const offerorWithName = minimalTable2Report()
    offerorWithName.facts = [
      {
        qname: 'mica:NameOfOtherTokenOperator',
        value: { kind: 'text', text: 'Fictive Exchange' },
      },
    ]
    expect(
      parse(render(offerorWithName))
        .getElementsByTagNameNS(NS.xbrli, 'identifier')[0]
        .getAttribute('scheme')
    ).toBe(NATIONAL_IDENTIFIER_SCHEMES.offeror)
  })

  it('builds national-identifier schemes from the concept that holds the identifier', () => {
    expect(NATIONAL_IDENTIFIER_SCHEMES.offeror).toBe(
      'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
    )
    expect(NATIONAL_IDENTIFIER_SCHEMES.operator).toBe(
      'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OperatorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
    )
  })

  it('falls back to the generation date for periods when there is no notification date', () => {
    const doc = parse(render(minimalTable2Report()))
    expect(
      doc.getElementsByTagNameNS(NS.xbrli, 'startDate')[0].textContent
    ).toBe('2026-01-01')
  })

  it.each<[string, Table2Fact, RegExp]>([
    [
      'invalid date',
      {
        qname: 'mica:OfferorsRegistrationDate',
        value: { kind: 'date', iso: '2026-02-30' },
      },
      /A\.5 Registration date/,
    ],
    [
      'non-integer',
      {
        qname: 'mica:OfferorsResponseTimeDays',
        value: { kind: 'number', value: 1.5 },
      },
      /whole number/,
    ],
    [
      'NaN',
      {
        qname: 'mica:IssuePrice',
        value: { kind: 'number', value: Number.NaN },
      },
      /not a valid number/,
    ],
    [
      'missing currency',
      {
        qname: 'mica:FundraisingTargetExpressedInCurrency',
        value: { kind: 'number', value: 1 },
      },
      /currency/,
    ],
    [
      'bad enum',
      {
        qname: 'mica:OtherTokenTypeOfSubmission',
        value: { kind: 'enum', uri: '<x>', label: 'x' },
      },
      /allowed values/,
    ],
    [
      'bad country',
      {
        qname: 'mica:OfferorsRegisteredCountry',
        value: { kind: 'enum', uri: 'Germany', label: 'Germany' },
      },
      /allowed values/,
    ],
    [
      'bad LEI fact',
      {
        qname: 'mica:OfferorsLegalEntityIdentifier',
        value: { kind: 'text', text: 'TOKEN' },
      },
      /legal entity identifier/,
    ],
  ])('raises an ExportError for %s', (_, fact, message) => {
    const report = withFacts(minimalTable2Report(), [fact])
    try {
      render(report)
      expect.unreachable()
    } catch (error) {
      expect(isExportError(error)).toBe(true)
      expect((error as Error).message).toMatch(message)
    }
  })

  it.each<[string, Table2Fact]>([
    [
      'unknown concept',
      {
        qname: 'mica:OtherTokenProjectName',
        value: { kind: 'text', text: 'x' },
      },
    ],
    [
      'abstract concept',
      {
        qname: 'mica:OtherTokenOfferSummaryAbstract',
        value: { kind: 'text', text: 'x' },
      },
    ],
    [
      'wrong value kind',
      { qname: 'mica:IssuePrice', value: { kind: 'text', text: '1' } },
    ],
    [
      'line item without row',
      {
        qname: 'mica:FunctionOfOfferorsManagementBodyMemberForOtherToken',
        value: { kind: 'text', text: 'x' },
      },
    ],
    [
      'row on a plain concept',
      {
        qname: 'mica:NameOfOtherToken',
        row: 1,
        value: { kind: 'text', text: 'x' },
      },
    ],
  ])('rejects a programming error: %s', (_, fact) => {
    const report = withFacts(minimalTable2Report(), [fact])
    expect(() => render(report)).toThrow()
    try {
      render(report)
    } catch (error) {
      expect(isExportError(error)).toBe(false)
    }
  })

  it('rejects duplicate facts', () => {
    const report = minimalTable2Report()
    report.facts = [...report.facts, report.facts[0]]
    expect(() => render(report)).toThrow(/Duplicate fact/)
  })
})
