'use client'

import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useHydrated } from '@/lib/hooks/use-hydrated'

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const

// cardano.org navbar icon button: 36px round ghost, moon in Light and sun in
// Dark. The glyph is swapped with CSS (data-theme), not animated, so it is
// right on first paint, placeholder included.
function ThemeGlyph() {
  return (
    <>
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
    </>
  )
}

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  // The selected theme is only known in the browser; render a disabled
  // placeholder until hydration so the server HTML matches.
  const hydrated = useHydrated()

  if (!hydrated) {
    return (
      <Button
        variant="ghost"
        size="icon"
        // Full opacity, so the glyph does not dim and brighten on hydration.
        className="text-foreground disabled:opacity-100"
        disabled
      >
        <ThemeGlyph />
        <span className="sr-only">Change theme</span>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-foreground">
          <ThemeGlyph />
          <span className="sr-only">Change theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {OPTIONS.map(({ value, label, Icon }) => {
          const selected = theme === value
          return (
            <DropdownMenuItem
              key={value}
              onClick={() => setTheme(value)}
              className={selected ? 'bg-tint-strong' : undefined}
              aria-current={selected ? 'true' : undefined}
            >
              <Icon aria-hidden="true" />
              {label}
              {selected && (
                <Check
                  aria-hidden="true"
                  className="text-accent-text ml-auto"
                />
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
