import { describe, expect, it } from 'vitest'

import { getReportingPeriods, isValidIsoDate } from './reporting-period'

describe('getReportingPeriods', () => {
  it('ends the duration on the date of notification', () => {
    expect(getReportingPeriods('2026-11-20')).toEqual({
      duration: { startDate: '2026-01-01', endDate: '2026-11-20' },
      instant: '2026-11-20',
      usedFallbackDate: false,
    })
  })

  it('gives a one-day duration for a notification on 1 January', () => {
    const periods = getReportingPeriods('2027-01-01')
    expect(periods.duration).toEqual({
      startDate: '2027-01-01',
      endDate: '2027-01-01',
    })
    expect(periods.instant).toBe('2027-01-01')
  })

  it('falls back to the export date and flags it', () => {
    const today = new Date(Date.UTC(2026, 10, 26))
    for (const value of [null, undefined, '', '2026-02-30', '26/11/2026']) {
      expect(getReportingPeriods(value, today)).toEqual({
        duration: { startDate: '2026-01-01', endDate: '2026-11-26' },
        instant: '2026-11-26',
        usedFallbackDate: true,
      })
    }
  })
})

describe('isValidIsoDate', () => {
  it('accepts only real calendar dates', () => {
    expect(isValidIsoDate('2024-02-29')).toBe(true)
    expect(isValidIsoDate('2025-02-29')).toBe(false)
    expect(isValidIsoDate('2025-13-01')).toBe(false)
    expect(isValidIsoDate('2025-1-01')).toBe(false)
  })
})
