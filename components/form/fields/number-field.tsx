'use client'

import { Input } from '@/components/ui/input'
import { FormField } from './form-field'

interface NumberFieldProps {
  label: string
  fieldId: string
  value: number | null
  onChange: (value: number | null) => void
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  unit?: string
  min?: number
  max?: number
  step?: number
  isInteger?: boolean
  className?: string
}

export function NumberField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder,
  unit,
  min,
  max,
  step = 1,
  isInteger = false,
  className,
}: NumberFieldProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val === '') {
      onChange(null)
      return
    }
    const num = isInteger ? parseInt(val, 10) : parseFloat(val)
    if (!isNaN(num)) {
      onChange(num)
    }
  }

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={value !== null}
      className={className}
    >
      <div className="relative">
        <Input
          id={fieldId}
          type="number"
          value={value ?? ''}
          onChange={handleChange}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          className="border-zinc-700 bg-zinc-800/50 pr-12 text-white placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
            {unit}
          </span>
        )}
      </div>
    </FormField>
  )
}

