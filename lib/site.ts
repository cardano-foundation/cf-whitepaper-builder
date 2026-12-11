/**
 * Site-wide constants and deployment helpers used by metadata, robots,
 * sitemap, manifest and the feedback endpoint.
 */

export const SITE_NAME = 'MiCA White Paper Generator'

export const SITE_SHORT_NAME = 'MiCA White Paper'

export const SITE_DESCRIPTION =
  'Draft a MiCA white paper for other crypto-assets (OTHR) in your browser and export it as XHTML with inline XBRL. Asset-referenced tokens (ART) and e-money tokens (EMT) are in beta.'

/** Size and alt text of app/opengraph-image.tsx (also the Twitter image). */
export const OG_IMAGE = {
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: draft MiCA white papers in your browser and export XHTML with inline XBRL`,
} as const

/**
 * OpenGraph fields shared by every page. Title, description and URL are left
 * out on purpose: Next fills og:title/og:description (and the Twitter card's)
 * from each page's own title and description only when they are not set.
 */
export const BASE_OPEN_GRAPH = {
  type: 'website',
  siteName: SITE_NAME,
  locale: 'en',
} as const

/**
 * cardano.org base brand colours (app/styles/tokens.css: --site-cardano-blue,
 * --site-clarity, --site-obsidian). Hex is needed where CSS variables cannot
 * be read: viewport.themeColor, the manifest, app/apple-icon.tsx,
 * app/opengraph-image.tsx and app/global-error.tsx. lib/site.test.ts checks
 * them against tokens.css.
 */
export const BRAND_COLORS = {
  /** --site-cardano-blue (--site-surface-brand). Clarity on it: 9.7:1. */
  primary: '#0033ad',
  /** --site-clarity (--site-text-on-brand). */
  onPrimary: '#fffaf3',
  /** --site-clarity: Light page surface. */
  backgroundLight: '#fffaf3',
  /** --site-obsidian: Dark page surface. */
  backgroundDark: '#000629',
  /** --site-obsidian: Light text and the mark on light surfaces. */
  foregroundLight: '#000629',
  /** --site-clarity: Dark text. */
  foregroundDark: '#fffaf3',
} as const

/**
 * The Cardano mark (as in public/brand/favicon*.ico) as rings of dots on a
 * 32x32 grid centred at (16, 16), traced from the favicon so that
 * larger icons can be drawn as vectors instead of upscaling a 32px bitmap.
 * Each ring has six dots, the first at `startAngle` degrees (0 = right,
 * clockwise), 60 degrees apart.
 */
export const BRAND_MARK_RINGS = [
  { radius: 4.4, dotDiameter: 3.6, startAngle: 0 },
  { radius: 7.2, dotDiameter: 1.9, startAngle: 30 },
  { radius: 9.3, dotDiameter: 1.8, startAngle: 0 },
  { radius: 11.5, dotDiameter: 1.5, startAngle: 30 },
  { radius: 12.65, dotDiameter: 1.15, startAngle: 0 },
] as const

/** Centres and diameters of the brand mark's dots on the 32x32 grid. */
export function brandMarkDots(): { x: number; y: number; d: number }[] {
  return BRAND_MARK_RINGS.flatMap((ring) =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = ((ring.startAngle + i * 60) * Math.PI) / 180
      return {
        x: 16 + ring.radius * Math.cos(angle),
        y: 16 + ring.radius * Math.sin(angle),
        d: ring.dotDiameter,
      }
    })
  )
}

/** package.json version, inlined at build time by next.config.ts. */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0'

/** Short commit SHA of the deployment, or 'local'. Inlined at build time. */
export const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID ?? 'local'

export interface SiteEnv {
  NEXT_PUBLIC_SITE_URL?: string
  VERCEL_ENV?: string
  VERCEL_URL?: string
  VERCEL_PROJECT_PRODUCTION_URL?: string
}

function readSiteEnv(): SiteEnv {
  return {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  }
}

function toOrigin(value: string | undefined, assumeHttps: boolean) {
  const trimmed = value?.trim()
  if (!trimmed) return null
  if (
    /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) &&
    !/^https?:\/\//i.test(trimmed)
  ) {
    return null
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `${assumeHttps ? 'https' : 'http'}://${trimmed}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return url.origin
  } catch {
    return null
  }
}

/**
 * Canonical origin of this deployment, without a trailing slash:
 * NEXT_PUBLIC_SITE_URL, else the production domain on Vercel production,
 * else the deployment URL on other Vercel deployments, else localhost.
 */
export function getSiteUrl(env: SiteEnv = readSiteEnv()): string {
  const explicit = toOrigin(env.NEXT_PUBLIC_SITE_URL, true)
  if (explicit) return explicit
  if (env.VERCEL_ENV === 'production') {
    const production = toOrigin(env.VERCEL_PROJECT_PRODUCTION_URL, true)
    if (production) return production
  }
  const deployment = toOrigin(env.VERCEL_URL, true)
  if (deployment) return deployment
  return 'http://localhost:3000'
}

/**
 * Whether search engines may index this deployment: Vercel production, or a
 * non-Vercel (self-hosted) build that sets a valid NEXT_PUBLIC_SITE_URL.
 * Vercel preview and development deployments are not indexable, and neither
 * is a self-hosted build without a site URL, whose canonical, OpenGraph and
 * sitemap URLs would otherwise point at http://localhost:3000.
 */
export function isIndexableDeployment(
  env: Pick<SiteEnv, 'VERCEL_ENV' | 'NEXT_PUBLIC_SITE_URL'> = readSiteEnv()
): boolean {
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production'
  return toOrigin(env.NEXT_PUBLIC_SITE_URL, true) !== null
}

/**
 * A build-time warning for production builds outside Vercel that have no
 * valid NEXT_PUBLIC_SITE_URL, or null when the site URL resolves.
 */
export function siteUrlWarning(
  env: SiteEnv & { NODE_ENV?: string } = {
    ...readSiteEnv(),
    NODE_ENV: process.env.NODE_ENV,
  }
): string | null {
  if (env.NODE_ENV !== 'production' || env.VERCEL_ENV) return null
  if (toOrigin(env.NEXT_PUBLIC_SITE_URL, true)) return null
  return (
    'NEXT_PUBLIC_SITE_URL is not set to a valid http(s) URL. Canonical, ' +
    'OpenGraph and sitemap URLs will use http://localhost:3000 and the site ' +
    'is marked noindex. Set it to the public origin, e.g. ' +
    'NEXT_PUBLIC_SITE_URL=https://example.org'
  )
}
