import type { Metadata } from 'next'

import { LandingPage } from '@/components/landing/landing-page'
import { SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  // The root title template applies only to child segments, not to this
  // page, so the product name is added here.
  title: { absolute: `${SITE_NAME} · Draft and export MiCA white papers` },
  description:
    'Draft MiCA crypto-asset white papers in your browser and export them as XHTML with inline XBRL for ESMA’s MiCA taxonomy. Templates for other crypto-assets (OTHR); asset-referenced tokens (ART) and e-money tokens (EMT) in beta. English only.',
}

export default function Home() {
  return <LandingPage />
}
