import { describe, expect, it } from 'vitest'

import {
  FEEDBACK_LIMITS,
  isValidFeedbackEmail,
  messageLengthError,
  validateFeedback,
} from './schema'

const valid = { type: 'bug', message: 'The export button does nothing.' }

describe('validateFeedback', () => {
  it('accepts a minimal valid payload', () => {
    expect(validateFeedback(valid)).toEqual({
      ok: true,
      value: { type: 'bug', message: 'The export button does nothing.' },
      honeypot: false,
    })
  })

  it('normalises and keeps optional fields', () => {
    const result = validateFeedback({
      ...valid,
      name: '  Ada \n Lovelace ',
      email: ' ada@example.org ',
      message: '  line one\r\nline two\u0001  ',
      website: '',
    })
    expect(result).toEqual({
      ok: true,
      value: {
        type: 'bug',
        name: 'Ada Lovelace',
        email: 'ada@example.org',
        message: 'line one\nline two',
      },
      honeypot: false,
    })
  })

  it('drops empty optional fields', () => {
    const result = validateFeedback({ ...valid, name: '   ', email: '' })
    expect(result.ok && result.value).toEqual({
      type: 'bug',
      message: valid.message,
    })
  })

  it('flags a filled honeypot', () => {
    const result = validateFeedback({ ...valid, website: 'http://spam' })
    expect(result.ok && result.honeypot).toBe(true)
  })

  it.each([
    ['null', null],
    ['array', [valid]],
    ['string', 'hello'],
    ['number', 1],
    ['unknown key', { ...valid, extra: 'x' }],
    ['prototype key', { ...valid, __proto__x: 1 }],
    ['missing type', { message: valid.message }],
    ['bad type', { ...valid, type: 'praise' }],
    ['number message', { ...valid, message: 12345 }],
    ['object message', { ...valid, message: { trim: 1 } }],
    ['array message', { ...valid, message: ['a'] }],
    ['short message', { ...valid, message: 'too short' }],
    ['whitespace message', { ...valid, message: '      \n         ' }],
    ['long message', { ...valid, message: 'x'.repeat(4001) }],
    ['object name', { ...valid, name: { a: 1 } }],
    ['long name', { ...valid, name: 'n'.repeat(101) }],
    ['bad email', { ...valid, email: 'not-an-email' }],
    [
      'markdown email',
      { ...valid, email: '![px](https://evil.example/t.gif)' },
    ],
    ['long email', { ...valid, email: `${'a'.repeat(250)}@b.co` }],
    ['number honeypot', { ...valid, website: 1 }],
  ])('rejects %s', (_label, input) => {
    expect(validateFeedback(input).ok).toBe(false)
  })

  it('accepts exactly the maximum lengths', () => {
    const result = validateFeedback({
      ...valid,
      name: 'n'.repeat(FEEDBACK_LIMITS.nameMax),
      message: 'm'.repeat(FEEDBACK_LIMITS.messageMax),
    })
    expect(result.ok).toBe(true)
  })

  it('reports the failing field', () => {
    expect(validateFeedback({ ...valid, email: 'x' })).toMatchObject({
      ok: false,
      field: 'email',
    })
  })
})

describe('helpers', () => {
  it('isValidFeedbackEmail', () => {
    expect(isValidFeedbackEmail('a@b.co')).toBe(true)
    expect(isValidFeedbackEmail('first.last+tag@sub.example.org')).toBe(true)
    expect(isValidFeedbackEmail('a@b')).toBe(false)
    expect(isValidFeedbackEmail('a b@c.de')).toBe(false)
    expect(isValidFeedbackEmail('a@@c.de')).toBe(false)
    expect(isValidFeedbackEmail('<a@c.de>')).toBe(false)
    expect(isValidFeedbackEmail('a@c..de')).toBe(false)
  })

  it('messageLengthError', () => {
    expect(messageLengthError('x'.repeat(10))).toBeNull()
    expect(messageLengthError('x'.repeat(9))).toMatch(/at least 10/)
    expect(messageLengthError('x'.repeat(4001))).toMatch(/under 4000/)
  })
})
