'use client'

import { type HTMLAttributes } from 'react'

import { Input } from '@/components/ui/input'
import { type ValidationResult, validateURL } from '@/lib/validation/validators'

import { FormField } from './form-field'
import { useValidationDisplay } from './use-validation-display'

interface TextFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  /** Error from the caller (e.g. a cross-field rule). Shown as given. */
  error?: string
  placeholder?: string
  /** `url` also validates the value with validateURL (http/https). */
  type?: 'text' | 'url'
  maxLength?: number
  /**
   * Format check for non-empty values. Its error follows the shared timing:
   * immediately for loaded values, after the first blur while typing.
   */
  validate?: (value: string) => ValidationResult
  autoComplete?: string
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  spellCheck?: boolean
  className?: string
}

export function TextField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder,
  type = 'text',
  maxLength,
  validate,
  autoComplete,
  inputMode,
  spellCheck,
  className,
}: TextFieldProps) {
  const { showValidation, markChanged, markBlurred } = useValidationDisplay()

  const validator = validate ?? (type === 'url' ? validateURL : undefined)
  const text = value ?? ''
  const trimmed = text.trim()
  const result = validator && trimmed !== '' ? validator(trimmed) : null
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
      isFilled={trimmed !== '' && !shownError && result?.valid !== false}
      className={className}
    >
      {(control) => (
        <Input
          {...control}
          type={type}
          value={text}
          onChange={(e) => {
            markChanged()
            onChange(e.target.value)
          }}
          onBlur={markBlurred}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete ?? (type === 'url' ? 'url' : undefined)}
          inputMode={inputMode ?? (type === 'url' ? 'url' : undefined)}
          spellCheck={spellCheck ?? (type === 'url' ? false : undefined)}
        />
      )}
    </FormField>
  )
}
