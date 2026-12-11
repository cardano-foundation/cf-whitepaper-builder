import * as React from 'react'

import { cn } from '@/lib/utils'

// Same field look as Input: 16px Regular at every width (no iOS zoom).
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'border-input bg-page text-foreground placeholder:text-muted-foreground ease-site flex field-sizing-content min-h-16 w-full rounded-md border px-3 py-2 text-base font-normal transition-[color,border-color] duration-(--site-duration-fast)',
        'focus-visible:border-ring focus-visible:outline-offset-0',
        'aria-invalid:border-destructive aria-invalid:outline-destructive',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
