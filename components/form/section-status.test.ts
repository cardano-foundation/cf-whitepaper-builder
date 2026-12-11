import { describe, expect, it } from 'vitest'

import { completionText, completionTone } from './section-status'

describe('completionTone', () => {
  it('is neutral before any required field is filled', () => {
    expect(completionTone({ filled: 0, total: 5 })).toBe('neutral')
  })

  it('is warning while a section is partly filled', () => {
    expect(completionTone({ filled: 2, total: 5 })).toBe('warning')
  })

  it('is success once every required field is filled', () => {
    expect(completionTone({ filled: 5, total: 5 })).toBe('success')
  })

  it('treats a section without required fields as complete', () => {
    expect(completionTone({ filled: 0, total: 0 })).toBe('success')
  })
})

describe('completionText', () => {
  it('states the counts in words', () => {
    expect(completionText({ filled: 3, total: 18 })).toBe(
      '3 of 18 required fields completed'
    )
  })
})
