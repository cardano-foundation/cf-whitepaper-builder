import { describe, expect, it } from 'vitest'

import { applyMarkdownAction } from './markdown-actions'

const BOLD = {
  type: 'wrap',
  before: '**',
  after: '**',
  placeholder: 'text',
} as const

describe('applyMarkdownAction', () => {
  it('wraps the selection and keeps it selected', () => {
    const result = applyMarkdownAction('make this bold', 5, 9, BOLD)
    expect(result.text).toBe('make **this** bold')
    expect(result.text.slice(result.selectionStart, result.selectionEnd)).toBe(
      'this'
    )
  })

  it('inserts a selected placeholder without a selection', () => {
    const result = applyMarkdownAction('', 0, 0, BOLD)
    expect(result.text).toBe('**text**')
    expect(result.text.slice(result.selectionStart, result.selectionEnd)).toBe(
      'text'
    )
  })

  it('prefixes the current line', () => {
    const result = applyMarkdownAction('one\ntwo', 5, 5, {
      type: 'line-prefix',
      prefix: '## ',
    })
    expect(result.text).toBe('one\n## two')
    expect(result.selectionStart).toBe(8)
  })

  it('prefixes every selected line and numbers ordered lists', () => {
    const text = 'a\nb\nc'
    expect(
      applyMarkdownAction(text, 0, text.length, {
        type: 'line-prefix',
        prefix: '- ',
      }).text
    ).toBe('- a\n- b\n- c')
    expect(
      applyMarkdownAction(text, 0, text.length, {
        type: 'line-prefix',
        prefix: '1. ',
        numbered: true,
      }).text
    ).toBe('1. a\n2. b\n3. c')
  })

  it('does not prefix the line after a trailing newline in the selection', () => {
    expect(
      applyMarkdownAction('a\nb', 0, 2, { type: 'line-prefix', prefix: '- ' })
        .text
    ).toBe('- a\nb')
  })

  it('builds a link with the url selected', () => {
    const result = applyMarkdownAction('see docs', 4, 8, { type: 'link' })
    expect(result.text).toBe('see [docs](url)')
    expect(result.text.slice(result.selectionStart, result.selectionEnd)).toBe(
      'url'
    )
  })

  it('clamps out-of-range selections', () => {
    expect(applyMarkdownAction('ab', 10, 20, BOLD).text).toBe('ab**text**')
  })
})
