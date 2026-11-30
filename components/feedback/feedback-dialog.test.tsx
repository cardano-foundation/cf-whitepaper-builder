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
    expect(text).toContain('may be publicly visible')
    expect(text).toContain('We do not ask for your name or email')
    expect(text).toContain(
      'Do not include personal data or confidential content'
    )
    const link = document.querySelector('a[href="/disclaimer#privacy"]')
    expect(link).not.toBeNull()
  })

  it('asks only for a type and a message', () => {
    const labels = Array.from(document.querySelectorAll('form label')).map(
      (label) => (label.textContent ?? '').replace(/\s*\*$/, '').trim()
    )
    expect(labels).toEqual(['Type', 'Message', 'Leave this field empty'])
    expect(document.querySelector('input[name="name"]')).toBeNull()
    expect(document.querySelector('input[type="email"]')).toBeNull()
  })

  it('limits the message length and hides the honeypot', () => {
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
      setValue(byLabel(/^Message/), 'The export button does nothing.')
    })
    await submit()
    await submit()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({
      type: 'general',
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

  it('links the message problem to the message field and clears it on edit', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await act(async () => {
      setValue(byLabel(/^Message/), 'short')
    })
    await submit()
    expect(fetchMock).not.toHaveBeenCalled()

    const messageInput = byLabel<HTMLTextAreaElement>(/^Message/)
    expect(messageInput.getAttribute('aria-invalid')).toBe('true')
    const describedBy = messageInput.getAttribute('aria-describedby') ?? ''
    expect(describedBy).toMatch(/message-error/)
    const errorId = describedBy
      .split(' ')
      .find((id) => /message-error/.test(id))
    expect(document.getElementById(errorId ?? '')?.textContent).toMatch(
      /at least 10 characters/
    )

    await act(async () => {
      setValue(messageInput, 'The export button does nothing.')
    })
    expect(messageInput.getAttribute('aria-invalid')).toBeNull()
    expect(document.querySelector('[role="alert"]')).toBeNull()
  })
})
