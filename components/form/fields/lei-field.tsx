'use client'

import { Input } from '@/components/ui/input'
import { validateLEI } from '@/lib/validation/validators'

import { FormField } from './form-field'
import { useValidationDisplay } from './use-validation-display'

interface LEIFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  /** Error from the caller; a format error from validateLEI wins. */
  error?: string
  className?: string
}

/** Uppercases and drops whitespace, which is never part of an LEI. */
export function normalizeLEIInput(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase()
}

export function LEIField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint = 'Legal Entity Identifier: 20 letters and digits (ISO 17442)',
  error,
  className,
}: LEIFieldProps) {
  const { showValidation, markChanged, markBlurred } = useValidationDisplay()
  const text = value ?? ''

  const result = text.trim() !== '' ? validateLEI(text) : null
  const formatError =
    showValidation && result && !result.valid ? result.error : undefined
  const shownError = formatError ?? error

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={shownError}
      isFilled={text.trim() !== '' && result?.valid !== false && !shownError}
      className={className}
    >
      {(control) => (
        <Input
          {...control}
          type="text"
          value={text}
          onChange={(e) => {
            markChanged()
            onChange(normalizeLEIInput(e.target.value))
          }}
          onBlur={markBlurred}
          placeholder="e.g. 5493001KJTIIGC8Y1R12"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="font-mono uppercase"
        />
      )}
    </FormField>
  )
}
