'use client'

import { Check, ChevronsUpDown } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { TokenOption } from '@/lib/types/token'

import { FormField } from './form-field'

interface MultiSelectFieldProps {
  label: string
  fieldId: string
  value: string[]
  onChange: (value: string[]) => void
  options: readonly TokenOption[] | TokenOption[]
  required?: boolean
  hint?: string
  error?: string
}

export function MultiSelectField({
  label,
  fieldId,
  value,
  onChange,
  options,
  required = false,
  hint,
  error,
}: MultiSelectFieldProps) {
  const validCodes = new Set(options.map((option) => option.code))
  const validValue = Array.from(
    new Set(value.filter((code) => validCodes.has(code)))
  )
  const invalidValue = Array.from(
    new Set(value.filter((code) => !validCodes.has(code)))
  )
  const selectedNames = options
    .filter((option) => validValue.includes(option.code))
    .map((option) => option.name)
  const summary =
    invalidValue.length > 0
      ? `${selectedNames.length} selected · ${invalidValue.length} invalid`
      : selectedNames.length === 0
        ? 'Select one or more values'
        : selectedNames.length <= 2
          ? selectedNames.join(', ')
          : `${selectedNames.length} values selected`

  const toggle = (code: string, checked: boolean) => {
    onChange(
      checked
        ? [...validValue.filter((selected) => selected !== code), code]
        : validValue.filter((selected) => selected !== code)
    )
  }

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={validValue.length > 0 && invalidValue.length === 0}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            id={fieldId}
            variant="outline"
            className="w-full justify-between font-normal"
          >
            <span className="truncate text-left">{summary}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-72 w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
        >
          {invalidValue.map((code) => (
            <DropdownMenuCheckboxItem
              key={`invalid-${code}`}
              checked
              className="text-destructive"
              onCheckedChange={(checked) => {
                if (checked !== true) {
                  onChange(value.filter((selected) => selected !== code))
                }
              }}
              onSelect={(event) => event.preventDefault()}
            >
              <span className="truncate" title={code}>
                Unknown value: {code}
              </span>
            </DropdownMenuCheckboxItem>
          ))}
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.code}
              checked={validValue.includes(option.code)}
              onCheckedChange={(checked) =>
                toggle(option.code, checked === true)
              }
              onSelect={(event) => event.preventDefault()}
            >
              <Check className="mr-2 h-3.5 w-3.5 opacity-0" />
              {option.name}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </FormField>
  )
}
