'use client'

import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FormField } from './form-field'

interface BooleanFieldProps {
  label: string
  fieldId: string
  value: boolean | null
  onChange: (value: boolean) => void
  required?: boolean
  hint?: string
  error?: string
  fixedText?: string
  variant?: 'switch' | 'checkbox'
  className?: string
}

export function BooleanField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  fixedText,
  variant = 'switch',
  className,
}: BooleanFieldProps) {
  // If there's fixed text (booleanTrue type), show it with a checkbox
  if (fixedText) {
    return (
      <FormField
        label={label}
        fieldId={fieldId}
        required={required}
        hint={hint}
        error={error}
        isFilled={value === true}
        className={className}
      >
        <div className="rounded-lg border border-zinc-700 bg-zinc-800/30 p-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id={fieldId}
              checked={value === true}
              onCheckedChange={(checked) => onChange(checked === true)}
              className="mt-1 border-zinc-600 data-[state=checked]:border-cyan-500 data-[state=checked]:bg-cyan-500"
            />
            <Label
              htmlFor={fieldId}
              className="cursor-pointer text-sm leading-relaxed text-zinc-300"
            >
              {fixedText}
            </Label>
          </div>
        </div>
      </FormField>
    )
  }

  // Regular boolean field
  if (variant === 'checkbox') {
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
        <div className="flex items-center gap-2">
          <Checkbox
            id={fieldId}
            checked={value === true}
            onCheckedChange={(checked) => onChange(checked === true)}
            className="border-zinc-600 data-[state=checked]:border-cyan-500 data-[state=checked]:bg-cyan-500"
          />
          <Label
            htmlFor={fieldId}
            className="cursor-pointer text-sm text-zinc-300"
          >
            Yes
          </Label>
        </div>
      </FormField>
    )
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
      <div className="flex items-center gap-3">
        <Switch
          id={fieldId}
          checked={value === true}
          onCheckedChange={onChange}
          className="data-[state=checked]:bg-cyan-500"
        />
        <span className="text-sm text-zinc-400">
          {value === null ? 'Not set' : value ? 'Yes' : 'No'}
        </span>
      </div>
    </FormField>
  )
}

