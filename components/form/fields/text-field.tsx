'use client'

import { Input } from '@/components/ui/input'
import { FormField } from './form-field'

interface TextFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  type?: 'text' | 'email' | 'tel' | 'url'
  maxLength?: number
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
  className,
}: TextFieldProps) {
  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={!!value && value.trim() !== ''}
      className={className}
    >
      <Input
        id={fieldId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="border-zinc-700 bg-zinc-800/50 text-white placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20"
      />
    </FormField>
  )
}

