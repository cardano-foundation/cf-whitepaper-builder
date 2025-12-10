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
  className,
}: TextBlockFieldProps) {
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
      <Textarea
        id={fieldId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="border-zinc-700 bg-zinc-800/50 text-white placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20"
      />
    </FormField>
  )
}

