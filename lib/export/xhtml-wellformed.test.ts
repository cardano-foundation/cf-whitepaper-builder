// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { checkWellFormedXhtml } from './xhtml-wellformed'

const VALID =
  '<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>t</title></head><body><p>ok &amp; fine</p></body></html>'

describe('checkWellFormedXhtml', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('accepts a well-formed document', () => {
    expect(checkWellFormedXhtml(VALID)).toEqual({ ok: true, checked: true })
  })

  it.each([
    ['bare ampersand', VALID.replace('&amp;', '&')],
    ['HTML-only named entity', VALID.replace('&amp;', '&nbsp;')],
    ['mismatched tags', VALID.replace('<p>ok', '<p><b>ok')],
    ['unclosed void element', VALID.replace('ok', 'ok<br>')],
    ['unquoted attribute', VALID.replace('<p>', '<p class=x>')],
    [
      'two root elements',
      `${VALID}<html xmlns="http://www.w3.org/1999/xhtml"/>`,
    ],
    ['empty input', ''],
  ])('reports %s with a message', (_, xml) => {
    const result = checkWellFormedXhtml(xml)
    expect(result.ok).toBe(false)
    expect(result.checked).toBe(true)
    expect(result.error).toBeTruthy()
    expect(result.error?.length).toBeLessThanOrEqual(300)
  })

  it('reports that nothing was checked when no DOMParser exists', () => {
    vi.stubGlobal('DOMParser', undefined)
    expect(checkWellFormedXhtml('<broken')).toEqual({
      ok: true,
      checked: false,
    })
  })
})
