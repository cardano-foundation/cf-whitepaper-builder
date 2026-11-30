// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { WhitepaperData } from '@/lib/types/whitepaper'

import {
  FIXTURE_GENERATED_AT,
  completeTable2Report,
} from './__fixtures__/table2-report'
import { isExportError } from './errors'

const mocks = vi.hoisted(() => ({
  buildTable2Report: vi.fn(),
  generateRegulatoryTokenXHTML: vi.fn(),
  renderOverride: { value: null as string | null },
}))

vi.mock('@/lib/othr/facts', () => ({
  buildTable2Report: mocks.buildTable2Report,
}))
vi.mock('@/lib/export/regulatory-token-xhtml-generator', () => ({
  generateRegulatoryTokenXHTML: mocks.generateRegulatoryTokenXHTML,
}))
vi.mock('@/lib/export/othr-renderer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./othr-renderer')>()
  return {
    ...actual,
    renderTable2Xhtml: (...args: Parameters<typeof actual.renderTable2Xhtml>) =>
      mocks.renderOverride.value ??
      actual.renderTable2Xhtml(args[0], {
        ...args[1],
        generatedAt: FIXTURE_GENERATED_AT,
      }),
  }
})

const { generateXHTML } = await import('./xhtml-generator')

function draft(tokenType: string): WhitepaperData {
  return { tokenType } as unknown as WhitepaperData
}

describe('generateXHTML', () => {
  beforeEach(() => {
    mocks.buildTable2Report.mockReset().mockReturnValue(completeTable2Report())
    mocks.generateRegulatoryTokenXHTML.mockReset()
    mocks.renderOverride.value = null
  })

  it('renders OTHR drafts from the Table 2 report', () => {
    const xhtml = generateXHTML(draft('OTHR'))
    expect(mocks.buildTable2Report).toHaveBeenCalledTimes(1)
    expect(xhtml).toContain('mica_entry_table_2.xsd')
    expect(xhtml).toContain('name="mica:NameOfOtherTokenOfferor"')
  })

  it('passes the logo through to the renderer', () => {
    const png =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    expect(generateXHTML(draft('OTHR'), png)).toContain(png)
  })

  it('keeps ART and EMT on the regulatory exporter', () => {
    mocks.generateRegulatoryTokenXHTML.mockReturnValue(
      '<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"/>'
    )
    generateXHTML(draft('ART'), 'logo')
    generateXHTML(draft('EMT'))
    expect(mocks.generateRegulatoryTokenXHTML).toHaveBeenCalledTimes(2)
    expect(mocks.buildTable2Report).not.toHaveBeenCalled()
  })

  it('never hands out a malformed document', () => {
    mocks.renderOverride.value =
      '<html xmlns="http://www.w3.org/1999/xhtml"><p>a &b</p></html>'
    try {
      generateXHTML(draft('OTHR'))
      expect.unreachable()
    } catch (error) {
      expect(isExportError(error)).toBe(true)
      expect((error as Error).message).toMatch(/not be valid XHTML/)
    }
  })
})
