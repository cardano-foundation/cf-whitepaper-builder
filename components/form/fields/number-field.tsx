'use client'

import { useState } from 'react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import { FormField } from './form-field'
import {
  type NumberInputOptions,
  formatNumberForInput,
  parseNumberInput,
} from './number-input'
import { useValidationDisplay } from './use-validation-display'

interface NumberFieldProps {
  label: string
  fieldId: string
  value: number | null
  /**
   * Called with the parsed number, or null when the input is empty or
   * invalid (the field then shows the reason). Invalid text is never
   * converted to a different number.
   */
  onChange: (value: number | null) => void
  required?: boolean
  hint?: string
  /** Error from the caller; a parse or range error wins. */
  error?: string
  placeholder?: string
  unit?: string
  min?: number
  max?: number
  /**
   * Defaults to false: MiCA quantities, prices, energy figures and
   * percentages are not negative. Pass true for fields that can be.
   */
  allowNegative?: boolean
  /** Only whole numbers. Same as `isInteger`. */
  integer?: boolean
  /** @deprecated Use `integer`. Kept for existing callers. */
  isInteger?: boolean
  /** Maximum decimal places for non-integer fields. */
  maxFractionDigits?: number
  /**
   * @deprecated Ignored. The field is a text input (no spinner), so there
   * is nothing to step; use `integer` or `maxFractionDigits`.
   */
  step?: number
  className?: string
}

interface DraftState {
  text: string
  /** Last value this field emitted (or received), to detect outside changes. */
  value: number | null
}

export function NumberField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder,
  unit,
  min,
  max,
  allowNegative = false,
  integer,
  isInteger,
  maxFractionDigits,
  className,
}: NumberFieldProps) {
  const options: NumberInputOptions = {
    integer: integer ?? isInteger ?? false,
    allowNegative,
    min,
    max,
    maxFractionDigits,
  }
  const current = value ?? null

  const { showValidation, markChanged, markBlurred } = useValidationDisplay()
  const [draft, setDraft] = useState<DraftState>(() => ({
    text: formatNumberForInput(current),
    value: current,
  }))

  // The value changed outside this input (draft loaded, reset): show it.
  if (!Object.is(draft.value, current)) {
    setDraft({ text: formatNumberForInput(current), value: current })
  }

  const parsed = parseNumberInput(draft.text, options)
  const parseError = parsed.kind === 'invalid' ? parsed.error : undefined
  const shownError = (showValidation ? parseError : undefined) ?? error

  const handleChange = (text: string) => {
    markChanged()
    const result = parseNumberInput(text, options)
    const next = result.kind === 'valid' ? result.value : null
    setDraft({ text, value: next })
    if (!Object.is(next, current)) onChange(next)
  }

  const handleBlur = () => {
    markBlurred()
    // Normalise accepted input ("1e9" -> "1000000000", "007" -> "7").
    if (parsed.kind === 'valid') {
      setDraft({ text: formatNumberForInput(parsed.value), value: current })
    }
  }

  const unitId = unit ? `${fieldId}-unit` : undefined
  // Mobile numeric keypads often have no minus key.
  const negativesAllowed = allowNegative || (min !== undefined && min < 0)
  const mode = negativesAllowed
    ? 'text'
    : options.integer
      ? 'numeric'
      : 'decimal'

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={shownError}
      isFilled={current !== null && !parseError && !shownError}
      className={className}
    >
      {(control) => (
        <div className="relative">
          <Input
            {...control}
            aria-describedby={
              [control['aria-describedby'], unitId].filter(Boolean).join(' ') ||
              undefined
            }
            type="text"
            inputMode={mode}
            autoComplete="off"
            spellCheck={false}
            value={draft.text}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            placeholder={placeholder}
            className={cn('tabular-nums', unit && 'pr-16')}
          />
          {unit && (
            <span
              id={unitId}
              className="text-muted-foreground text-body-sm pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
            >
              {unit}
            </span>
          )}
        </div>
      )}
    </FormField>
  )
}
