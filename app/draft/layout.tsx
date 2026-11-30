import type { Metadata } from 'next'

import { WhitepaperProvider } from '@/lib/context/whitepaper-context'

export const metadata: Metadata = {
  title: 'Editor',
  description:
    'Edit your MiCA white paper. Your draft stays in this browser tab.',
  robots: { index: false, follow: false },
}

/**
 * The form state provider is needed only by the editor, so it lives here and
 * not in the root layout (keeps the token schemas out of the other pages).
 * A provider rendered by the page itself (with the chosen token type) takes
 * precedence over this one.
 */
export default function DraftLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <WhitepaperProvider>{children}</WhitepaperProvider>
}
