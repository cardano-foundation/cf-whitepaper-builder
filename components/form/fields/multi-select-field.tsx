'use client'

import { useState } from 'react'

import { AlertCircle, X } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import { FormField } from './form-field'
import {
  type MultiSelectOption,
  filterMultiSelectOptions,
  normalizeMultiSelectValue,
  setMultiSelectCode,
} from './multi-select-value'

interface MultiSelectFieldProps {
  label: string
  fieldId: string
  value: string[]
  /**
   * Receives the selection de-duplicated and in the order of `options`,
   * followed by any unknown codes still present (until removed).
   */
  onChange: (value: string[]) => void
  options: readonly MultiSelectOption[] | MultiSelectOption[]
  required?: boolean
  hint?: string
  error?: string
  /** Show the filter box from this many options on. Defaults to 8. */
  filterThreshold?: number
  className?: string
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
  filterThreshold = 8,
  className,
}: MultiSelectFieldProps) {
  const [query, setQuery] = useState('')
  const current = Array.isArray(value) ? value : []
  const { valid, invalid } = normalizeMultiSelectValue(options, current)
  const selected = new Set(valid)
  const nameByCode = new Map(options.map((o) => [o.code, o.name]))
  const indexByCode = new Map(options.map((o, i) => [o.code, i]))
  const visible = filterMultiSelectOptions(options, query)
  const showFilter = options.length >= filterThreshold

  const invalidError =
    invalid.length > 0
      ? `${invalid.length === 1 ? 'One selected value is' : `${invalid.length} selected values are`} not in the list of options. Remove ${invalid.length === 1 ? 'it' : 'them'} to continue.`
      : undefined
  const shownError = invalidError ?? error

  const listId = `${fieldId}-options`
  const chipId = (code: string) =>
    `${fieldId}-chip-${code.replace(/[^A-Za-z0-9_-]/g, (c) => `_${c.charCodeAt(0).toString(16)}`)}`
  const optionId = (index: number) => `${fieldId}-option-${index}`

  const remove = (code: string, chipIndex: number, chips: string[]) => {
    onChange(setMultiSelectCode(options, current, code, false))
    // The chip disappears: move focus to the next chip, or to the list.
    const next = chips[chipIndex + 1] ?? chips[chipIndex - 1]
    requestAnimationFrame(() => {
      const target = next
        ? document.getElementById(chipId(next))
        : document.getElementById(fieldId)
      target?.focus()
    })
  }

  const chips = [...valid, ...invalid]

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={shownError}
      isFilled={valid.length > 0 && invalid.length === 0 && !shownError}
      labelMode="group"
      className={className}
    >
      {(control) => (
        <div className="space-y-2">
          {chips.length > 0 ? (
            <ul
              className="flex flex-wrap gap-1.5"
              aria-label={`Selected for ${label}`}
            >
              {chips.map((code, index) => {
                const known = nameByCode.has(code)
                const name = nameByCode.get(code) ?? `Unknown value: ${code}`
                return (
                  <li key={code}>
                    {/* DS Tag (sm) with a remove button. An unknown value
                        gets a danger border and icon; its text says what is
                        wrong, so the state is not colour-only. */}
                    <span
                      className={cn(
                        'text-body-xs text-foreground inline-flex min-h-7 max-w-full items-center gap-1 rounded-full border py-0.5 pr-0.5 pl-3',
                        known
                          ? 'border-border bg-tint-weak'
                          : 'border-destructive bg-page pl-2'
                      )}
                    >
                      {!known && (
                        <AlertCircle
                          aria-hidden="true"
                          className="text-destructive size-3.5 shrink-0"
                        />
                      )}
                      <span className="truncate">{name}</span>
                      <button
                        id={chipId(code)}
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => remove(code, index, chips)}
                        className="text-muted-foreground hover:bg-tint-strong hover:text-foreground ease-site inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-(--site-duration-fast) pointer-coarse:size-8"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-body-xs text-muted-foreground">
              Nothing selected
            </p>
          )}

          {showFilter && (
            <div>
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={`Filter options for ${label}`}
                aria-controls={listId}
                placeholder="Filter options"
                autoComplete="off"
              />
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {query.trim()
                  ? `${visible.length} of ${options.length} options shown`
                  : ''}
              </p>
            </div>
          )}

          <div
            id={control.id}
            role="group"
            aria-labelledby={control['aria-labelledby']}
            aria-describedby={control['aria-describedby']}
            // Focus target for "go to field" links and after removing the
            // last chip; Tab moves on to the checkboxes.
            tabIndex={-1}
            className={cn(
              'border-input bg-page focus-visible:border-ring max-h-64 overflow-y-auto rounded-md border p-1 focus-visible:outline-offset-0',
              shownError && 'border-destructive'
            )}
          >
            <ul id={listId} className="space-y-0.5">
              {visible.map((option) => {
                const index = indexByCode.get(option.code) ?? 0
                return (
                  <li key={option.code}>
                    <label
                      htmlFor={optionId(index)}
                      className="text-body-sm text-foreground hover:bg-tint-weak has-[:checked]:bg-tint-weak has-[:focus-visible]:bg-tint-strong flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 font-normal pointer-coarse:min-h-11"
                    >
                      <input
                        id={optionId(index)}
                        type="checkbox"
                        checked={selected.has(option.code)}
                        onChange={(e) =>
                          onChange(
                            setMultiSelectCode(
                              options,
                              current,
                              option.code,
                              e.target.checked
                            )
                          )
                        }
                        // Screen readers may not read the group's
                        // description when focus moves to an option.
                        aria-describedby={control['aria-describedby']}
                        aria-invalid={control['aria-invalid']}
                        className="accent-brand size-4 shrink-0 cursor-pointer dark:accent-(--ifm-color-primary)"
                      />
                      <span>{option.name}</span>
                    </label>
                  </li>
                )
              })}
              {visible.length === 0 && (
                <li className="text-body-sm text-muted-foreground px-2 py-1.5">
                  No options match &ldquo;{query.trim()}&rdquo;
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </FormField>
  )
}
