// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  WhitepaperProvider,
  createInitialWhitepaperData,
} from '@/lib/context/whitepaper-context'
import { MAX_DRAFT_FILE_LENGTH } from '@/lib/draft-io'
import {
  DRAFT_AUTOSAVE_KEY,
  DRAFT_HANDOFF_KEY,
  discardAutosave,
  loadAutosave,
  resumeAutosave,
} from '@/lib/draft-storage'
import type { TokenType } from '@/lib/types/token'

import { DraftEditor } from './draft-editor'
import { type InitialDraft, resolveInitialDraft } from './initial-draft'

const routerReplace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: routerReplace, push: vi.fn() }),
}))

// The section components belong to other modules and are exercised by their
// own tests; stubs keep this test about the editor shell.
vi.mock('@/components/form/sections', () => {
  const stub = (id: string) =>
    function StubSection() {
      return (
        <section id={`section-${id}`}>
          <h2>{id}</h2>
        </section>
      )
    }
  return {
    CommonFieldsSection: stub('commonFields'),
    RegulatoryCommonFieldsSection: stub('commonFields'),
    GeneralInfoSection: stub('generalInfo'),
    SummarySection: stub('summary'),
    PartASection: stub('partA'),
    PartBSection: stub('partB'),
    PartCSection: stub('partC'),
    PartDSection: stub('partD'),
    PartESection: stub('partE'),
    PartFSection: stub('partF'),
    PartGSection: stub('partG'),
    PartHSection: stub('partH'),
    PartISection: stub('partI'),
    PartJSection: stub('partJ'),
  }
})
vi.mock('@/components/form/regulatory-token-form', () => ({
  RegulatoryTokenForm: () => <section id="section-generalInfo" />,
}))

// Tell React this is a test environment that uses act().
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

let container: HTMLDivElement
let root: Root

function render(initial: InitialDraft, onStartNew = vi.fn()) {
  act(() => {
    root.render(
      <WhitepaperProvider initialTokenType={initial.tokenType}>
        <DraftEditor
          initial={initial}
          storageAvailable
          onStartNew={onStartNew}
        />
      </WhitepaperProvider>
    )
  })
}

function draftJson(tokenType: TokenType): string {
  return JSON.stringify(createInitialWhitepaperData(tokenType))
}

function button(name: RegExp): HTMLButtonElement {
  const found = Array.from(document.querySelectorAll('button')).find((el) =>
    name.test(el.getAttribute('aria-label') || el.textContent || '')
  )
  if (!found) throw new Error(`button ${name} not found`)
  return found
}

function chooseDraftFile(file: File) {
  const input = document.querySelector<HTMLInputElement>(
    'input[type="file"][accept=".json,application/json"]'
  )
  if (!input) throw new Error('file input missing')
  Object.defineProperty(input, 'files', { value: [file], configurable: true })
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
])

const dirtyAutosave = () => ({
  savedAt: new Date().toISOString(),
  unsavedChanges: true,
  draftJson: draftJson('OTHR'),
})

const baseInput = {
  handoffDraftJson: null,
  handoffWarnings: [],
  handoffTokenType: null,
  queryTokenType: null,
  autosave: null,
}

beforeEach(() => {
  vi.useFakeTimers()
  globalThis.ResizeObserver =
    ResizeObserverStub as unknown as typeof ResizeObserver
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  window.history.replaceState(null, '', '/draft?token=OTHR')
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  document.body.innerHTML = ''
  sessionStorage.clear()
  localStorage.clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
  routerReplace.mockReset()
})

describe('DraftEditor', () => {
  it('renders landmarks, a skip link and the section navigation', () => {
    render(resolveInitialDraft(baseInput))
    expect(document.querySelector('main#draft-main')).not.toBeNull()
    expect(document.querySelector('a[href="#draft-main"]')?.textContent).toBe(
      'Skip to the form'
    )
    expect(document.querySelector('nav[aria-label="Sections"]')).not.toBeNull()
    expect(document.querySelector('[aria-label="Back to home"]')).not.toBeNull()
    expect(
      document.querySelector('[aria-label="Open contents"]')
    ).not.toBeNull()
    // Exactly one feedback dialog instance (closed: nothing rendered).
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(0)
  })

  it('does not autosave an untouched fresh draft', () => {
    render(resolveInitialDraft(baseInput))
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(sessionStorage.getItem(DRAFT_AUTOSAVE_KEY)).toBeNull()
  })

  it('loads a landing hand-off, consumes it, autosaves it and syncs ?token', () => {
    sessionStorage.setItem(DRAFT_HANDOFF_KEY, draftJson('ART'))
    render(
      resolveInitialDraft({ ...baseInput, handoffDraftJson: draftJson('ART') })
    )
    expect(sessionStorage.getItem(DRAFT_HANDOFF_KEY)).toBeNull()
    expect(new URL(window.location.href).searchParams.get('token')).toBe('ART')
    // Beta badge for ART.
    expect(document.querySelector('header')?.textContent).toContain('Beta')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    const saved = loadAutosave()
    expect(saved?.unsavedChanges).toBe(false)
    expect(JSON.parse(saved?.draftJson ?? '{}').tokenType).toBe('ART')
  })

  it('shows the restore notice for an autosaved draft', () => {
    render(
      resolveInitialDraft({
        ...baseInput,
        autosave: {
          savedAt: new Date().toISOString(),
          unsavedChanges: true,
          draftJson: draftJson('OTHR'),
        },
      })
    )
    expect(document.body.textContent).toContain('Draft restored')
    expect(button(/Start a new draft/)).toBeTruthy()
  })

  it('goes home without a prompt when nothing changed', () => {
    render(resolveInitialDraft(baseInput))
    act(() => button(/Back to home/).click())
    expect(routerReplace).toHaveBeenCalledWith('/')
  })

  it('asks before leaving a restored draft with unsaved changes', () => {
    render(
      resolveInitialDraft({
        ...baseInput,
        autosave: {
          savedAt: new Date().toISOString(),
          unsavedChanges: true,
          draftJson: draftJson('OTHR'),
        },
      })
    )
    act(() => button(/Back to home/).click())
    expect(routerReplace).not.toHaveBeenCalled()
    expect(document.body.textContent).toContain('Leave this draft?')
  })

  it('does not report "Saved" when the save picker is cancelled', async () => {
    ;(window as Window & { showSaveFilePicker?: unknown }).showSaveFilePicker =
      vi.fn(() => Promise.reject(new DOMException('cancel', 'AbortError')))
    render(resolveInitialDraft(baseInput))
    await act(async () => {
      button(/Save Draft/).click()
    })
    expect(document.querySelector('header')?.textContent).not.toMatch(
      /Saved|Downloaded/
    )
    delete (window as Window & { showSaveFilePicker?: unknown })
      .showSaveFilePicker
  })

  it('opens the export dialog with the beta notice and plain export buttons', () => {
    render(
      resolveInitialDraft({ ...baseInput, handoffDraftJson: draftJson('EMT') })
    )
    act(() => button(/^Export$/).click())
    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog?.textContent).toContain('The EMT template is in beta')
    expect(button(/Download XHTML/)).toBeTruthy()
    expect(button(/Print \/ Save as PDF/)).toBeTruthy()
    expect(button(/Save JSON draft/)).toBeTruthy()
    // No nested menu inside the dialog any more.
    expect(dialog?.querySelector('[role="menu"]')).toBeNull()
  })

  it('asks before replacing a changed draft and names the token-type switch', async () => {
    render(
      resolveInitialDraft({
        ...baseInput,
        autosave: {
          savedAt: new Date().toISOString(),
          unsavedChanges: true,
          draftJson: draftJson('OTHR'),
        },
      })
    )
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    if (!input) throw new Error('file input missing')
    const file = new File([draftJson('ART')], 'art-draft.json', {
      type: 'application/json',
    })
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    await act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog?.textContent).toContain('Replace the current draft?')
    expect(dialog?.textContent).toContain('art-draft.json')
    expect(dialog?.textContent).toContain('switches from OTHR')
    expect(dialog?.textContent).toContain('will be lost')
    act(() => button(/Replace draft/).click())
    expect(new URL(window.location.href).searchParams.get('token')).toBe('ART')
  })

  it('reports an invalid draft file without replacing the draft', async () => {
    render(resolveInitialDraft(baseInput))
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    if (!input) throw new Error('file input missing')
    Object.defineProperty(input, 'files', {
      value: [new File(['{oops'], 'broken.json')],
      configurable: true,
    })
    await act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
      'The draft could not be loaded'
    )
  })

  it('keeps the header in view: only main scrolls, the column clips', () => {
    render(resolveInitialDraft(baseInput))
    const main = document.querySelector('main#draft-main')
    const column = main?.parentElement
    // Absolutely positioned sr-only text inside main must not extend the
    // column's scroll range, and scrollIntoView must not scroll the column.
    expect(main?.classList.contains('relative')).toBe(true)
    expect(column?.querySelector('header')).not.toBeNull()
    expect(column?.classList.contains('overflow-clip')).toBe(true)
    expect(column?.classList.contains('overflow-hidden')).toBe(false)
  })

  it('does not prompt on unload once the draft was discarded', () => {
    render(resolveInitialDraft({ ...baseInput, autosave: dirtyAutosave() }))
    const unload = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(unload()).toBe(true)
    discardAutosave()
    expect(unload()).toBe(false)
    resumeAutosave()
  })

  it('shows a failed save inside the leave dialog', async () => {
    ;(window as Window & { showSaveFilePicker?: unknown }).showSaveFilePicker =
      vi.fn(() =>
        Promise.resolve({
          createWritable: () => Promise.reject(new Error('No space left')),
        })
      )
    render(resolveInitialDraft({ ...baseInput, autosave: dirtyAutosave() }))
    act(() => button(/Back to home/).click())
    await act(async () => {
      button(/Save and leave/).click()
    })
    const alert = document.querySelector('[role="dialog"] [role="alert"]')
    expect(alert?.textContent).toContain('The draft could not be saved')
    expect(alert?.textContent).toContain('No space left')
    expect(routerReplace).not.toHaveBeenCalled()
    delete (window as Window & { showSaveFilePicker?: unknown })
      .showSaveFilePicker
  })

  it('rejects an oversized draft file before reading it', async () => {
    render(resolveInitialDraft(baseInput))
    const file = new File(['{}'], 'huge.json', { type: 'application/json' })
    Object.defineProperty(file, 'size', {
      value: MAX_DRAFT_FILE_LENGTH * 4 + 1,
    })
    const text = vi.spyOn(file, 'text')
    await act(async () => chooseDraftFile(file))
    expect(text).not.toHaveBeenCalled()
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
      'too large'
    )
  })

  it('keeps the logo with its draft and drops it when another draft is loaded', async () => {
    render(resolveInitialDraft(baseInput))
    act(() => button(/^Export$/).click())
    const logoInput = document.querySelector<HTMLInputElement>(
      '[role="dialog"] input[type="file"]'
    )
    if (!logoInput) throw new Error('logo input missing')
    Object.defineProperty(logoInput, 'files', {
      value: [new File([PNG_BYTES], 'logo.png', { type: 'image/png' })],
      configurable: true,
    })
    await act(async () => {
      logoInput.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(document.querySelector('img[alt="Logo preview"]')).not.toBeNull()
    act(() => button(/^Cancel$/).click())
    // The logo is part of the draft: reopening the dialog still shows it.
    act(() => button(/^Export$/).click())
    expect(document.querySelector('img[alt="Logo preview"]')).not.toBeNull()
    act(() => button(/^Cancel$/).click())

    await act(async () =>
      chooseDraftFile(new File([draftJson('ART')], 'art.json'))
    )
    // Adding the logo is an unsaved change, so loading asks first.
    act(() => button(/Replace draft/).click())
    expect(new URL(window.location.href).searchParams.get('token')).toBe('ART')
    act(() => button(/^Export$/).click())
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    expect(document.querySelector('img[alt="Logo preview"]')).toBeNull()
  })
})
