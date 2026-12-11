'use client'

import { useEffect } from 'react'

import { BRAND_COLORS, SITE_NAME } from '@/lib/site'

/**
 * Replaces the root layout when it fails, so it renders its own document and
 * cannot rely on globals.css, fonts or the theme provider. Styles are inline
 * and follow the OS colour scheme.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    // Client-side only: nothing is sent anywhere.
    console.error('[app] Unhandled error in the root layout', error)
  }, [error])

  return (
    <html lang="en">
      <head>
        <title>{`Something went wrong \u00B7 ${SITE_NAME}`}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="color-scheme" content="light dark" />
        {/* Clarity / Obsidian page colours per OS scheme (no tokens here). */}
        <style>{`body{background:${BRAND_COLORS.backgroundLight};color:${BRAND_COLORS.foregroundLight}}@media (prefers-color-scheme:dark){body{background:${BRAND_COLORS.backgroundDark};color:${BRAND_COLORS.foregroundDark}}}`}</style>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4rem 1.5rem',
          boxSizing: 'border-box',
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          colorScheme: 'light dark',
        }}
      >
        <main style={{ maxWidth: '28rem', textAlign: 'center' }} role="alert">
          <h1
            style={{
              fontSize: '2.25rem',
              fontWeight: 300,
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            Something went wrong
          </h1>
          <p style={{ marginTop: '1rem', lineHeight: 1.65, opacity: 0.8 }}>
            The {SITE_NAME} hit an unexpected error. The automatic save of your
            draft in this browser tab is kept, so you can try again or go to the
            home page and reopen the editor in this tab.
          </p>
          <div
            style={{
              marginTop: '2rem',
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: 999,
                border: `1px solid ${BRAND_COLORS.primary}`,
                // Cardano Blue: Clarity text on it is 9.7:1 (WCAG AA).
                background: BRAND_COLORS.primary,
                color: BRAND_COLORS.onPrimary,
                font: 'inherit',
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            {/* A full page load is intended here: the app shell is broken. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: 999,
                border: '1px solid currentColor',
                color: 'inherit',
                textDecoration: 'none',
              }}
            >
              Go to home
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
