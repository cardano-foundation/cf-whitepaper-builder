import Link from 'next/link'

import { ArrowLeft, Scale } from 'lucide-react'

import { Footer } from '@/components/shared/footer'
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
    <div className="bg-background relative flex min-h-screen flex-col">
      {/* Subtle background pattern */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="from-primary/5 absolute -top-1/2 left-0 h-full w-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] via-transparent to-transparent" />
        <div className="from-primary/5 absolute right-0 -bottom-1/2 h-full w-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] via-transparent to-transparent" />
      </div>

      {/* Header */}
      <header className="border-border bg-background/80 relative z-10 border-b px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 rounded-lg">
            <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-lg">
              <Scale
                className="text-primary-foreground h-5 w-5"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-foreground text-lg font-semibold tracking-tight">
                MiCA White Paper Generator
              </p>
              <p className="text-muted-foreground text-xs">
                MiCA white papers made easy
              </p>
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex flex-1 flex-col px-6 py-8">
        <div className="mx-auto w-full max-w-3xl">
          <Button variant="ghost" size="sm" className="mb-6" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </Button>

          <h1 className="text-foreground text-3xl font-bold tracking-tight">
            {title}
          </h1>
          {lastUpdated ? (
            <p className="text-muted-foreground mt-2 text-sm">
              Last updated:{' '}
              <time dateTime={lastUpdated}>{formatLegalDate(lastUpdated)}</time>
            </p>
          ) : null}

          <div className="text-muted-foreground mt-8">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
