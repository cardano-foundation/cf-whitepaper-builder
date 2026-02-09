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
        <div className="border-border bg-muted/5 dark:bg-muted/20 rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id={fieldId}
              checked={required || value === true}
              onCheckedChange={
                required
                  ? undefined
                  : (checked) => onChange(checked === true)
              }
              disabled={required}
              className="mt-1"
            />
            <Label
              htmlFor={fieldId}
              className={`text-sm leading-relaxed ${required ? 'text-foreground/70' : 'text-muted-foreground cursor-pointer'}`}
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
          />
          <Label
            htmlFor={fieldId}
            className="text-muted-foreground cursor-pointer text-sm"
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
        />
        <span className="text-muted-foreground text-sm">
          {value === null ? 'Not set' : value ? 'Yes' : 'No'}
        </span>
      </div>
    </FormField>
  )
}
