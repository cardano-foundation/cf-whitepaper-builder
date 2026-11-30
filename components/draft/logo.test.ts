import { describe, expect, it } from 'vitest'

import {
  MAX_LOGO_BYTES,
  checkLogoFile,
  logoBytesToDataUrl,
  sniffLogoType,
} from './logo'

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10])
const gif = new TextEncoder().encode('GIF89a\x01\x00')
const webp = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
])
const svg = new TextEncoder().encode(
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
)

describe('sniffLogoType', () => {
  it('recognises PNG, JPEG and GIF', () => {
    expect(sniffLogoType(png)).toBe('image/png')
    expect(sniffLogoType(jpeg)).toBe('image/jpeg')
    expect(sniffLogoType(gif)).toBe('image/gif')
  })

  it('rejects SVG, WebP and short input', () => {
    expect(sniffLogoType(svg)).toBeNull()
    expect(sniffLogoType(webp)).toBeNull()
    expect(sniffLogoType(new Uint8Array([0xff]))).toBeNull()
  })
})

describe('checkLogoFile', () => {
  it('accepts small raster images', () => {
    expect(checkLogoFile({ type: 'image/png', size: 1000 })).toBeNull()
    expect(
      checkLogoFile({ type: 'image/gif', size: MAX_LOGO_BYTES })
    ).toBeNull()
  })

  it('rejects SVG and other types', () => {
    expect(checkLogoFile({ type: 'image/svg+xml', size: 10 })).toMatch(/SVG/)
    expect(checkLogoFile({ type: 'image/webp', size: 10 })).toMatch(/WebP/)
    expect(checkLogoFile({ type: '', size: 10 })).toMatch(/PNG, JPEG or GIF/)
  })

  it('rejects files over 1 MB and empty files', () => {
    expect(
      checkLogoFile({ type: 'image/jpeg', size: MAX_LOGO_BYTES + 1 })
    ).toMatch(/1 MB or less/)
    expect(checkLogoFile({ type: 'image/png', size: 0 })).toMatch(/empty/)
  })
})

describe('logoBytesToDataUrl', () => {
  it('uses the sniffed type in the data URL', () => {
    const result = logoBytesToDataUrl(png)
    expect(
      result.ok && result.dataUrl.startsWith('data:image/png;base64,')
    ).toBe(true)
  })

  it('rejects an SVG renamed to .png', () => {
    const result = logoBytesToDataUrl(svg)
    expect(result.ok).toBe(false)
  })
})
