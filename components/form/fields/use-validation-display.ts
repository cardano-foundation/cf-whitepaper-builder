import { useCallback, useState } from 'react'

/**
 * - `pristine`: nothing typed since mount. Errors on a loaded value show at
 *   once (a draft loaded with a bad email must not look valid).
 * - `editing`: the user started typing in this field and has not left it
 *   yet. Errors are held back so a half-typed value is not flagged.
 * - `touched`: the user left the field at least once. Errors update live.
 */
export type ValidationPhase = 'pristine' | 'editing' | 'touched'

export function nextPhaseOnChange(phase: ValidationPhase): ValidationPhase {
  return phase === 'pristine' ? 'editing' : phase
}

export function shouldShowValidation(phase: ValidationPhase): boolean {
  return phase !== 'editing'
}

/**
 * Shared timing for format validation (email, phone, LEI, URL, date,
 * number): shown immediately for loaded values, after the first blur while
 * the user is typing, and live from then on.
 */
export function useValidationDisplay() {
  const [phase, setPhase] = useState<ValidationPhase>('pristine')

  const markChanged = useCallback(() => {
    setPhase((current) => nextPhaseOnChange(current))
  }, [])

  const markBlurred = useCallback(() => {
    setPhase('touched')
  }, [])

  return {
    showValidation: shouldShowValidation(phase),
    markChanged,
    markBlurred,
  }
}
