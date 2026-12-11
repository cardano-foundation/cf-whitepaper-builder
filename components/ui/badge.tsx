import * as React from 'react'

import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'

import { cn } from '@/lib/utils'

// DS Tag at the dense (24px, Body XS) size, with the shadcn Badge API.
//   default     - Tag filled: brand fill, on-brand text
//   secondary   - Tag ghost: strong tint fill, primary-text border and text
//   outline     - Tag / Status frame: page surface, hairline, primary text
//                 (pair with <StatusDot> for a status)
//   destructive - danger border, primary text (danger is not AA as text)
// For new chips prefer <Tag> (components/ui/tag.tsx). The shadcn variant set
// is kept on purpose; only `outline` is used today.
const badgeVariants = cva(
  'text-body-xs aria-invalid:border-destructive inline-flex min-h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'border-brand bg-brand text-on-brand [a&]:state-layer',
        secondary:
          'border-foreground bg-tint-strong text-foreground [a&]:state-layer',
        destructive:
          'border-destructive bg-page text-foreground [a&]:state-layer',
        outline:
          'border-border bg-page text-foreground font-normal [a&]:state-layer',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span'

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
