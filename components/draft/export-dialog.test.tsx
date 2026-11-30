// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createInitialWhitepaperData } from '@/lib/context/whitepaper-context'

import { ExportDialog, type SaveDraftOutcome } from './export-dialog'
import { cancelPrintTarget, printDocument } from './print-document'

const generated = vi.hoisted(() => ({ xhtml: null as string | null }))

vi.mock('@/lib/export/xhtml-generator', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/lib/export/xhtml-generator')>()
  return {
    ...actual,
    generateXHTML: (...args: Parameters<typeof actual.generateXHTML>) =>
      generated.xhtml ?? actual.generateXHTML(...args),
  }
})

vi.mock('./print-document', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./print-document')>()
  return {
    ...actual,
    preparePrintTarget: vi.fn(() => null),
    cancelPrintTarget: vi.fn(),
    printDocument: vi.fn(() => Promise.resolve('printed')),
  }
})

// Tell React this is a test environment that uses act().
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function renderDialog(onSaveDraft: () => Promise<SaveDraftOutcome>) {
  act(() => {
    root.render(
      <ExportDialog
        open
        onOpenChange={() => {}}
        data={createInitialWhitepaperData('OTHR')}
        fileLabel={{ abbreviation: 'ACME', name: 'Acme' }}
        totalStats={{ filled: 0, total: 10 }}
        getIncompleteFields={() => []}
        onSaveDraft={onSaveDraft}
        onNavigateToSection={() => {}}
        onLogoChange={() => {}}
      />
    )
  })
}

function button(name: RegExp): HTMLButtonElement {
  const found = Array.from(document.querySelectorAll('button')).find((el) =>
    name.test(el.textContent || '')
  )
  if (!found) throw new Error(`button ${name} not found`)
  return found
}

/** Clicks and waits for the lazily imported generator to finish. */
async function clickAndSettle(name: RegExp, settled: () => void) {
  await act(async () => {
    button(name).click()
    await vi.waitFor(settled, { timeout: 10_000 })
  })
}

function dialogAlert(): string | null | undefined {
  return document.querySelector('[role="dialog"] [role="alert"]')?.textContent
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  document.body.innerHTML = ''
  generated.xhtml = null
  vi.clearAllMocks()
})

describe('ExportDialog', () => {
  it('shows a failed JSON save inside the dialog', async () => {
    renderDialog(() =>
      Promise.resolve({ saved: false, error: 'The disk is full.' })
    )
    await act(async () => button(/Save JSON draft/).click())
    expect(dialogAlert()).toContain('The draft was not saved')
    expect(dialogAlert()).toContain('The disk is full.')
  })

  it('shows nothing when the JSON save was cancelled', async () => {
    renderDialog(() => Promise.resolve({ saved: false, error: null }))
    await act(async () => button(/Save JSON draft/).click())
    expect(dialogAlert()).toBeUndefined()
    expect(button(/Save JSON draft/)).toBeTruthy()
  })

  it('refuses to print malformed XHTML', async () => {
    generated.xhtml = '<html><body><p>unclosed</body></html>'
    renderDialog(() => Promise.resolve({ saved: true }))
    await clickAndSettle(/Print \/ Save as PDF/, () =>
      expect(cancelPrintTarget).toHaveBeenCalled()
    )
    expect(printDocument).not.toHaveBeenCalled()
    expect(dialogAlert()).toContain('Printing failed')
    expect(dialogAlert()).toContain('not well-formed XHTML')
  })

  it('prints well-formed XHTML', async () => {
    generated.xhtml =
      '<html xmlns="http://www.w3.org/1999/xhtml"><body><p>ok</p></body></html>'
    renderDialog(() => Promise.resolve({ saved: true }))
    await clickAndSettle(/Print \/ Save as PDF/, () =>
      expect(printDocument).toHaveBeenCalledTimes(1)
    )
    expect(dialogAlert()).toBeUndefined()
  })
})
