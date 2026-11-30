'use client'

import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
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
  /** Selected option code, or '' when nothing is selected. */
  value: string
  onChange: (value: string) => void
  options: readonly SelectOption[] | SelectOption[]
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  /**
   * Shows a "Clear" button while a value is selected, so an optional select
   * can be emptied again. Off by default; do not use it when the caller
   * substitutes a default for ''.
   */
  clearable?: boolean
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
  clearable,
  className,
}: SelectFieldProps) {
  const current = value ?? ''
  const isKnown = current === '' || options.some((o) => o.code === current)
  const unknownError = isKnown
    ? undefined
    : `"${current}" is not one of the available options. Choose another value.`
  const shownError = unknownError ?? error
  const showClear = clearable === true && current !== ''

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={shownError}
      isFilled={current !== '' && isKnown && !shownError}
      className={className}
    >
      {(control) => (
        <div className="flex items-center gap-2">
          {/* Radix Select supports typeahead: with the list focused or open,
              typing the first letters moves to the matching option. */}
          <Select value={current} onValueChange={onChange} required={required}>
            <SelectTrigger {...control} className="w-full min-w-0 flex-1">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {!isKnown && (
                <SelectItem value={current} disabled>
                  Unknown value: {current}
                </SelectItem>
              )}
              {options.map((option) => (
                <SelectItem key={option.code} value={option.code}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showClear && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground shrink-0"
              aria-label={`Clear ${label}`}
              onClick={() => {
                onChange('')
                // The button disappears; keep focus on the field.
                document.getElementById(fieldId)?.focus()
              }}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </FormField>
  )
}
