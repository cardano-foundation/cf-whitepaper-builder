// @vitest-environment jsdom
/**
 * Every export issue that names an input (ExportIssue.fieldId) must point at
 * a focusable element the OTHR sections render, so the export dialog can
 * move the user to it.
 */
import { act, useEffect } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'

import {
  WhitepaperProvider,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import {
  OTHR_PIPELINE_FIXTURES,
  createAdversarialDraft,
} from '@/lib/export/__fixtures__/othr-drafts'
import { getExportIssues } from '@/lib/export/export-issues'
import type { WhitepaperData } from '@/lib/types/whitepaper'

import {
  GeneralInfoSection,
  PartASection,
  PartBSection,
  PartCSection,
  PartDSection,
  PartESection,
  PartFSection,
  PartGSection,
  PartHSection,
  PartISection,
  PartJSection,
  SummarySection,
} from './index'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

function Load({ data }: { data: WhitepaperData }) {
  const { setData } = useWhitepaper()
  useEffect(() => setData(data), [data, setData])
  return null
}

function Form({ data }: { data: WhitepaperData }) {
  return (
    <WhitepaperProvider>
      <Load data={data} />
      <GeneralInfoSection />
      <SummarySection />
      <PartASection />
      <PartBSection />
      <PartCSection />
      <PartDSection />
      <PartESection />
      <PartFSection />
      <PartGSection />
      <PartHSection />
      <PartISection />
      <PartJSection />
    </WhitepaperProvider>
  )
}

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
})

function render(data: WhitepaperData) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root!.render(<Form data={data} />))
}

const drafts: [string, () => WhitepaperData][] = [
  ...OTHR_PIPELINE_FIXTURES.map(
    (fixture) =>
      [fixture.name, fixture.create] as [string, () => WhitepaperData]
  ),
  [
    'invalid values',
    () => {
      const data = createAdversarialDraft()
      data.partA.legalEntityIdentifier = 'NOT-AN-LEI'
      data.partA.emailAddress = 'not an e-mail'
      data.partA.managementBodyMembers[0].identity = ''
      data.partD.personsInvolved[0].name = ''
      data.partE.subscriptionPeriodEnd = '2026-02-30'
      data.partF.issuerWebsite = 'javascript:alert(1)'
      return data
    },
  ],
]

describe.each(drafts)('export issue links: %s', (_name, create) => {
  it('point at inputs that are on the page', () => {
    const data = create()
    render(data)
    const issues = getExportIssues(data).filter((issue) => issue.fieldId)
    const missing = issues
      .filter((issue) => !document.getElementById(issue.fieldId!))
      .map((issue) => `${issue.code} ${issue.fieldId}`)
    expect(missing).toEqual([])
    for (const issue of issues) {
      const element = document.getElementById(issue.fieldId!)!
      element.focus()
      expect(document.activeElement, issue.fieldId).toBe(element)
    }
  })
})
