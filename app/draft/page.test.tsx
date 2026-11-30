// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CONSENT_KEY, buildConsentRedirect, saveConsent } from '@/lib/consent'

import DraftPage from './page'

const routerReplace = vi.fn()
/** What the router reports; defaults to the window URL. */
let routerSearch: string | null = null
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: routerReplace, push: vi.fn() }),
  useSearchParams: () =>
    new URLSearchParams(routerSearch ?? window.location.search),
}))
// The editor itself is covered by components/draft/draft-editor.test.tsx.
vi.mock('@/components/draft/draft-editor', () => ({
  DraftEditor: ({ initial }: { initial: { tokenType: string } }) => (
    <p data-testid="editor">editor:{initial.tokenType}</p>
  ),
}))

// Tell React this is a test environment that uses act().
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  window.history.replaceState(null, '', '/draft?token=EMT')
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  localStorage.clear()
  sessionStorage.clear()
  routerReplace.mockReset()
  routerSearch = null
  vi.restoreAllMocks()
})

describe('/draft consent gate', () => {
  it('never renders the editor without consent and redirects to the dialog', () => {
    act(() => root.render(<DraftPage />))
    expect(container.querySelector('[data-testid="editor"]')).toBeNull()
    expect(routerReplace).toHaveBeenCalledWith(
      buildConsentRedirect('/draft?token=EMT')
    )
  })

  it('treats consent for older terms as missing', () => {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        information: true,
        specificTerms: true,
        consentedAt: '2026-01-01T00:00:00.000Z',
      })
    )
    act(() => root.render(<DraftPage />))
    expect(container.querySelector('[data-testid="editor"]')).toBeNull()
    expect(routerReplace).toHaveBeenCalled()
  })

  it('renders the editor with valid consent, using ?token', () => {
    saveConsent()
    act(() => root.render(<DraftPage />))
    expect(container.textContent).toBe('editor:EMT')
    expect(routerReplace).not.toHaveBeenCalled()
  })

  it('uses the router ?token after a client navigation back from the consent dialog', () => {
    // Next.js renders the new page before it commits the URL to history, so
    // window.location still shows the landing page's consent request.
    window.history.replaceState(
      null,
      '',
      buildConsentRedirect('/draft?token=EMT')
    )
    routerSearch = '?token=EMT'
    saveConsent()
    act(() => root.render(<DraftPage />))
    expect(container.textContent).toBe('editor:EMT')
  })

  it('opens the editor when the browser blocks storage and consent was just given', () => {
    const blocked = () => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked)
    expect(saveConsent().persisted).toBe(false)
    act(() => root.render(<DraftPage />))
    expect(container.textContent).toBe('editor:EMT')
    expect(routerReplace).not.toHaveBeenCalled()
    // Clear the in-memory consent for the other tests.
    vi.restoreAllMocks()
    saveConsent()
  })
})
