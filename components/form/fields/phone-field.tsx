'use client'

import { Phone } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { validatePhone } from '@/lib/validation/validators'

import { FormField } from './form-field'
import { useValidationDisplay } from './use-validation-display'

interface PhoneFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  /** Error from the caller; a format error from validatePhone wins. */
  error?: string
  placeholder?: string
  className?: string
}

/** Characters a phone number may contain while typing. */
export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^\d\s\-+()]/g, '')
}

export function PhoneField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder = '+1 234 567 8900',
  className,
}: PhoneFieldProps) {
  const { showValidation, markChanged, markBlurred } = useValidationDisplay()
  const text = value ?? ''

  const result = text.trim() !== '' ? validatePhone(text, false) : null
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
          <Phone
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          />
          <Input
            {...control}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={text}
            onChange={(e) => {
              markChanged()
              onChange(sanitizePhoneInput(e.target.value))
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
