import { permanentRedirect } from 'next/navigation'

import { INTERNAL_LINKS } from '@/lib/links'

// The in-app privacy policy was superseded. What this tool stores and sends is
// described in the Privacy section of the Specific Terms & Disclaimers, which
// links on to the Cardano Foundation Privacy Policy.
export default function PrivacyPolicyPage(): never {
  permanentRedirect(INTERNAL_LINKS.toolPrivacy)
}
