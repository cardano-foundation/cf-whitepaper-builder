import Link from 'next/link'

import { ArrowLeft } from 'lucide-react'

import { Footer } from '@/components/shared/footer'
import { SiteLockup } from '@/components/shared/site-lockup'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'

import { formatLegalDate } from './legal-date'

interface LegalPageLayoutProps {
  title: string
  /** YYYY-MM-DD; shown as "Last updated" under the title. */
  lastUpdated?: string
  children: React.ReactNode
}

export function LegalPageLayout({
  title,
  lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="bg-page flex min-h-screen flex-col">
      <header className="bg-page border-b px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <SiteLockup href="/" as="p" />
          <ThemeToggle />
        </div>
      </header>

      {/* Main content */}
      <main className="flex flex-1 flex-col px-6 pt-8 pb-16 lg:pt-12">
        <div className="mx-auto w-full max-w-(--site-measure)">
          <Button variant="ghost" size="sm" className="mb-8 -ml-3" asChild>
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Back to Home
            </Link>
          </Button>

          <h1 className="text-h1 text-foreground text-balance">{title}</h1>
          {lastUpdated ? (
            <p className="text-body-sm text-muted-foreground mt-3">
              Last updated:{' '}
              <time dateTime={lastUpdated}>{formatLegalDate(lastUpdated)}</time>
            </p>
          ) : null}

          <div className="text-body text-foreground mt-10 lg:mt-12">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
