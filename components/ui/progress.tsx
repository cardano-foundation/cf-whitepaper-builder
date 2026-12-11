'use client'

import * as React from 'react'

import * as ProgressPrimitive from '@radix-ui/react-progress'

import { cn } from '@/lib/utils'

/**
 * DS progress segment: 6px pill track in the strong tint, brand fill (the
 * lighter primary in Dark, where Cardano Blue is too dark on Obsidian).
 * Pass an accessible name (`aria-label` or `aria-labelledby`); `getValueLabel`
 * sets the spoken value, e.g. "12 of 40 fields completed".
 */
function Progress({
  className,
  indicatorClassName,
  value,
  max = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  indicatorClassName?: string
}) {
  const clamped = Math.min(max, Math.max(0, value ?? 0))
  const percent = max > 0 ? (clamped / max) * 100 : 0
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        'bg-tint-strong relative h-1.5 w-full overflow-hidden rounded-full',
        className
      )}
      value={value == null ? value : clamped}
      max={max}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          'ease-site h-full w-full flex-1 transition-transform duration-(--site-duration-slow)',
          // The default fill only when the caller sets none: tailwind-merge
          // would keep its dark: variant over a caller's plain bg-* class.
          indicatorClassName ?? 'bg-brand dark:bg-(--ifm-color-primary)'
        )}
        style={{ transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
