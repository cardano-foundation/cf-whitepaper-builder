import type { MetadataRoute } from 'next'

import { getSiteUrl, isIndexableDeployment } from '@/lib/site'

/** Public, indexable pages. The editor (/draft) is deliberately excluded. */
const PUBLIC_PATHS = ['/', '/disclaimer'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexableDeployment()) return []
  const siteUrl = getSiteUrl()
  return PUBLIC_PATHS.map((path) => ({
    url: path === '/' ? siteUrl : `${siteUrl}${path}`,
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.5,
  }))
}
