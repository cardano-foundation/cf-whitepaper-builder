import { describe, expect, it } from 'vitest'

import {
  isValidIsoDateString,
  validateDTI,
  validateDate,
  validateEmail,
  validateInteger,
  validateLEI,
  validateMIC,
  validateNonNegativeNumber,
  validatePercentage,
  validatePhone,
  validatePositiveNumber,
  validateURL,
} from './validators'

describe('validateLEI (ISO 17442, MOD 97-10)', () => {
  it.each([
    'HWUPKR0MPOU8FGXBT394', // published LEI of Apple Inc.
    '7LTWFZYICNSX8D621K86', // published LEI of Deutsche Bank AG
    '529900T8BM49AURSDO55',
    '5493001KJTIIGC8Y1R12',
    '984500OTHRFIXTURE044',
    'hwupkr0mpou8fgxbt394',
  ])('accepts %s', (lei) => {
    expect(validateLEI(lei)).toEqual({ valid: true })
  })

  it.each([
    ['HWUPKR0MPOU8FGXBT395', 'check digits'],
    ['HWUPKR0MPOU8FGXBT3HZ', 'check digits'],
    ['HWUPKR0MPOU8FGXBT39', '20 characters'],
    ['HWUPKR0MPOU8FGXBT39-', 'letters and numbers'],
  ])('rejects %s', (lei, message) => {
    const result = validateLEI(lei)
    expect(result.valid).toBe(false)
    expect(result.error).toContain(message)
  })
})

describe('validateDate', () => {
  it.each(['2024-02-29', '2025-12-31', '2000-02-29', '0001-01-01'])(
    'accepts %s',
    (value) => expect(validateDate(value).valid).toBe(true)
  )

  it.each([
    '2025-02-29',
    '2025-02-30',
    '2025-04-31',
    '2025-06-31',
    '1900-02-29',
    '0000-01-01',
    '2025-13-01',
    '2025-01-32',
    '2025-1-1',
    '2025-01-01T00:00:00Z',
    '',
  ])('rejects %s', (value) => {
    expect(validateDate(value).valid).toBe(false)
    expect(isValidIsoDateString(value)).toBe(false)
  })
})

describe('validateEmail', () => {
  it.each(['a@example.com', 'first.last+tag@sub.example.co.uk'])(
    'accepts %s',
    (value) => expect(validateEmail(value).valid).toBe(true)
  )
  it.each([
    'no-at.example.com',
    'a@@example.com',
    'a@example',
    '.a@example.com',
    'a..b@example.com',
    'a@-example.com',
    'a@example.c',
    `${'a'.repeat(64)}@${'b'.repeat(190)}.com`,
  ])('rejects %s', (value) => expect(validateEmail(value).valid).toBe(false))

  it('treats empty as valid when optional', () => {
    expect(validateEmail('', false).valid).toBe(true)
  })
})

describe('validatePhone', () => {
  it.each([
    '+41 76 636 00 00',
    '+49 (30) 1234-5678',
    '030 1234567',
    '+1.415.555.0100',
  ])('accepts %s', (value) => expect(validatePhone(value).valid).toBe(true))
  it.each([
    '41+41 766 36 00',
    '+0 123 456 789',
    '----1234567----',
    '12345',
    '+1234567890123456',
    '+41 (76 636 00 00',
    'call me',
  ])('rejects %s', (value) => expect(validatePhone(value).valid).toBe(false))
})

describe('validateURL', () => {
  it.each([
    'https://example.com',
    'http://www.example.org/path?x=1',
    'https://sub.example.co.uk',
  ])('accepts %s', (value) => expect(validateURL(value).valid).toBe(true))
  it.each([
    'https://.com',
    'https://example..com',
    'https:example.com',
    'ftp://example.com',
    'javascript:alert(1)',
    'example.com',
    'https://localhost',
  ])('rejects %s', (value) => expect(validateURL(value).valid).toBe(false))
})

describe('validateMIC (ISO 10383)', () => {
  it.each(['XETR', 'XPAR', '360T', '4AXE', 'xams'])('accepts %s', (value) =>
    expect(validateMIC(value).valid).toBe(true)
  )
  it.each(['XET', 'XETRA', 'XE-R', ''])('rejects %s', (value) =>
    expect(validateMIC(value).valid).toBe(false)
  )
})

describe('validateDTI (ISO 24165)', () => {
  it.each(['4H95J0R2X', 'X9J9K872S', 'hwgl1c2ck'])('accepts %s', (value) =>
    expect(validateDTI(value).valid).toBe(true)
  )
  it.each(['BTC', 'A', 'X'.repeat(20), '4H95J0R2', '4H95J0R2X1', '4H95-0R2X'])(
    'rejects %s',
    (value) => expect(validateDTI(value).valid).toBe(false)
  )
})

describe('number validators', () => {
  it('rejects non-finite values', () => {
    for (const validator of [
      validatePositiveNumber,
      validateNonNegativeNumber,
      validatePercentage,
    ]) {
      expect(validator(Number.NaN).valid).toBe(false)
      expect(validator(Number.POSITIVE_INFINITY).valid).toBe(false)
      expect(validator(null).valid).toBe(false)
    }
  })

  it('distinguishes positive and non-negative', () => {
    expect(validatePositiveNumber(0).valid).toBe(false)
    expect(validatePositiveNumber(0.01).valid).toBe(true)
    expect(validateNonNegativeNumber(0).valid).toBe(true)
    expect(validateNonNegativeNumber(-1).valid).toBe(false)
  })

  it('checks percentage bounds', () => {
    expect(validatePercentage(0).valid).toBe(true)
    expect(validatePercentage(100).valid).toBe(true)
    expect(validatePercentage(100.01).valid).toBe(false)
    expect(validatePercentage(-0.5).valid).toBe(false)
  })

  it('checks integers and ranges (A.10: 0 to 999)', () => {
    expect(validateInteger(0, 0, 999).valid).toBe(true)
    expect(validateInteger(999, 0, 999).valid).toBe(true)
    expect(validateInteger(1000, 0, 999).valid).toBe(false)
    expect(validateInteger(1.5, 0, 999).valid).toBe(false)
    expect(validateInteger(1000, 0, 999).error).toBe(
      'Value must be between 0 and 999'
    )
  })

  it('has no implicit upper bound and words the failing bound (E.12, G.5)', () => {
    // Token supplies above 2^53 exist and are exact doubles when typed.
    expect(validateInteger(4.2e17).valid).toBe(true)
    expect(validateInteger(1e18).valid).toBe(true)
    expect(validateInteger(-1).error).toBe('Value must be at least 0')
    expect(validateInteger(1001, Number.NEGATIVE_INFINITY, 1000).error).toBe(
      'Value must be at most 1,000'
    )
  })
})
