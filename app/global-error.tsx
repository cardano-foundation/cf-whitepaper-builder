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
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>
            Something went wrong
          </h1>
          <p style={{ marginTop: '0.75rem', lineHeight: 1.6, opacity: 0.75 }}>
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
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                border: 'none',
                // Theme primary: white text on it is 5.6:1 (WCAG AA).
                background: BRAND_COLORS.primary,
                color: '#ffffff',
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
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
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
