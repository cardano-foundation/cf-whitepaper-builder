'use client'

import { useCallback, useState } from 'react'

import { Mail } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { validateEmail } from '@/lib/validation/validators'

import { FormField } from './form-field'

interface EmailFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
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
  placeholder = 'email@example.com',
  className,
}: EmailFieldProps) {
  const [touched, setTouched] = useState(false)

  const handleBlur = useCallback(() => {
    setTouched(true)
  }, [])

  const handleChange = useCallback(
    (newValue: string) => {
      onChange(newValue.toLowerCase().trim())
    },
    [onChange]
  )

  // Only validate if the field has been touched and has a value
  const validationResult =
    touched && value ? validateEmail(value, required) : null
  const error =
    validationResult?.valid === false ? validationResult.error : undefined

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={
        !!value &&
        value.trim() !== '' &&
        (!touched || validationResult?.valid !== false)
      }
      className={className}
    >
      <div className="relative">
        <Mail className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <Input
          id={fieldId}
          type="email"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="pl-10"
          aria-invalid={!!error}
        />
      </div>
    </FormField>
  )
}
