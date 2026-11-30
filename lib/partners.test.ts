import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { PARTNERS } from './partners'

describe('PARTNERS', () => {
  it('has unique names', () => {
    const names = PARTNERS.map((partner) => partner.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(PARTNERS.map((partner) => [partner.name, partner] as const))(
    '%s points at a logo in public/partners and an https site',
    (_name, partner) => {
      expect(partner.logo).toMatch(/^\/partners\/[a-z0-9-]+\.(svg|png)$/)
      expect(existsSync(join(process.cwd(), 'public', partner.logo))).toBe(true)
      expect(new URL(partner.href).protocol).toBe('https:')
      expect(partner.width).toBeGreaterThan(0)
      expect(partner.height).toBeGreaterThan(0)
    }
  )
})
