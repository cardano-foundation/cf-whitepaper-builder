// @vitest-environment jsdom
/**
 * End-to-end regression test of the ART (Table 3) and EMT (Table 4) export.
 * To validate the same files with Arelle, write them to disk:
 *   REGULATORY_SAMPLES_OUT=/some/dir pnpm exec vitest run lib/export/__fixtures__/regulatory-pipeline.test.ts
 * and follow scripts/validate-with-arelle.md.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { getExportIssues } from '@/lib/export/export-issues'
import { XBRL_NAMESPACES } from '@/lib/export/ixbrl'
import { generateXHTML } from '@/lib/export/xhtml-generator'
import { checkWellFormedXhtml } from '@/lib/export/xhtml-wellformed'
import { getTokenFields, getTokenSchema } from '@/lib/token-config'

import { createRegulatorySample } from './regulatory-drafts'

const outDir = process.env.REGULATORY_SAMPLES_OUT

describe.each([
  ['ART', 'full'],
  ['ART', 'hostile'],
  ['EMT', 'full'],
  ['EMT', 'hostile'],
] as const)('%s export (%s sample)', (tokenType, mode) => {
  const data = createRegulatorySample(tokenType, mode)
  const xhtml = generateXHTML(data)
  const doc = new DOMParser().parseFromString(xhtml, 'application/xhtml+xml')

  if (outDir) {
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, `${tokenType}-${mode}.xhtml`), xhtml)
  }

  it('has no export errors, and only the warnings Arelle reports', () => {
    // Arelle on these files: 0 errors; the ART samples draw one ESMA
    // warning, A7ConditionalRuleA9, because they fill A.7 and A.9.
    const issues = getExportIssues(data)
    expect(issues.filter((issue) => issue.severity === 'error')).toEqual([])
    expect(issues.map((issue) => issue.ruleId)).toEqual(
      tokenType === 'ART' ? ['A7ConditionalRuleA9'] : []
    )
  })

  it('prints the I.02 statement before the table of contents', () => {
    const statement = doc.getElementById(`fact-${tokenType.toLowerCase()}-9`)
    const toc = doc.querySelector('.toc')
    expect(statement && toc).toBeTruthy()
    expect(
      statement!.compareDocumentPosition(toc!) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('is well-formed XHTML with no executable content', () => {
    expect(checkWellFormedXhtml(xhtml)).toEqual({ ok: true, checked: true })
    expect(doc.getElementsByTagName('script')).toHaveLength(0)
    expect(xhtml).not.toMatch(/UNKNOWN|PLACEHOLDER|undefined/)
  })

  it('uses only concepts of its taxonomy table', () => {
    const block = getTokenSchema(tokenType)
      ?.sections.map((section) => section.blockTag?.qname)
      .filter((qname): qname is string => Boolean(qname))
    const known = new Set([
      ...getTokenFields(tokenType).map((field) => field.qname),
      ...(block ?? []),
    ])
    const facts = [
      ...Array.from(
        doc.getElementsByTagNameNS(XBRL_NAMESPACES.ix, 'nonNumeric')
      ),
      ...Array.from(
        doc.getElementsByTagNameNS(XBRL_NAMESPACES.ix, 'nonFraction')
      ),
    ]
    expect(facts.length).toBeGreaterThan(100)
    for (const fact of facts) {
      const name = fact.getAttribute('name') ?? ''
      expect(known.has(name), name).toBe(true)
    }
  })

  it('identifies the issuer by its LEI', () => {
    const identifiers = Array.from(
      doc.getElementsByTagNameNS(XBRL_NAMESPACES.xbrli, 'identifier')
    )
    expect(identifiers.length).toBeGreaterThan(0)
    for (const identifier of identifiers) {
      expect(identifier.getAttribute('scheme')).toBe(
        'http://standards.iso.org/iso/17442'
      )
    }
  })
})
