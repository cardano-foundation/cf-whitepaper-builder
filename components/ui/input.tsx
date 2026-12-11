import * as React from 'react'

import { cn } from '@/lib/utils'

// DS field: 1px border, radius md (8), page surface, 16px Regular text at
// every width (no iOS zoom), secondary placeholder. The border uses --input
// (3:1 against the page, WCAG 1.4.11). Focus: the global 2px outline, drawn
// flush with a primary border.
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'border-input bg-page text-foreground placeholder:text-muted-foreground ease-site h-10 w-full min-w-0 rounded-md border px-3 py-1 text-base font-normal transition-[color,border-color] duration-(--site-duration-fast)',
        'file:text-foreground file:text-body-sm file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-normal',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:border-ring focus-visible:outline-offset-0',
        'aria-invalid:border-destructive aria-invalid:outline-destructive',
        className
      )}
      {...props}
    />
  )
}

export { Input }
