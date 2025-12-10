'use client'

import { Input } from '@/components/ui/input'
import { validateLEI } from '@/lib/validation/validators'

import { FormField } from './form-field'

interface LEIFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  className?: string
}

export function LEIField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  className,
}: LEIFieldProps) {
  const validation = value ? validateLEI(value) : null
  const error = validation && !validation.valid ? validation.error : undefined

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint || 'Legal Entity Identifier (20 alphanumeric characters)'}
      error={error}
      isFilled={!!value && value.trim() !== '' && !error}
      className={className}
    >
      <Input
        id={fieldId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        placeholder="e.g., 5493001KJTIIGC8Y1R12"
        maxLength={20}
        className="font-mono uppercase"
      />
    </FormField>
  )
}
