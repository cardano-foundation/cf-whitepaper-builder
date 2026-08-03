/**
 * External destinations referenced across the app. Kept in one place so the
 * footer, landing page and legal pages can never drift apart.
 */
export const EXTERNAL_LINKS = {
  privacyPolicy: 'https://cardanofoundation.org/policy/privacy',
  termsAndConditions:
    'https://cardanofoundation.org/policy/terms-and-conditions',
  repository: 'https://github.com/cardano-foundation/cf-whitepaper-builder',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
  micaRegulation: 'https://eur-lex.europa.eu/eli/reg/2023/1114/oj/eng',
  esmaTaxonomy: 'https://www.esma.europa.eu/document/mica-taxonomy-2025',
} as const
