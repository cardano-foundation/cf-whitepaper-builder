'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

import { FormField } from './form-field'

interface BooleanFieldProps {
  label: string
  fieldId: string
  /** null (or undefined) = not answered yet: neither Yes nor No selected. */
  value: boolean | null | undefined
  onChange: (value: boolean) => void
  required?: boolean
  hint?: string
  error?: string
  /**
   * Mandatory statement text (booleanTrue fields). Renders a checkbox; when
   * `required`, it is shown as checked and cannot be unticked. It is
   * read-only rather than disabled, so it stays focusable and the statement
   * keeps full text contrast.
   */
  fixedText?: string
  /**
   * `radio` (default): Yes / No radio group.
   * `checkbox`: a single "Yes" checkbox (unticked = false).
   * `switch`: deprecated alias of `radio`, kept for existing callers (a
   * switch cannot show the unanswered state).
   */
  variant?: 'radio' | 'switch' | 'checkbox'
  yesLabel?: string
  noLabel?: string
  className?: string
}

const OPTION_CLASS =
  'border-input dark:bg-input/30 has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:text-foreground has-[:focus-visible]:border-ring has-[:focus-visible]:ring-ring/50 relative inline-flex min-h-9 min-w-20 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] select-none has-[:focus-visible]:ring-[3px] pointer-coarse:min-h-11'

export function BooleanField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  fixedText,
  variant = 'radio',
  yesLabel = 'Yes',
  noLabel = 'No',
  className,
}: BooleanFieldProps) {
  const current = value ?? null

  // Mandatory statement (booleanTrue type): checkbox next to the text.
  if (fixedText) {
    const checked = required || current === true
    return (
      <FormField
        label={label}
        fieldId={fieldId}
        required={required}
        hint={hint}
        error={error}
        isFilled={checked}
        className={className}
      >
        {(control) => (
          <div className="border-border bg-muted/5 dark:bg-muted/20 rounded-lg border p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                {...control}
                checked={checked}
                onCheckedChange={
                  required ? undefined : (state) => onChange(state === true)
                }
                aria-readonly={required || undefined}
                className={cn('mt-1', required && 'cursor-default')}
              />
              <Label
                htmlFor={fieldId}
                className={cn(
                  'text-sm leading-relaxed font-normal',
                  required
                    ? 'text-foreground cursor-default'
                    : 'text-muted-foreground cursor-pointer'
                )}
              >
                {fixedText}
              </Label>
            </div>
          </div>
        )}
      </FormField>
    )
  }

  if (variant === 'checkbox') {
    const optionLabelId = `${fieldId}-option`
    return (
      <FormField
        label={label}
        fieldId={fieldId}
        required={required}
        hint={hint}
        error={error}
        isFilled={current !== null}
        className={className}
      >
        {(control) => (
          <div className="flex items-center gap-2">
            <Checkbox
              {...control}
              aria-labelledby={`${fieldId}-label ${optionLabelId}`}
              checked={current === true}
              onCheckedChange={(state) => onChange(state === true)}
            />
            <Label
              id={optionLabelId}
              htmlFor={fieldId}
              className="text-muted-foreground cursor-pointer text-sm font-normal"
            >
              {yesLabel}
            </Label>
          </div>
        )}
      </FormField>
    )
  }

  const choices: { label: string; value: boolean }[] = [
    { label: yesLabel, value: true },
    { label: noLabel, value: false },
  ]

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={current !== null}
      labelMode="group"
      className={className}
    >
      {(control) => (
        <div className="flex flex-wrap items-center gap-2">
          <div
            id={control.id}
            role="radiogroup"
            aria-labelledby={control['aria-labelledby']}
            aria-describedby={control['aria-describedby']}
            aria-invalid={control['aria-invalid']}
            aria-required={required || undefined}
            // Focus target for "go to field" links; Tab goes to the radios.
            tabIndex={-1}
            className="flex flex-wrap gap-2 outline-none"
          >
            {choices.map((choice) => (
              <label
                key={String(choice.value)}
                className={cn(
                  OPTION_CLASS,
                  error && 'border-destructive',
                  'text-muted-foreground'
                )}
              >
                <input
                  type="radio"
                  name={fieldId}
                  value={choice.value ? 'yes' : 'no'}
                  checked={current === choice.value}
                  onChange={() => onChange(choice.value)}
                  // Screen readers do not always read the group's
                  // description (hint, error) when focus moves to a radio.
                  // The invalid state stays on the radiogroup (ARIA 1.2).
                  aria-describedby={control['aria-describedby']}
                  className="accent-primary size-4 shrink-0 cursor-pointer outline-none"
                />
                {choice.label}
              </label>
            ))}
          </div>
          {current === null && (
            <span className="text-muted-foreground text-xs">Not answered</span>
          )}
        </div>
      )}
    </FormField>
  )
}
