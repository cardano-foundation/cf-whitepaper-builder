import { describe, expect, it } from 'vitest'

import {
  buildWhitePaperFileName,
  toFileSlug,
  toLocalIsoDate,
} from './file-names'

const date = new Date(2026, 10, 26, 23, 30) // local time, late evening

describe('toFileSlug', () => {
  it('lowercases and replaces unsafe characters', () => {
    expect(toFileSlug('SEC/2:x')).toBe('sec-2-x')
    expect(toFileSlug('  ACME  Token  ')).toBe('acme-token')
    expect(toFileSlug('../../etc/passwd')).toBe('etc-passwd')
  })

  it('strips diacritics', () => {
    expect(toFileSlug('Société Générale')).toBe('societe-generale')
  })

  it('returns empty for values with no usable characters', () => {
    expect(toFileSlug('€€€')).toBe('')
    expect(toFileSlug(undefined)).toBe('')
  })

  it('caps the length without a trailing dash', () => {
    const slug = toFileSlug(`${'a'.repeat(47)} bcd`)
    expect(slug.length).toBeLessThanOrEqual(48)
    expect(slug.endsWith('-')).toBe(false)
  })
})

describe('toLocalIsoDate', () => {
  it('uses the local calendar day', () => {
    expect(toLocalIsoDate(date)).toBe('2026-11-26')
  })
})

describe('buildWhitePaperFileName', () => {
  it('prefers the abbreviation', () => {
    expect(
      buildWhitePaperFileName({
        abbreviation: 'ACME',
        name: 'Acme Project',
        tokenType: 'OTHR',
        kind: 'xhtml',
        date,
      })
    ).toBe('acme-white-paper-2026-11-26.xhtml')
  })

  it('falls back to the name, then the token type', () => {
    expect(
      buildWhitePaperFileName({
        abbreviation: '///',
        name: 'Acme Project',
        tokenType: 'ART',
        kind: 'draft',
        date,
      })
    ).toBe('acme-project-white-paper-draft-2026-11-26.json')
    expect(
      buildWhitePaperFileName({ tokenType: 'EMT', kind: 'xhtml', date })
    ).toBe('emt-white-paper-2026-11-26.xhtml')
  })
})
