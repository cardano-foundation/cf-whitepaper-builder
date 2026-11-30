import { describe, expect, it } from 'vitest'

import { TERMS_VERSION } from '@/lib/consent'

import { formatLegalDate } from './legal-date'

describe('formatLegalDate', () => {
  it('formats an ISO date as day month year', () => {
    expect(formatLegalDate('2026-11-26')).toBe('26 November 2026')
    expect(formatLegalDate('2025-01-05')).toBe('5 January 2025')
  })

  it('formats the current terms version', () => {
    expect(formatLegalDate(TERMS_VERSION)).toMatch(
      /^\d{1,2} [A-Z][a-z]+ \d{4}$/
    )
  })

  it('returns malformed input unchanged', () => {
    expect(formatLegalDate('26/11/2026')).toBe('26/11/2026')
    expect(formatLegalDate('2026-13-01')).toBe('2026-13-01')
    expect(formatLegalDate('2026-11-00')).toBe('2026-11-00')
  })
})
