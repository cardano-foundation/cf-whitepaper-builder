'use client'

import Link from 'next/link'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    // Client-side only: nothing is sent anywhere.
    console.error('[app] Unhandled error', error)
  }, [error])

  return (
    <main className="bg-page flex min-h-screen items-center justify-center px-6 py-16">
      <div className="max-w-2xl text-center" role="alert">
        {/* h2 size below lg keeps the title on one line on phones. */}
        <h1 className="text-h2 lg:text-h1 text-foreground text-balance">
          Something went wrong
        </h1>
        <p className="text-body text-muted-foreground mx-auto mt-4 max-w-(--site-measure) text-pretty">
          This page hit an unexpected error. The automatic save of your draft in
          this browser tab is kept, so you can try again or reopen the editor
          from the home page in this tab. Once the editor works again, consider
          saving your draft as a JSON file.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button type="button" size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">Go to home</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
