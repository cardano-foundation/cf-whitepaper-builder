import type { NextConfig } from 'next'

import { buildSecurityHeaders } from './lib/security-headers'
import { siteUrlWarning } from './lib/site'
import packageJson from './package.json'

const buildId = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local'

// Self-hosted production builds need NEXT_PUBLIC_SITE_URL for canonical,
// OpenGraph and sitemap URLs; without it they are built noindex.
const siteWarning = siteUrlWarning()
if (siteWarning) console.warn(`[site] Warning: ${siteWarning}`)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // next/image is used only for static SVGs (components/brand/logo.tsx);
  // unoptimized serves them as-is and keeps the /_next/image endpoint closed.
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
    NEXT_PUBLIC_BUILD_ID: buildId,
  },
  async headers() {
    return buildSecurityHeaders({
      NODE_ENV: process.env.NODE_ENV,
      VERCEL_ENV: process.env.VERCEL_ENV,
    })
  },
}

export default nextConfig
