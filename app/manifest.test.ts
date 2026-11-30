import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import manifest from './manifest'

const ROOT = join(__dirname, '..')

/** Width and height of a PNG, read from its IHDR chunk. */
function pngSize(bytes: Buffer): string {
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG')
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`
}

/** Sizes of the images inside an ICO file. */
function icoSizes(bytes: Buffer): string[] {
  const count = bytes.readUInt16LE(4)
  return Array.from({ length: count }, (_, i) => {
    const w = bytes[6 + i * 16] || 256
    const h = bytes[7 + i * 16] || 256
    return `${w}x${h}`
  })
}

describe('manifest', () => {
  const { icons = [] } = manifest()

  it('lists home-screen sized icons', () => {
    const sizes = icons.flatMap((icon) => (icon.sizes ?? '').split(' '))
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
  })

  it.each(icons.map((icon) => [icon.src, icon] as const))(
    '%s exists with the declared sizes',
    (src, icon) => {
      const file = src === '/favicon.ico' ? 'app/favicon.ico' : `public${src}`
      const bytes = readFileSync(join(ROOT, file))
      const declared = (icon.sizes ?? '').split(' ').sort()
      const actual =
        icon.type === 'image/x-icon' ? icoSizes(bytes).sort() : [pngSize(bytes)]
      expect(actual).toEqual(declared)
    }
  )
})
