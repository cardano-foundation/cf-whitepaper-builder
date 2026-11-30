/**
 * Shared consent record for the two-checkbox acceptance of the risk statement
 * and the Specific Terms & Disclaimers. Used by the landing page (where the
 * dialog lives) and by /draft (which must not be usable without consent).
 */

/** Bump when the Specific Terms & Disclaimers change materially. */
export const TERMS_VERSION = '2026-11-30'

// Bumped from `mica-consent` when the two-checkbox flow replaced the
// three-way one; stale records must not satisfy the gate.
export const CONSENT_KEY = 'mica-consent-v2'

export interface ConsentRecord {
  information: boolean
  specificTerms: boolean
  consentedAt: string
  /** TERMS_VERSION the user accepted. Missing on records written before versioning. */
  termsVersion?: string
}

/**
 * Consent given while localStorage refused the write (blocked site data).
 * Kept for the life of this JS realm, so client-side navigation from the
 * landing page to /draft still sees it; a reload asks again.
 */
let memoryConsent: ConsentRecord | null = null

function readStoredRecord(): ConsentRecord | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY)
    if (!stored) return null
    const parsed: unknown = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as ConsentRecord
  } catch {
    return null
  }
}

/** The stored consent record, or the in-memory one when storage is blocked. */
export function getStoredConsent(): ConsentRecord | null {
  return readStoredRecord() ?? memoryConsent
}

/** True when the stored record covers both checkboxes and the current terms. */
export function hasValidConsent(): boolean {
  const consent = getStoredConsent()
  return Boolean(
    consent?.information &&
    consent?.specificTerms &&
    consent.termsVersion === TERMS_VERSION
  )
}

/**
 * Records consent. `persisted` is false when the browser blocks localStorage:
 * consent is then kept in memory and lasts until the page is reloaded.
 */
export function saveConsent(): ConsentRecord & { persisted: boolean } {
  const record: ConsentRecord = {
    information: true,
    specificTerms: true,
    consentedAt: new Date().toISOString(),
    termsVersion: TERMS_VERSION,
  }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(record))
    memoryConsent = null
    return { ...record, persisted: true }
  } catch {
    // Storage blocked: keep consent in memory until the page is reloaded.
    memoryConsent = record
    return { ...record, persisted: false }
  }
}

/**
 * True when localStorage accepts writes. False when the browser blocks site
 * data, in which case saveConsent() falls back to memory.
 */
export function canPersistConsent(): boolean {
  try {
    const probe = `${CONSENT_KEY}-probe`
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

/** Query parameter the landing page reads to open the consent dialog. */
export const CONSENT_NEXT_PARAM = 'next'

/** URL that sends the user to the landing page's consent dialog, then back to `nextPath`. */
export function buildConsentRedirect(nextPath: string): string {
  return `/?consent=required&${CONSENT_NEXT_PARAM}=${encodeURIComponent(nextPath)}`
}

/** Only same-app /draft paths are accepted as a post-consent destination. */
export function getSafeNextPath(
  value: string | null | undefined
): string | null {
  if (!value) return null
  if (!value.startsWith('/draft')) return null
  if (value.startsWith('//') || value.includes('\\')) return null
  return value
}
