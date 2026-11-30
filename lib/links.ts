/**
 * Destinations referenced across the app. Kept in one place so the footer,
 * landing page, draft sidebar and legal pages can never drift apart.
 */
export const EXTERNAL_LINKS = {
  privacyPolicy: 'https://cardanofoundation.org/policy/privacy',
  termsAndConditions:
    'https://cardanofoundation.org/policy/terms-and-conditions',
  repository: 'https://github.com/cardano-foundation/cf-whitepaper-builder',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
  micaRegulation: 'https://eur-lex.europa.eu/eli/reg/2023/1114/oj/eng',
  esmaTaxonomy: 'https://www.esma.europa.eu/document/mica-taxonomy-2025',
  /** Commission Implementing Regulation (EU) 2024/2984 (white paper forms, formats and templates). */
  itsWhitePaperTemplates:
    'https://eur-lex.europa.eu/eli/reg_impl/2024/2984/oj/eng',
  vercelPrivacy: 'https://vercel.com/legal/privacy-notice',
  githubPrivacy:
    'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
} as const

/** In-app legal routes. */
export const INTERNAL_LINKS = {
  /** The Specific Terms & Disclaimers page. */
  specificTerms: '/disclaimer',
  /** Privacy section of the Specific Terms & Disclaimers (what the Tool stores and sends). */
  toolPrivacy: '/disclaimer#privacy',
} as const

export interface LegalLink {
  label: string
  href: string
  /** True for documents hosted outside this app (open in a new tab). */
  external: boolean
}

/**
 * The three legal documents, in display order, with the labels every surface
 * uses. Render these instead of hard-coding hrefs or labels.
 */
export const LEGAL_LINKS: readonly LegalLink[] = [
  {
    label: 'Privacy Policy',
    href: EXTERNAL_LINKS.privacyPolicy,
    external: true,
  },
  {
    label: 'Terms & Conditions',
    href: EXTERNAL_LINKS.termsAndConditions,
    external: true,
  },
  {
    label: 'Specific Terms & Disclaimers',
    href: INTERNAL_LINKS.specificTerms,
    external: false,
  },
] as const
