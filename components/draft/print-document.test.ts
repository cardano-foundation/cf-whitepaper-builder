// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { isAppleTouchDevice, printDocument } from './print-document'

describe('isAppleTouchDevice', () => {
  it('detects iPhone and iPadOS', () => {
    expect(
      isAppleTouchDevice({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
        maxTouchPoints: 5,
      })
    ).toBe(true)
    expect(
      isAppleTouchDevice({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        maxTouchPoints: 5,
      })
    ).toBe(true)
  })

  it('ignores desktop Macs and other platforms', () => {
    expect(
      isAppleTouchDevice({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        maxTouchPoints: 0,
      })
    ).toBe(false)
    expect(
      isAppleTouchDevice({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        maxTouchPoints: 0,
      })
    ).toBe(false)
  })
})

describe('printDocument (iframe)', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:print')
    URL.revokeObjectURL = vi.fn()
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('uses a sandboxed frame, listens before loading and prints on load', async () => {
    const appendSpy = vi.spyOn(document.body, 'appendChild')
    const pending = printDocument(
      '<html xmlns="http://www.w3.org/1999/xhtml"/>'
    )

    const frame = document.querySelector('iframe')
    expect(frame).not.toBeNull()
    if (!frame) return
    expect(appendSpy).toHaveBeenCalledWith(frame)
    expect(frame.getAttribute('sandbox')).toBe('allow-same-origin allow-modals')
    expect(frame.getAttribute('src')).toBe('blob:print')

    const print = vi.fn()
    const contentWindow = frame.contentWindow
    expect(contentWindow).not.toBeNull()
    if (!contentWindow) return
    Object.defineProperty(contentWindow, 'print', { value: print })
    frame.dispatchEvent(new Event('load'))

    await expect(pending).resolves.toBe('printing')
    expect(print).toHaveBeenCalledTimes(1)

    contentWindow.dispatchEvent(new Event('afterprint'))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.querySelector('iframe')).toBeNull()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:print')
  })

  it('removes a frame left over from an earlier print', async () => {
    void printDocument('<a/>')
    void printDocument('<b/>')
    expect(document.querySelectorAll('iframe')).toHaveLength(1)
  })
})
