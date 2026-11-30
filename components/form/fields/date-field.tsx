'use client'

import { Input } from '@/components/ui/input'
import { validateDate } from '@/lib/validation/validators'

import { FormField } from './form-field'
import { useValidationDisplay } from './use-validation-display'

interface DateFieldProps {
  label: string
  fieldId: string
  /** ISO date, YYYY-MM-DD, or '' when empty. */
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  /** Error from the caller; a format or range error wins. */
  error?: string
  /** Earliest allowed date, YYYY-MM-DD (inclusive). */
  min?: string
  /** Latest allowed date, YYYY-MM-DD (inclusive). */
  max?: string
  className?: string
}

/**
 * Format and range check for a non-empty date value. Dates in YYYY-MM-DD
 * compare correctly as strings once the format is valid.
 */
export function getDateError(
  value: string,
  min?: string,
  max?: string
): string | undefined {
  if (value === '') return undefined
  const result = validateDate(value)
  if (!result.valid) return result.error ?? 'Enter a valid date'
  if (min && value < min) return `Enter a date on or after ${min}`
  if (max && value > max) return `Enter a date on or before ${max}`
  return undefined
}

export function DateField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  min,
  max,
  className,
}: DateFieldProps) {
  const { showValidation, markChanged, markBlurred } = useValidationDisplay()
  const text = value ?? ''

  const dateError = getDateError(text.trim(), min, max)
  const shownError = (showValidation ? dateError : undefined) ?? error

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      // Native date inputs show the browser's locale order, so no format is
      // promised here.
      hint={hint || 'Enter the date or use the date picker.'}
      error={shownError}
      isFilled={text !== '' && !dateError && !shownError}
      className={className}
    >
      {(control) => (
        <Input
          {...control}
          type="date"
          value={text}
          min={min}
          max={max}
          onChange={(e) => {
            markChanged()
            onChange(e.target.value)
          }}
          onBlur={markBlurred}
        />
      )}
    </FormField>
  )
}
