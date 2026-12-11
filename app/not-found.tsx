import type { Metadata } from 'next'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { BASE_OPEN_GRAPH, OG_IMAGE, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
  // The root layout's relative canonical and og:url ('./') would resolve to
  // the internal /_not-found segment, which is served for every unknown URL.
  // This openGraph object replaces the layout's, so the file-based image is
  // listed explicitly to keep link previews of mistyped URLs illustrated.
  alternates: { canonical: null },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: null,
    images: [{ url: '/opengraph-image', type: 'image/png', ...OG_IMAGE }],
  },
}

export default function NotFound() {
  return (
    <main className="bg-page flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl min-w-0 text-center">
        <p className="text-eyebrow eyebrow text-accent-text">404</p>
        <h1 className="text-h1 text-foreground mt-4 text-balance">
          Page not found
        </h1>
        <p className="text-body text-muted-foreground mx-auto mt-4 max-w-(--site-measure) text-pretty">
          The page you are looking for does not exist or has moved. Drafts are
          kept only in your browser; this page does not change them.
        </p>
        <div className="mt-8 flex justify-center">
          {/* Wraps on narrow screens (320px) instead of overflowing. */}
          <Button
            asChild
            size="lg"
            className="h-auto min-h-[50px] max-w-full py-3 text-center whitespace-normal"
          >
            <Link href="/">Go to the {SITE_NAME}</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
