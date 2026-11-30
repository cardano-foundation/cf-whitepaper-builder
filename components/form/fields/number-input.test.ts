import { describe, expect, it } from 'vitest'

import {
  formatNumberForInput,
  parseNumberInput,
  validateNumberValue,
} from './number-input'

describe('parseNumberInput', () => {
  it('treats blank input as empty', () => {
    expect(parseNumberInput('')).toEqual({ kind: 'empty' })
    expect(parseNumberInput('   ')).toEqual({ kind: 'empty' })
  })

  it('parses plain and decimal numbers', () => {
    expect(parseNumberInput('1250')).toEqual({ kind: 'valid', value: 1250 })
    expect(parseNumberInput('0.5')).toEqual({ kind: 'valid', value: 0.5 })
    expect(parseNumberInput('.5')).toEqual({ kind: 'valid', value: 0.5 })
    expect(parseNumberInput('12.')).toEqual({ kind: 'valid', value: 12 })
    expect(parseNumberInput('+7')).toEqual({ kind: 'valid', value: 7 })
  })

  it('ignores spaces used as digit grouping', () => {
    expect(parseNumberInput('1 000 000')).toEqual({
      kind: 'valid',
      value: 1_000_000,
    })
    expect(parseNumberInput('1\u00a0000')).toEqual({
      kind: 'valid',
      value: 1000,
    })
  })

  it('parses exponent notation correctly instead of truncating', () => {
    expect(parseNumberInput('1e9', { integer: true })).toEqual({
      kind: 'valid',
      value: 1_000_000_000,
    })
    expect(parseNumberInput('1.5E3')).toEqual({ kind: 'valid', value: 1500 })
  })

  it('rejects decimals in integer fields instead of truncating', () => {
    const result = parseNumberInput('12.7', { integer: true })
    expect(result.kind).toBe('invalid')
    expect(result).toMatchObject({ error: expect.stringMatching(/whole/) })
    expect(parseNumberInput('12.0', { integer: true })).toEqual({
      kind: 'valid',
      value: 12,
    })
  })

  it('rejects commas with an explanation', () => {
    for (const input of ['1,5', '1,000', '1.000,5']) {
      const result = parseNumberInput(input)
      expect(result.kind).toBe('invalid')
      expect(result).toMatchObject({ error: expect.stringMatching(/dot/) })
    }
  })

  it('rejects text, incomplete numbers and repeated separators', () => {
    for (const input of [
      'abc',
      '-',
      '.',
      '1e',
      '1.2.3',
      '12a',
      '--1',
      '0x10',
    ]) {
      expect(parseNumberInput(input, { allowNegative: true }).kind).toBe(
        'invalid'
      )
    }
  })

  it('rejects negative values unless allowed', () => {
    expect(parseNumberInput('-5').kind).toBe('invalid')
    expect(parseNumberInput('-5', { allowNegative: true })).toEqual({
      kind: 'valid',
      value: -5,
    })
    expect(parseNumberInput('-5', { min: -10 })).toEqual({
      kind: 'valid',
      value: -5,
    })
    expect(parseNumberInput('-0')).toEqual({ kind: 'valid', value: 0 })
  })

  it('enforces min and max', () => {
    expect(parseNumberInput('250', { min: 0, max: 100 })).toEqual({
      kind: 'invalid',
      error: 'Enter a value between 0 and 100',
    })
    expect(parseNumberInput('0', { min: 1 })).toEqual({
      kind: 'invalid',
      error: 'Enter a value of at least 1',
    })
    expect(parseNumberInput('1000', { max: 999 })).toEqual({
      kind: 'invalid',
      error: 'Enter a value of at most 999',
    })
    expect(parseNumberInput('100', { min: 0, max: 100 })).toEqual({
      kind: 'valid',
      value: 100,
    })
  })

  it('rejects numbers that cannot be stored exactly', () => {
    expect(parseNumberInput('90071992547409931', { integer: true }).kind).toBe(
      'invalid'
    )
    expect(parseNumberInput('0.12345678901234567891').kind).toBe('invalid')
    // 16 digits that a double holds exactly are fine.
    expect(parseNumberInput('9007199254740991', { integer: true })).toEqual({
      kind: 'valid',
      value: Number.MAX_SAFE_INTEGER,
    })
    expect(parseNumberInput('0.1234567890123456').kind).toBe('valid')
    // Trailing zeros are not significant: 1e21 is exact.
    expect(parseNumberInput('1000000000000000000000')).toEqual({
      kind: 'valid',
      value: 1e21,
    })
    expect(parseNumberInput('1e400').kind).toBe('invalid')
    expect(parseNumberInput('1e-400').kind).toBe('invalid')
  })

  it('limits decimal places when asked', () => {
    expect(parseNumberInput('1.234', { maxFractionDigits: 2 })).toEqual({
      kind: 'invalid',
      error: 'Use at most 2 decimal places',
    })
    expect(parseNumberInput('1.23', { maxFractionDigits: 2 })).toEqual({
      kind: 'valid',
      value: 1.23,
    })
  })
})

describe('formatNumberForInput', () => {
  it('never uses exponent notation', () => {
    expect(formatNumberForInput(1e21)).toBe('1000000000000000000000')
    expect(formatNumberForInput(1.5e22)).toBe('15000000000000000000000')
    expect(formatNumberForInput(1e-7)).toBe('0.0000001')
    expect(formatNumberForInput(1.25e-7)).toBe('0.000000125')
    expect(formatNumberForInput(-2.5e-8)).toBe('-0.000000025')
  })

  it('formats ordinary values and empties', () => {
    expect(formatNumberForInput(1250)).toBe('1250')
    expect(formatNumberForInput(0.5)).toBe('0.5')
    expect(formatNumberForInput(-0)).toBe('0')
    expect(formatNumberForInput(null)).toBe('')
    expect(formatNumberForInput(Number.NaN)).toBe('')
    expect(formatNumberForInput(Number.POSITIVE_INFINITY)).toBe('')
  })

  it('round-trips through parseNumberInput', () => {
    for (const value of [0, 1, 12.5, 1e21, 1e-7, 123456789.125, 0.1 + 0.2]) {
      expect(parseNumberInput(formatNumberForInput(value))).toEqual({
        kind: 'valid',
        value,
      })
    }
  })
})

describe('validateNumberValue', () => {
  it('flags stored values that break the field rules', () => {
    expect(validateNumberValue(null, { min: 1 })).toBeUndefined()
    expect(validateNumberValue(12.7, { integer: true })).toMatch(/whole/)
    expect(validateNumberValue(250, { max: 100 })).toMatch(/at most 100/)
    expect(validateNumberValue(50, { max: 100 })).toBeUndefined()
  })
})
