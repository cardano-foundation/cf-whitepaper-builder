'use client'

import { Textarea } from '@/components/ui/textarea'

import { FormField } from './form-field'

interface TextBlockFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  rows?: number
  maxLength?: number
  className?: string
}

export function TextBlockField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder,
  rows = 4,
  maxLength,
  className,
}: TextBlockFieldProps) {
  const text = value ?? ''

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={text.trim() !== '' && !error}
      className={className}
    >
      {(control) => (
        <Textarea
          {...control}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
        />
      )}
    </FormField>
  )
}
