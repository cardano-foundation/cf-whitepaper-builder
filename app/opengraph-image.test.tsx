import { afterEach, describe, expect, it, vi } from 'vitest'

import OpenGraphImage, { alt, contentType, size } from './opengraph-image'

describe('opengraph-image', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders a 1200x630 PNG without network access', async () => {
    // The renderer may fetch its embedded wasm (data: URL); anything over
    // the network (e.g. dynamic Google Fonts or emoji) must not happen.
    const realFetch = globalThis.fetch
    const networkCalls: string[] = []
    vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input)
      if (/^https?:/i.test(url)) {
        networkCalls.push(url)
        throw new Error('network access is not allowed')
      }
      return realFetch(input, init)
    })
    const response = await OpenGraphImage()
    const bytes = new Uint8Array(await response.arrayBuffer())
    // PNG signature
    expect(Array.from(bytes.slice(0, 8))).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ])
    const view = new DataView(bytes.buffer)
    expect(view.getUint32(16)).toBe(size.width)
    expect(view.getUint32(20)).toBe(size.height)
    expect(contentType).toBe('image/png')
    expect(alt).toContain('MiCA White Paper Generator')
    expect(networkCalls).toEqual([])
  }, 30_000)
})
