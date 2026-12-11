'use client'

import * as React from 'react'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

// Writes data-theme="light|dark" on <html>, which is what the cardano.org
// token blocks (app/styles/tokens.css) and Tailwind's `dark:` variant key on.
// Defaults to the OS preference.
export function ThemeProvider({
  children,
  attribute = 'data-theme',
  defaultTheme = 'system',
  enableSystem = true,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
