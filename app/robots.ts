import type { MetadataRoute } from 'next'

import { getSiteUrl, isIndexableDeployment } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (!isIndexableDeployment()) {
    // Preview and development deployments, and self-hosted builds without
    // NEXT_PUBLIC_SITE_URL: keep crawlers out.
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  const siteUrl = getSiteUrl()
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
