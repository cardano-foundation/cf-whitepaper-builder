// @vitest-environment jsdom
/**
 * End-to-end regression test of the OTHR export: realistic drafts go through
 * the real pipeline (buildTable2Report -> renderTable2Xhtml via
 * generateXHTML) and the document is checked for well-formedness, valid
 * Table 2 concept names, a fact for every reported value and nothing else,
 * and no executable content.
 *
 * Arelle is not available in CI. To validate the same files against ESMA's
 * taxonomy and formula rules, write them to disk:
 *   OTHR_PIPELINE_OUT=/some/dir pnpm exec vitest run lib/export/__fixtures__/othr-pipeline.test.ts
 * and follow scripts/validate-with-arelle.md. The drafts are written as
 * <name>.json too, so they can be loaded into the editor for manual checks.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { getExportIssues } from '@/lib/export/export-issues'
import { XBRL_NAMESPACES } from '@/lib/export/ixbrl'
import { generateXHTML } from '@/lib/export/xhtml-generator'
import { checkWellFormedXhtml } from '@/lib/export/xhtml-wellformed'
import { buildTable2Report } from '@/lib/othr/facts'
import { TABLE2_ASSERTIONS, TABLE2_NODES } from '@/lib/othr/table2-schema'

import {
  OTHR_PIPELINE_FIXTURES,
  createAdmissionOnlyDraft,
  createBlankDraftWithLei,
  isFiledFixture,
  migrateProductionDraft,
} from './othr-drafts'

const REPORTABLE = new Map(
  TABLE2_NODES.filter((node) => !node.abstract).map((node) => [
    node.qname,
    node,
  ])
)

const ESMA_ERROR_RULES = new Set(
  TABLE2_ASSERTIONS.filter((rule) => rule.severity === 'error').map(
    (rule) => rule.id
  )
)

const outDir = process.env.OTHR_PIPELINE_OUT

function parse(xhtml: string): Document {
  return new DOMParser().parseFromString(xhtml, 'application/xhtml+xml')
}

function factElements(doc: Document): Element[] {
  return [
    ...Array.from(doc.getElementsByTagNameNS(XBRL_NAMESPACES.ix, 'nonNumeric')),
    ...Array.from(
      doc.getElementsByTagNameNS(XBRL_NAMESPACES.ix, 'nonFraction')
    ),
  ]
}

function sortedCounts(names: string[]): [string, number][] {
  const counts = new Map<string, number>()
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1)
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
}

describe.each(OTHR_PIPELINE_FIXTURES)('OTHR export: $name', (fixture) => {
  const data = fixture.create()
  const report = buildTable2Report(data)
  const xhtml = generateXHTML(data)
  const doc = parse(xhtml)

  if (outDir) {
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, `${fixture.name}.xhtml`), xhtml)
    writeFileSync(
      join(outDir, `${fixture.name}.json`),
      JSON.stringify(data, null, 2)
    )
    writeFileSync(
      join(outDir, `${fixture.name}.issues.json`),
      JSON.stringify(getExportIssues(data), null, 2)
    )
  }

  it('is well-formed XHTML', () => {
    expect(checkWellFormedXhtml(xhtml)).toEqual({ ok: true, checked: true })
    expect(xhtml.startsWith('<?xml')).toBe(true)
  })

  it('uses only reportable Table 2 concepts', () => {
    const names = factElements(doc).map((el) => el.getAttribute('name') ?? '')
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) expect(REPORTABLE.has(name), name).toBe(true)
  })

  it('tags every reported fact exactly once and nothing else', () => {
    const rendered = factElements(doc).map((el) => el.getAttribute('name')!)
    expect(sortedCounts(rendered)).toEqual(
      sortedCounts(report.facts.map((fact) => fact.qname))
    )
  })

  it('uses the filing entity identifier in every context', () => {
    const identifiers = Array.from(
      doc.getElementsByTagNameNS(XBRL_NAMESPACES.xbrli, 'identifier')
    )
    expect(identifiers.length).toBeGreaterThan(0)
    for (const identifier of identifiers) {
      expect(identifier.textContent).toBe(report.meta.entityIdentifier?.value)
    }
  })

  it('contains no executable content or placeholder values', () => {
    expect(doc.getElementsByTagName('script')).toHaveLength(0)
    expect(doc.getElementsByTagName('iframe')).toHaveLength(0)
    expect(doc.getElementsByTagName('img')).toHaveLength(0)
    for (const element of Array.from(doc.getElementsByTagName('*'))) {
      for (const attribute of Array.from(element.attributes)) {
        expect(attribute.name.toLowerCase().startsWith('on')).toBe(false)
        expect(attribute.value).not.toMatch(/^\s*javascript:/i)
      }
    }
    expect(xhtml).not.toMatch(/UNKNOWN|PLACEHOLDER|Not specified|undefined/)
  })

  it(`reports ${fixture.complete ? 'no' : 'the'} error issues`, () => {
    const errors = getExportIssues(data).filter(
      (issue) => issue.severity === 'error'
    )
    if (fixture.complete) expect(errors).toEqual([])
    else expect(errors.length).toBeGreaterThan(0)
  })

  if (isFiledFixture(fixture)) {
    // Proxy for Arelle in CI: no issue the app reports corresponds to an
    // ESMA ERROR assertion, so ESMA's formula rules pass.
    it('leaves no ESMA error rule unanswered', () => {
      const failing = report.issues
        .filter((issue) => issue.ruleId && ESMA_ERROR_RULES.has(issue.ruleId))
        .map((issue) => issue.ruleId)
      expect(failing).toEqual([])
    })
  }
})

describe('OTHR export: no invented values', () => {
  it('a blank draft reports only the fixed statements and the LEI', () => {
    const report = buildTable2Report(createBlankDraftWithLei())
    const codes = report.facts.map(
      (fact) => REPORTABLE.get(fact.qname)?.code ?? fact.qname
    )
    // 00 table of contents, 03/04/06/07 fixed statements, A.6 the LEI that
    // was entered, F.4 the fixed white paper type. No yes/no answer, date,
    // currency or country is reported before the user gives it.
    expect(codes.sort()).toEqual(['00', '03', '04', '06', '07', 'A.6', 'F.4'])
  })

  it('does not export offer-only answers for an admission-only filing', () => {
    const report = buildTable2Report(createAdmissionOnlyDraft())
    const codes = new Set(
      report.facts.map((fact) => REPORTABLE.get(fact.qname)?.code ?? '')
    )
    for (const code of ['E.3', 'E.9', 'E.21', 'E.22', 'E.28', 'E.31']) {
      expect(codes.has(code), code).toBe(false)
    }
    for (const code of ['E.33', 'E.34', 'E.35']) {
      expect(codes.has(code), code).toBe(true)
    }
  })

  it('tells the user what the migration changed', () => {
    const { warnings } = migrateProductionDraft()
    expect(warnings.length).toBeGreaterThan(0)
  })
})
