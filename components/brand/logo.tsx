import Image from 'next/image'

import { cn } from '@/lib/utils'

// cardano.org Mono lockup (Figma "Mono lockup", 142 x 28.7): Obsidian on the
// Light page, Clarity on the Dark page. The pair is swapped with CSS (keyed
// on <html data-theme>), never JS, so there is no hydration flash. Only the
// visible image is announced. Default lazy loading fetches only the visible
// image (display:none is never loaded); fetchPriority keeps it early. No
// preload or loading="eager": those would fetch both (next/image docs).
// `decorative` empties the alt text where the surrounding link or heading
// already names the site, so "Cardano" is not added to that name.
export function Logo({
  className,
  decorative = false,
}: {
  className?: string
  decorative?: boolean
}) {
  const alt = decorative ? '' : 'Cardano'
  return (
    <span className={cn('inline-flex h-7 shrink-0', className)}>
      <Image
        src="/brand/logo-light.svg"
        alt={alt}
        width={142}
        height={29}
        fetchPriority="high"
        className="h-full w-auto dark:hidden"
      />
      <Image
        src="/brand/logo-dark.svg"
        alt={alt}
        width={142}
        height={29}
        fetchPriority="high"
        className="hidden h-full w-auto dark:block"
      />
    </span>
  )
}
