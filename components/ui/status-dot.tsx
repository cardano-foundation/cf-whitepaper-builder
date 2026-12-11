import * as React from 'react'

import { cn } from '@/lib/utils'

export type StatusTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral'

// Dot next to a visible label: 8px circle in the status colour. The label
// stays primary text (status colours fail 4.5:1 as text in Light).
const DOT: Record<StatusTone, string> = {
  info: 'size-2 rounded-full bg-status-info',
  success: 'size-2 rounded-full bg-status-success',
  warning: 'size-2 rounded-full bg-status-warning',
  danger: 'size-2 rounded-full bg-status-danger',
  neutral: 'size-2 rounded-full bg-status-neutral',
}

// Dot without a visible label: each tone gets its own shape in the same 8px
// box (circle, square, diamond, ring) in the darker status-dot tokens, so the
// tone is not carried by colour alone.
const SHAPED: Record<StatusTone, string> = {
  info: 'size-2 rounded-full bg-status-dot-info',
  success: 'size-2 rounded-[2px] bg-status-dot-success',
  warning: 'm-[0.5px] size-[7px] rotate-45 rounded-[1px] bg-status-dot-warning',
  danger: 'size-2 rounded-full bg-status-danger',
  neutral:
    'size-2 rounded-full border-[1.5px] border-status-dot-neutral bg-transparent',
}

type StatusDotProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  tone: StatusTone
  // 'shaped' when the dot is shown without a text label next to it.
  shape?: 'dot' | 'shaped'
}

/** Decorative status dot (aria-hidden): always pair it with text. */
function StatusDot({
  tone,
  shape = 'dot',
  className,
  ...props
}: StatusDotProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="status-dot"
      data-tone={tone}
      className={cn(
        'inline-block shrink-0',
        shape === 'shaped' ? SHAPED[tone] : DOT[tone],
        className
      )}
      {...props}
    />
  )
}

type StatusPillProps = React.ComponentProps<'span'> & {
  tone: StatusTone
  // default: DS Tag/Status, 35px. sm: 24px for dense rows.
  size?: 'default' | 'sm'
}

/**
 * DS Tag / Status: page-surface pill, hairline border, status dot and a
 * primary-text label.
 */
function StatusPill({
  tone,
  size = 'default',
  className,
  children,
  ...props
}: StatusPillProps) {
  return (
    <span
      data-slot="status-pill"
      data-tone={tone}
      className={cn(
        'border-border bg-page text-foreground inline-flex shrink-0 items-center rounded-full border font-normal whitespace-nowrap',
        size === 'default' && 'text-body-sm min-h-[35px] gap-2 pr-3.5 pl-3',
        size === 'sm' && 'text-body-xs min-h-6 gap-1.5 px-2.5',
        className
      )}
      {...props}
    >
      <StatusDot tone={tone} />
      {children}
    </span>
  )
}

export { StatusDot, StatusPill }
export type { StatusDotProps, StatusPillProps }
