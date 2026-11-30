import { describe, expect, it } from 'vitest'

import { FEEDBACK_LIMITS, messageLengthError, validateFeedback } from './schema'

const valid = { type: 'bug', message: 'The export button does nothing.' }

describe('validateFeedback', () => {
  it('accepts a minimal valid payload', () => {
    expect(validateFeedback(valid)).toEqual({
      ok: true,
      value: { type: 'bug', message: 'The export button does nothing.' },
      honeypot: false,
    })
  })

  it('normalises the message', () => {
    const result = validateFeedback({
      ...valid,
      message: '  line one\r\nline two\u0001  ',
      website: '',
    })
    expect(result).toEqual({
      ok: true,
      value: { type: 'bug', message: 'line one\nline two' },
      honeypot: false,
    })
  })

  it.each([
    ['strings', { name: 'Ada Lovelace', email: 'ada@example.org' }],
    ['empty strings', { name: '', email: '' }],
    ['non-strings', { name: { a: 1 }, email: 42 }],
  ])(
    'discards a name and an e-mail sent by an older form (%s)',
    (_label, legacy) => {
      const result = validateFeedback({ ...valid, ...legacy })
      expect(result).toEqual({
        ok: true,
        value: { type: 'bug', message: valid.message },
        honeypot: false,
      })
    }
  )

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
    ['number honeypot', { ...valid, website: 1 }],
  ])('rejects %s', (_label, input) => {
    expect(validateFeedback(input).ok).toBe(false)
  })

  it('accepts exactly the maximum length', () => {
    const result = validateFeedback({
      ...valid,
      message: 'm'.repeat(FEEDBACK_LIMITS.messageMax),
    })
    expect(result.ok).toBe(true)
  })

  it('reports the failing field', () => {
    expect(validateFeedback({ ...valid, message: 'x' })).toMatchObject({
      ok: false,
      field: 'message',
    })
    expect(validateFeedback({ ...valid, type: 'x' })).toMatchObject({
      ok: false,
      field: 'type',
    })
  })
})

describe('helpers', () => {
  it('messageLengthError', () => {
    expect(messageLengthError('x'.repeat(10))).toBeNull()
    expect(messageLengthError('x'.repeat(9))).toMatch(/at least 10/)
    expect(messageLengthError('x'.repeat(4001))).toMatch(/under 4000/)
  })
})
