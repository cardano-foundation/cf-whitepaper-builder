'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormField } from './form-field'

interface SelectOption {
  code: string
  name: string
}

interface SelectFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  options: readonly SelectOption[] | SelectOption[]
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  className?: string
}

export function SelectField({
  label,
  fieldId,
  value,
  onChange,
  options,
  required = false,
  hint,
  error,
  placeholder = 'Select an option',
  className,
}: SelectFieldProps) {
  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={!!value}
      className={className}
    >
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={fieldId} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.code} value={option.code}>
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  )
}
