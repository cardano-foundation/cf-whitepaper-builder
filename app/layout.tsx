import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'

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

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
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
  // icon-dark.png is the dark glyph (for light browser UI) and icon-light.png
  // the light glyph (for dark browser UI); app/favicon.ico is the fallback.
  // Because `icons` is set here, Next does not link file-based icons such as
  // app/apple-icon.tsx on its own, so the touch icon is listed explicitly.
  icons: {
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
    icon: [
      {
        url: '/favicons/icon-dark.png',
        type: 'image/png',
        sizes: '32x32',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/favicons/icon-light.png',
        type: 'image/png',
        sizes: '32x32',
        media: '(prefers-color-scheme: dark)',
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
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <noscript>
          <div
            role="alert"
            className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm text-amber-950"
          >
            The {SITE_NAME} runs entirely in your browser and needs JavaScript.
            Please enable JavaScript for this site and reload the page.
          </div>
        </noscript>
        <ThemeProvider
          attribute="class"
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
