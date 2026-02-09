import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-border relative z-10 border-t px-6 py-4">
      <div className="mx-auto max-w-6xl space-y-2 text-center text-xs">
        <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link
            href="/privacy-policy"
            className="cursor-pointer hover:text-foreground transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="cursor-pointer hover:text-foreground transition-colors"
          >
            Terms & Conditions
          </Link>
          <Link
            href="/disclaimer"
            className="cursor-pointer hover:text-foreground transition-colors"
          >
            Disclaimer
          </Link>
        </div>
        <p className="text-muted-foreground">
          This tool generates documents in the format specified by the Markets in
          Crypto-Assets Regulation (MiCA).
        </p>
      </div>
    </footer>
  )
}
