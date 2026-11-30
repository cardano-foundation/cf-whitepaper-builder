import { afterEach, describe, expect, it, vi } from 'vitest'

import AppleIcon, { contentType, size } from './apple-icon'

describe('apple-icon', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders a 180x180 PNG without network access', async () => {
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
    const bytes = new Uint8Array(await AppleIcon().arrayBuffer())
    expect(Array.from(bytes.slice(0, 8))).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ])
    const view = new DataView(bytes.buffer)
    expect(size).toEqual({ width: 180, height: 180 })
    expect(view.getUint32(16)).toBe(180)
    expect(view.getUint32(20)).toBe(180)
    expect(contentType).toBe('image/png')
    expect(networkCalls).toEqual([])
  }, 30_000)
})
