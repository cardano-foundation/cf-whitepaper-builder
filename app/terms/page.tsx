import { permanentRedirect } from 'next/navigation'

import { EXTERNAL_LINKS } from '@/lib/links'

// The in-app Terms & Conditions were superseded by the Cardano Foundation's
// general Terms & Conditions plus the Specific Terms & Disclaimers
// (/disclaimer). Keep the route so old links land on the governing document.
export default function TermsPage(): never {
  permanentRedirect(EXTERNAL_LINKS.termsAndConditions)
}
