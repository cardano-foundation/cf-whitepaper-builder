import Link from 'next/link'

import { Logo } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

interface SiteLockupProps {
  /**
   * Wraps the lockup in a link (e.g. "/"); omit for plain text.
   * The link is named by its text, as before the rebrand: the logo is
   * decorative inside it.
   */
  href?: string
  /** Element for the product name: `h1` on the landing page. */
  as?: 'h1' | 'p' | 'span'
  /** Name on two lines at every width (the narrow editor sidebar). */
  twoLine?: boolean
  /** Extra classes for the logo. It is 20px tall below 375px, 24px above. */
  logoClassName?: string
  className?: string
}

/**
 * cardano.org logo lockup: the Cardano Mono logo, a hairline and the product
 * name, set on two lines below `sm` and on one line from `sm` up (or always
 * on two lines with `twoLine`).
 */
export function SiteLockup({
  href,
  as: NameTag = 'span',
  twoLine = false,
  logoClassName,
  className,
}: SiteLockupProps) {
  const content = (
    <span className="flex min-w-0 items-center gap-2.5">
      <Logo
        className={cn('h-5 min-[375px]:h-6', logoClassName)}
        decorative={Boolean(href)}
      />
      <span aria-hidden="true" className="bg-border h-6 w-px shrink-0" />
      <NameTag
        className={cn(
          // Line breaks are explicit (<br />), so the name never wraps.
          'text-body-xs text-foreground m-0 leading-[1.15] font-normal whitespace-nowrap',
          !twoLine && 'sm:text-body-sm sm:leading-[1.15]'
        )}
      >
        {/* The space before <br /> keeps the accessible name readable. */}
        MiCA White Paper <br className={twoLine ? undefined : 'sm:hidden'} />
        Generator
      </NameTag>
    </span>
  )

  const frame = 'flex min-w-0 items-center'

  if (!href) return <div className={cn(frame, className)}>{content}</div>

  return (
    <Link href={href} className={cn(frame, 'rounded-sm', className)}>
      {content}
    </Link>
  )
}
