'use client'

import { Mail } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { validateEmail } from '@/lib/validation/validators'

import { FormField } from './form-field'
import { useValidationDisplay } from './use-validation-display'

interface EmailFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  /** Error from the caller; a format error from validateEmail wins. */
  error?: string
  placeholder?: string
  className?: string
}

export function EmailField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder = 'name@example.com',
  className,
}: EmailFieldProps) {
  const { showValidation, markChanged, markBlurred } = useValidationDisplay()
  const text = value ?? ''

  // Emptiness is reported by completion/export checks, not as a format error.
  const result = text.trim() !== '' ? validateEmail(text, false) : null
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
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          />
          <Input
            {...control}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            value={text}
            onChange={(e) => {
              markChanged()
              onChange(e.target.value.trim().toLowerCase())
            }}
            onBlur={markBlurred}
            placeholder={placeholder}
            className="pl-10"
          />
        </div>
      )}
    </FormField>
  )
}
