import Link from 'next/link'

import { EXTERNAL_LINKS, LEGAL_LINKS } from '@/lib/links'

// DS footer links: secondary text, primary text and an underline on hover.
const linkClass =
  'hover:text-foreground ease-site cursor-pointer rounded-sm underline-offset-[0.2em] transition-colors duration-(--site-duration-fast) hover:underline'

export function Footer() {
  return (
    <footer className="relative z-10 border-t px-6 py-6">
      <div className="text-body-xs mx-auto max-w-6xl space-y-3 text-center">
        <nav
          aria-label="Legal"
          className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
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
        <p className="text-muted-foreground mx-auto max-w-(--site-measure) text-balance">
          Exports use the XHTML and inline XBRL format set by Commission
          Implementing Regulation (EU) 2024/2984 and ESMA&apos;s MiCA taxonomy.
          Review every export before you file it; using this tool does not
          guarantee regulatory compliance.
        </p>
      </div>
    </footer>
  )
}
