/**
 * HTTP response headers applied to every route by next.config.ts.
 *
 * Kept free of Next.js imports (and of the '@/' alias) so next.config.ts can
 * import it and vitest can test it.
 */

export interface HeaderEnv {
  /** 'production' for `next build` / `next start`, 'development' for `next dev`. */
  NODE_ENV?: string
  /** Set by Vercel: 'production', 'preview' (also custom environments) or 'development'. */
  VERCEL_ENV?: string
}

export interface HeaderEntry {
  key: string
  value: string
}

export interface HeaderRule {
  source: string
  headers: HeaderEntry[]
}

/**
 * Content-Security-Policy for production builds.
 *
 * script-src needs 'unsafe-inline': the pages are statically prerendered,
 * and Next.js (bootstrap and flight data) and next-themes emit inline
 * scripts. Per-request nonces would force dynamic rendering of every page.
 * The policy still blocks remote scripts, plugins, <base> hijacking, framing
 * and any connection or form post to another origin, which is what limits
 * exfiltration if content were ever injected.
 */
export function buildContentSecurityPolicy(env: HeaderEnv): string {
  const isPreview = env.VERCEL_ENV === 'preview'
  // Vercel's preview toolbar and comments (preview deployments only).
  const vercelLive = isPreview ? ' https://vercel.live' : ''

  const directives: string[] = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${vercelLive}`,
    `style-src 'self' 'unsafe-inline'${vercelLive}`,
    `img-src 'self' data: blob:${isPreview ? ' https://vercel.live https://vercel.com' : ''}`,
    `font-src 'self'${isPreview ? ' https://vercel.live https://assets.vercel.com' : ''}`,
    `connect-src 'self'${isPreview ? ' https://vercel.live wss://ws-us3.pusher.com' : ''}`,
    // The PDF export prints from a hidden same-origin (or blob:) iframe.
    `frame-src 'self' blob:${vercelLive}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  // Only over HTTPS deployments: `next start` on http://localhost would
  // otherwise have its own requests upgraded to https and fail.
  if (env.VERCEL_ENV) directives.push('upgrade-insecure-requests')
  return directives.join('; ')
}

export const PERMISSIONS_POLICY = [
  'accelerometer=()',
  'autoplay=()',
  'browsing-topics=()',
  'camera=()',
  'display-capture=()',
  'geolocation=()',
  'gyroscope=()',
  'magnetometer=()',
  'microphone=()',
  'midi=()',
  'payment=()',
  'publickey-credentials-get=()',
  'serial=()',
  'usb=()',
  'xr-spatial-tracking=()',
].join(', ')

export const NOINDEX = 'noindex, nofollow'

/** True on Vercel deployments that are not production (preview, staging, development). */
export function isNonProductionDeployment(env: HeaderEnv): boolean {
  return Boolean(env.VERCEL_ENV) && env.VERCEL_ENV !== 'production'
}

export function buildSecurityHeaders(env: HeaderEnv): HeaderRule[] {
  const common: HeaderEntry[] = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ]
  // `next dev` needs eval and websocket HMR; the CSP is for builds only.
  if (env.NODE_ENV === 'production') {
    common.push({
      key: 'Content-Security-Policy',
      value: buildContentSecurityPolicy(env),
    })
  }
  if (isNonProductionDeployment(env)) {
    common.push({ key: 'X-Robots-Tag', value: NOINDEX })
  }

  const rules: HeaderRule[] = [{ source: '/:path*', headers: common }]
  if (!isNonProductionDeployment(env)) {
    // The editor and the API are never worth indexing.
    rules.push(
      { source: '/draft', headers: [{ key: 'X-Robots-Tag', value: NOINDEX }] },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: NOINDEX }],
      }
    )
  }
  return rules
}
