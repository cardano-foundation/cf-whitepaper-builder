import { describe, expect, it } from 'vitest'

import {
  nextPhaseOnChange,
  shouldShowValidation,
} from './use-validation-display'

describe('validation display timing', () => {
  it('shows errors for loaded values before any interaction', () => {
    expect(shouldShowValidation('pristine')).toBe(true)
  })

  it('holds errors back while the first edit is in progress', () => {
    const phase = nextPhaseOnChange('pristine')
    expect(phase).toBe('editing')
    expect(shouldShowValidation(phase)).toBe(false)
  })

  it('updates live after the first blur', () => {
    expect(nextPhaseOnChange('touched')).toBe('touched')
    expect(shouldShowValidation('touched')).toBe(true)
  })
})
