'use client'

import { Input } from '@/components/ui/input'

import { FormField } from './form-field'

interface DateFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  error?: string
  className?: string
}

export function DateField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  className,
}: DateFieldProps) {
  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint || 'Format: YYYY-MM-DD'}
      error={error}
      isFilled={!!value}
      className={className}
    >
      <Input
        id={fieldId}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-zinc-700 bg-zinc-800/50 text-white focus:border-cyan-500 focus:ring-cyan-500/20 [&::-webkit-calendar-picker-indicator]:invert"
      />
    </FormField>
  )
}
