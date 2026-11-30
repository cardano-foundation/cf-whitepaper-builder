// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FeedbackDialog } from './feedback-dialog'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function setValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = Object.getPrototypeOf(el) as object
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  setter?.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

function byLabel<T extends HTMLElement>(text: RegExp): T {
  const label = Array.from(document.querySelectorAll('label')).find((l) =>
    text.test(l.textContent ?? '')
  )
  if (!label) throw new Error(`label ${text} not found`)
  const el = document.getElementById(label.htmlFor)
  if (!el) throw new Error(`control for ${text} not found`)
  return el as T
}

function form(): HTMLFormElement {
  const el = document.querySelector('form')
  if (!el) throw new Error('form not found')
  return el
}

async function submit() {
  await act(async () => {
    form().dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    )
  })
}

describe('FeedbackDialog', () => {
  beforeEach(async () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root.render(<FeedbackDialog open onOpenChange={() => {}} />)
    })
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  })

  it('shows the privacy notice with a link to the privacy section', () => {
    const text = document.body.textContent ?? ''
    expect(text).toContain(
      'GitHub repository managed by the Cardano Foundation'
    )
    expect(text).toContain('Name and email are optional')
    expect(text).toContain('Do not include confidential content')
    const link = document.querySelector('a[href="/disclaimer#privacy"]')
    expect(link).not.toBeNull()
  })

  it('limits field lengths and hides the honeypot', () => {
    expect(byLabel<HTMLInputElement>(/^Name/).maxLength).toBe(100)
    expect(byLabel<HTMLInputElement>(/^Email/).maxLength).toBe(254)
    expect(byLabel<HTMLTextAreaElement>(/^Message/).maxLength).toBe(4000)
    const honeypot = document.querySelector<HTMLInputElement>(
      'input[name="website"]'
    )
    expect(honeypot?.tabIndex).toBe(-1)
    expect(honeypot?.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('validates before sending', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await act(async () => {
      setValue(byLabel(/^Message/), 'short')
    })
    await submit()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(document.querySelector('[role="alert"]')?.textContent).toMatch(
      /at least 10 characters/
    )
    expect(
      byLabel<HTMLTextAreaElement>(/^Message/).getAttribute('aria-invalid')
    ).toBe('true')
  })

  it('sends one request even when submitted twice', async () => {
    let resolveFetch: (r: Response) => void = () => {}
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        })
    )
    vi.stubGlobal('fetch', fetchMock)

    await act(async () => {
      setValue(byLabel(/^Name/), 'Ada')
      setValue(byLabel(/^Message/), 'The export button does nothing.')
    })
    await submit()
    await submit()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({
      type: 'general',
      name: 'Ada',
      message: 'The export button does nothing.',
      website: '',
    })

    await act(async () => {
      resolveFetch(new Response('{"success":true}', { status: 201 }))
    })
    expect(document.querySelector('[role="status"]')?.textContent).toContain(
      'Thank you'
    )
  })

  it('shows the server error message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('{"error":"Too many feedback submissions."}', {
            status: 429,
          })
      )
    )
    await act(async () => {
      setValue(byLabel(/^Message/), 'The export button does nothing.')
    })
    await submit()
    expect(document.querySelector('[role="alert"]')?.textContent).toBe(
      'Too many feedback submissions.'
    )
  })

  it('shows every field problem at once and links each to its input', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await act(async () => {
      setValue(byLabel(/^Email/), 'not-an-email')
      setValue(byLabel(/^Message/), 'short')
    })
    await submit()
    expect(fetchMock).not.toHaveBeenCalled()
    const alert = document.querySelector('[role="alert"]')?.textContent ?? ''
    expect(alert).toMatch(/valid email address/)
    expect(alert).toMatch(/at least 10 characters/)

    const emailInput = byLabel<HTMLInputElement>(/^Email/)
    const messageInput = byLabel<HTMLTextAreaElement>(/^Message/)
    expect(emailInput.getAttribute('aria-invalid')).toBe('true')
    expect(messageInput.getAttribute('aria-invalid')).toBe('true')
    const emailError = document.getElementById(
      emailInput.getAttribute('aria-describedby') ?? ''
    )
    expect(emailError?.textContent).toMatch(/valid email address/)
    expect(messageInput.getAttribute('aria-describedby')).toMatch(
      /message-error/
    )

    // Fixing one field keeps the other field's error.
    await act(async () => {
      setValue(emailInput, 'ada@example.org')
    })
    expect(emailInput.getAttribute('aria-invalid')).toBeNull()
    expect(document.querySelector('[role="alert"]')?.textContent).toMatch(
      /at least 10 characters/
    )
  })
})
