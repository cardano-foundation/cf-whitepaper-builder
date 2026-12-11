import * as React from 'react'

import { type VariantProps, cva } from 'class-variance-authority'

import { cn } from '@/lib/utils'

// DS callout: raised surface, radius lg, hairline border with a 3px left rule
// in the status tone. The tone sits on the rule and the icon only; title and
// text stay primary / secondary text (status colours are not AA as text in
// Light). Success and warning use the darker status-dot tones, which keep 3:1
// on the raised surface in Light. Put a lucide icon first so the tone is not
// colour-only.
const alertVariants = cva(
  'bg-raised text-body-sm text-foreground relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-lg border border-l-[3px] px-4 py-3 has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5',
  {
    variants: {
      variant: {
        default: 'border-l-border [&>svg]:text-muted-foreground',
        info: 'border-l-status-info [&>svg]:text-status-info',
        success: 'border-l-status-dot-success [&>svg]:text-status-dot-success',
        warning: 'border-l-status-dot-warning [&>svg]:text-status-dot-warning',
        destructive: 'border-l-destructive [&>svg]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        'text-body-sm text-foreground col-start-2 min-h-4 font-semibold',
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'text-body-sm text-muted-foreground col-start-2 grid justify-items-start gap-1 [&_p]:leading-relaxed',
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertDescription, AlertTitle }
