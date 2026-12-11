'use client'

import { type ReactNode, useState } from 'react'

import { AlertCircle, Check, Circle } from 'lucide-react'

import { Label } from '@/components/ui/label'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/** DOM ids FormField derives from a field id. */
export interface FieldIds {
  labelId: string
  hintId: string
  errorId: string
}

export function getFieldIds(fieldId: string): FieldIds {
  return {
    labelId: `${fieldId}-label`,
    hintId: `${fieldId}-hint`,
    errorId: `${fieldId}-error`,
  }
}

/**
 * Props FormField hands to the control it wraps (render-prop children).
 * Spread them on the focusable element that carries the value.
 *
 * `aria-required` is only set for `labelMode="label"`; group controls
 * (radiogroup, checkbox group) receive `required` separately because
 * `aria-required` is not allowed on every role.
 */
export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  'aria-required'?: true
  'aria-labelledby'?: string
}

interface FormFieldProps {
  label: string
  fieldId: string
  required?: boolean
  hint?: string
  error?: string
  isFilled?: boolean
  /**
   * `label` (default): renders a <label for={fieldId}>.
   * `group`: renders the label as text with id `${fieldId}-label`, for
   * controls made of several inputs (radio group, checkbox list) that
   * reference it through `aria-labelledby`.
   */
  labelMode?: 'label' | 'group'
  children: ReactNode | ((control: FieldControlProps) => ReactNode)
  className?: string
}

function getStatusText(
  error: string | undefined,
  isFilled: boolean,
  required: boolean
): string {
  if (error) return 'Error'
  if (isFilled) return 'Completed'
  return required ? 'Required, not completed' : 'Optional, not completed'
}

/**
 * Text for the polite screen-reader announcer. An error is announced when it
 * appears on a field that had none; while an error stays visible its text may
 * change on every keystroke (e.g. a character count) without being announced
 * again. Errors present at mount are not announced. The current text is
 * always available through aria-describedby.
 */
function useErrorAnnouncement(error: string | undefined): string {
  const [state, setState] = useState<{
    previous: string | undefined
    announced: string
  }>({ previous: error, announced: '' })

  if (state.previous !== error) {
    setState({
      previous: error,
      announced:
        error && !state.previous ? error : error ? state.announced : '',
    })
  }

  return state.announced
}

export function FormField({
  label,
  fieldId,
  required = false,
  hint,
  error,
  isFilled = false,
  labelMode = 'label',
  children,
  className,
}: FormFieldProps) {
  const { labelId, hintId, errorId } = getFieldIds(fieldId)
  const announced = useErrorAnnouncement(error)
  const statusText = getStatusText(error, isFilled, required)

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined

  const controlProps: FieldControlProps = {
    id: fieldId,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    'aria-required': required && labelMode === 'label' ? true : undefined,
    'aria-labelledby': labelMode === 'group' ? labelId : undefined,
  }

  const labelContent = (
    <>
      {label}
      {required && (
        <>
          {/* Primary text: danger red is under 4.5:1 as text on Clarity in
              Light; the glyph carries the meaning. */}
          <span aria-hidden="true" className="text-foreground font-semibold">
            *
          </span>
          {labelMode === 'group' && <span className="sr-only">(required)</span>}
        </>
      )}
    </>
  )

  // DS field label: Body Small, semibold, primary text (Label primitive).
  const labelClassName =
    'text-body-sm text-foreground flex items-center gap-1.5 font-semibold'

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-2">
        {labelMode === 'label' ? (
          <Label id={labelId} htmlFor={fieldId} className={labelClassName}>
            {labelContent}
          </Label>
        ) : (
          <span id={labelId} className={labelClassName}>
            {labelContent}
          </span>
        )}

        {/* Status indicator: a distinct icon per state (not colour alone),
            hover shows the text, and the same text is sr-only content for
            screen readers. The information is redundant with the asterisk,
            aria-required and the visible error, so the icon is intentionally
            not a tab stop. Icons use the status-dot tones, which keep 3:1 on
            the white card in Light. */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex" data-field-status>
              {error ? (
                <AlertCircle
                  aria-hidden="true"
                  className="text-destructive size-4"
                />
              ) : isFilled ? (
                <Check
                  aria-hidden="true"
                  className="text-status-dot-success size-4"
                  strokeWidth={2.5}
                />
              ) : required ? (
                <Circle
                  aria-hidden="true"
                  className="text-status-dot-warning size-3.5"
                  strokeWidth={2.5}
                />
              ) : (
                <Circle
                  aria-hidden="true"
                  className="text-muted-foreground size-3.5"
                />
              )}
              <span className="sr-only">Status: {statusText}</span>
            </span>
          </TooltipTrigger>
          <TooltipContent side="right">{statusText}</TooltipContent>
        </Tooltip>
      </div>

      {typeof children === 'function' ? children(controlProps) : children}

      {hint && (
        <p id={hintId} className="text-body-xs text-muted-foreground">
          {hint}
        </p>
      )}

      {error && (
        // Danger is not AA as text in Light: the icon carries the tone, the
        // message stays primary text.
        <p
          id={errorId}
          className="text-body-xs text-foreground flex items-start gap-1.5"
        >
          <AlertCircle
            aria-hidden="true"
            className="text-destructive mt-px size-3.5 shrink-0"
          />
          <span>{error}</span>
        </p>
      )}

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announced ? `${label}: ${announced}` : ''}
      </div>
    </div>
  )
}
