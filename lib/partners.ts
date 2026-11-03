/**
 * Trusted service providers shown on the landing page under
 * "Need professional support? Find trusted providers."
 *
 * Add an entry per partner. Put logo files in `public/partners/` and
 * reference them by their public path, e.g. `/partners/acme.svg`.
 */
export interface Partner {
  name: string
  logo: string
  href: string
}

export const PARTNERS: readonly Partner[] = []
