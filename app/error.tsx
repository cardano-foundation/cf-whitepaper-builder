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
    <main className="bg-background flex min-h-screen items-center justify-center px-6 py-16">
      <div className="max-w-md text-center" role="alert">
        <h1 className="text-foreground text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          This page hit an unexpected error. The automatic save of your draft in
          this browser tab is kept, so you can try again or reopen the editor
          from the home page in this tab. Once the editor works again, consider
          saving your draft as a JSON file.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={() => retry()}>
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go to home</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
