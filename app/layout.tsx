import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'

import { ThemeProvider } from '@/components/theme-provider'
import { WhitepaperProvider } from '@/lib/context/whitepaper-context'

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

export const metadata: Metadata = {
  title: 'MiCA Whitepaper Generator',
  description:
    'Generate MiCA-compliant crypto-asset white papers for tokens other than asset-referenced tokens or e-money tokens (OTHR)',
  icons: {
    icon: [
      {
        media: '(prefers-color-scheme: dark)',
        url: '/favicons/icon-light.png',
        href: '/favicons/icon-light.png',
      },
      {
        media: '(prefers-color-scheme: light)',
        url: '/favicons/icon-dark.png',
        href: '/favicons/icon-dark.png',
      },
    ],
  },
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
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <WhitepaperProvider>{children}</WhitepaperProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
