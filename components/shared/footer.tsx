import Link from 'next/link'

import { EXTERNAL_LINKS } from '@/lib/links'

export function Footer() {
  return (
    <footer className="border-border relative z-10 border-t px-6 py-4">
      <div className="mx-auto max-w-6xl space-y-2 text-center text-xs">
        <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <a
            href={EXTERNAL_LINKS.privacyPolicy}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground cursor-pointer transition-colors"
          >
            Privacy
          </a>
          <a
            href={EXTERNAL_LINKS.termsAndConditions}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground cursor-pointer transition-colors"
          >
            Terms &amp; Conditions
          </a>
          <Link
            href="/disclaimer"
            className="hover:text-foreground cursor-pointer transition-colors"
          >
            Specific Terms &amp; Disclaimers
          </Link>
          <a
            href={EXTERNAL_LINKS.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground cursor-pointer transition-colors"
          >
            GitHub
          </a>
        </div>
        <p className="text-muted-foreground">
          This tool generates documents in the format specified by the Markets in
          Crypto-Assets Regulation (MiCA).
        </p>
      </div>
    </footer>
  )
}
