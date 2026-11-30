/**
 * Service providers shown on the landing page under
 * "Need professional support?". The box is hidden while this list is empty.
 *
 * Add an entry per partner. Put logo files in `public/partners/` and
 * list them in THIRD_PARTY_NOTICES.md. Logos are shown on a white card in
 * both themes, so use each partner's variant for light backgrounds.
 */
export interface Partner {
  /** Accessible name of the link and the logo's alt text. */
  name: string
  /** Public path of the logo file. */
  logo: string
  /** Intrinsic size of the logo file in pixels (sets the aspect ratio). */
  width: number
  height: number
  href: string
  /**
   * Tailwind height limit that balances this logo against the others, since
   * wide wordmarks and compact marks need different heights to look equal.
   */
  logoClassName?: string
  /**
   * Share of the row this partner's card takes on wide screens, where all
   * cards sit on one line: wider for long wordmarks, narrower for compact
   * ones. Written as a full Tailwind class so the compiler can see it.
   */
  rowClassName?: string
}

export const PARTNERS: readonly Partner[] = [
  {
    name: 'LAWSIDE',
    logo: '/partners/lawside.png',
    width: 900,
    height: 184,
    href: 'https://lawside.ch/',
    logoClassName: 'max-h-[20px]',
    rowClassName: 'md:flex-[1.05]',
  },
  {
    name: 'CERHA HEMPEL (Dr. Oliver Völkel)',
    logo: '/partners/cerha-hempel.png',
    width: 1200,
    height: 97,
    href: 'https://www.cerhahempel.com/lawyers/oliver-voelkel',
    logoClassName: 'max-h-[14px]',
    rowClassName: 'md:flex-[1.5]',
  },
  {
    name: 'LEXR',
    logo: '/partners/lexr.svg',
    width: 560,
    height: 173,
    href: 'https://www.lexr.com/',
    logoClassName: 'max-h-[22px]',
    rowClassName: 'md:flex-[0.8]',
  },
  {
    name: 'Storm Partners',
    logo: '/partners/storm-partners.svg',
    width: 792,
    height: 195,
    href: 'https://storm.partners/',
    logoClassName: 'max-h-[30px]',
    rowClassName: 'md:flex-[1]',
  },
  {
    name: 'Lexify',
    logo: '/partners/lexify.svg',
    width: 3192,
    height: 924,
    href: 'https://lexify.io/',
    logoClassName: 'max-h-[30px]',
    rowClassName: 'md:flex-[1.05]',
  },
]
