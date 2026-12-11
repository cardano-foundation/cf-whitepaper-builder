import type { Metadata, Viewport } from 'next'
import { Chivo, Chivo_Mono } from 'next/font/google'

import { ThemeProvider } from '@/components/theme-provider'
import {
  BASE_OPEN_GRAPH,
  BRAND_COLORS,
  SITE_DESCRIPTION,
  SITE_NAME,
  getSiteUrl,
  isIndexableDeployment,
} from '@/lib/site'

import './globals.css'

// cardano.org typeface: Chivo (variable) for all text, Chivo Mono for code.
// The stacks with per-glyph fallbacks are --site-font-sans and
// --site-font-mono in app/styles/tokens.css, which read these variables on
// :root, so the classes go on <html>. Only upright Chivo is preloaded: the
// italic (markdown preview <em>, globals.css) and Chivo Mono (dialogs, LEI
// field) are not on first paint, so they load on use.
const chivo = Chivo({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-chivo',
  display: 'swap',
})

const chivoItalic = Chivo({
  subsets: ['latin', 'latin-ext'],
  style: 'italic',
  variable: '--font-chivo-italic',
  display: 'swap',
  preload: false,
})

const chivoMono = Chivo_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-chivo-mono',
  display: 'swap',
  preload: false,
})

const indexable = isIndexableDeployment()

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s \u00B7 ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // './' resolves to each page's own path, so every page is its own canonical.
  alternates: { canonical: './' },
  // No title or description here: Next then fills og:/twitter: title and
  // description from each page's own (templated) title and description.
  openGraph: { ...BASE_OPEN_GRAPH, url: './' },
  twitter: { card: 'summary_large_image' },
  // cardano.org favicons: the dark mark on light browser UI, the light mark
  // on dark browser UI. public/favicon.ico is the root fallback for clients
  // that request /favicon.ico; it lives in public/ so Next does not link it
  // without a media query.
  // Because `icons` is set here, Next does not link file-based icons such as
  // app/apple-icon.tsx on its own, so the touch icon is listed explicitly.
  icons: {
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
    icon: [
      {
        url: '/brand/favicon.ico',
        sizes: '16x16 32x32 48x48',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/brand/favicon-light.ico',
        sizes: '16x16 32x32 48x48',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/brand/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/brand/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png',
        media: '(prefers-color-scheme: light)',
      },
    ],
  },
  robots: indexable
    ? { index: true, follow: true }
    : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = {
  themeColor: [
    {
      media: '(prefers-color-scheme: light)',
      color: BRAND_COLORS.backgroundLight,
    },
    {
      media: '(prefers-color-scheme: dark)',
      color: BRAND_COLORS.backgroundDark,
    },
  ],
  colorScheme: 'light dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${chivo.variable} ${chivoItalic.variable} ${chivoMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <noscript>
          <div
            role="alert"
            className="bg-raised text-foreground text-body-sm border-status-dot-warning border-b-2 px-4 py-3 text-center"
          >
            The {SITE_NAME} runs entirely in your browser and needs JavaScript.
            Please enable JavaScript for this site and reload the page.
          </div>
        </noscript>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
