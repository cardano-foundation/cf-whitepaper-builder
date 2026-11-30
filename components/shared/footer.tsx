import Link from 'next/link'

import { EXTERNAL_LINKS, LEGAL_LINKS } from '@/lib/links'

const linkClass = 'hover:text-foreground cursor-pointer transition-colors'

export function Footer() {
  return (
    <footer className="border-border relative z-10 border-t px-6 py-4">
      <div className="mx-auto max-w-6xl space-y-2 text-center text-xs">
        <nav
          aria-label="Legal"
          className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
        >
          {LEGAL_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            )
          )}
          <a
            href={EXTERNAL_LINKS.repository}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
        <p className="text-muted-foreground">
          Exports use the XHTML and inline XBRL format set by Commission
          Implementing Regulation (EU) 2024/2984 and ESMA&apos;s MiCA taxonomy.
          Review every export before you file it; using this tool does not
          guarantee regulatory compliance.
        </p>
      </div>
    </footer>
  )
}
