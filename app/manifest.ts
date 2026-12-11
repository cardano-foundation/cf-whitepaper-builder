import type { MetadataRoute } from 'next'

import {
  BRAND_COLORS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SHORT_NAME,
} from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description: SITE_DESCRIPTION,
    start_url: '/',
    scope: '/',
    display: 'browser',
    lang: 'en',
    background_color: BRAND_COLORS.backgroundLight,
    theme_color: BRAND_COLORS.backgroundLight,
    // icon-192/512 are the Cardano mark (lib/site.ts BRAND_MARK_RINGS) drawn
    // like app/apple-icon.tsx on an opaque Clarity background.
    icons: [
      { src: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      {
        src: '/favicons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/favicons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  }
}
