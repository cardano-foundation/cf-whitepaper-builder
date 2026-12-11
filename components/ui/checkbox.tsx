'use client'

import * as React from 'react'

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // DS checkbox: 24px (22px on Mobile), radius 6, 1.5px border at 3:1,
        // brand fill when checked (the lighter primary in Dark, where Cardano
        // Blue is under 3:1 on Obsidian). The ::before enlarges the hit area.
        'peer border-input bg-card data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-on-brand aria-invalid:border-destructive ease-site relative size-6 shrink-0 cursor-pointer rounded-sm border-[1.5px] transition-colors duration-(--site-duration-fast) before:absolute before:-inset-1.5 disabled:cursor-not-allowed disabled:opacity-50 max-lg:size-[22px] dark:data-[state=checked]:border-(--ifm-color-primary) dark:data-[state=checked]:bg-(--ifm-color-primary) dark:data-[state=checked]:text-(--site-obsidian)',
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
