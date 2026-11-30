import { describe, expect, it } from 'vitest'

import {
  canonicalMultiSelectValue,
  filterMultiSelectOptions,
  normalizeMultiSelectValue,
  setMultiSelectCode,
} from './multi-select-value'

const OPTIONS = [
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DE', name: 'Germany' },
] as const

describe('normalizeMultiSelectValue', () => {
  it('orders known codes like the options and de-duplicates', () => {
    expect(normalizeMultiSelectValue(OPTIONS, ['DE', 'AT', 'DE'])).toEqual({
      valid: ['AT', 'DE'],
      invalid: [],
    })
  })

  it('separates unknown codes, de-duplicated, in original order', () => {
    expect(
      normalizeMultiSelectValue(OPTIONS, ['XX', 'BE', 'YY', 'XX'])
    ).toEqual({ valid: ['BE'], invalid: ['XX', 'YY'] })
  })
})

describe('setMultiSelectCode', () => {
  it('emits options order, never click order', () => {
    let value: string[] = []
    value = setMultiSelectCode(OPTIONS, value, 'DE', true)
    value = setMultiSelectCode(OPTIONS, value, 'AT', true)
    value = setMultiSelectCode(OPTIONS, value, 'CZ', true)
    expect(value).toEqual(['AT', 'CZ', 'DE'])
  })

  it('does not duplicate a code checked twice', () => {
    expect(setMultiSelectCode(OPTIONS, ['AT'], 'AT', true)).toEqual(['AT'])
  })

  it('removes a code and keeps the rest canonical', () => {
    expect(
      setMultiSelectCode(OPTIONS, ['DE', 'AT', 'BE'], 'AT', false)
    ).toEqual(['BE', 'DE'])
  })

  it('keeps unknown codes until they are removed explicitly', () => {
    expect(setMultiSelectCode(OPTIONS, ['XX', 'DE'], 'AT', true)).toEqual([
      'AT',
      'DE',
      'XX',
    ])
    expect(setMultiSelectCode(OPTIONS, ['XX', 'DE'], 'XX', false)).toEqual([
      'DE',
    ])
  })
})

describe('canonicalMultiSelectValue', () => {
  it('is idempotent', () => {
    const once = canonicalMultiSelectValue(OPTIONS, ['DE', 'XX', 'AT', 'DE'])
    expect(once).toEqual(['AT', 'DE', 'XX'])
    expect(canonicalMultiSelectValue(OPTIONS, once)).toEqual(once)
  })
})

describe('filterMultiSelectOptions', () => {
  it('matches name or code, ignoring case and accents', () => {
    const options = [
      { code: 'CI', name: "C\u00f4te d'Ivoire" },
      { code: 'DE', name: 'Germany' },
    ]
    expect(filterMultiSelectOptions(options, 'cote')).toEqual([options[0]])
    expect(filterMultiSelectOptions(options, 'de')).toEqual([options[1]])
    expect(filterMultiSelectOptions(options, '  ')).toEqual(options)
  })
})
