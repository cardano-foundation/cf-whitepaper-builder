// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  CONSENT_KEY,
  TERMS_VERSION,
  canPersistConsent,
  getStoredConsent,
  hasValidConsent,
  saveConsent,
} from './consent'

function blockStorage() {
  const blocked = () => {
    throw new DOMException('The operation is insecure.', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
}

afterEach(() => {
  vi.restoreAllMocks()
  // A successful save clears any in-memory consent left by a blocked test.
  saveConsent()
  localStorage.clear()
})

describe('consent', () => {
  it('stores consent for the current terms in localStorage', () => {
    localStorage.clear()
    expect(hasValidConsent()).toBe(false)
    const record = saveConsent()
    expect(record.persisted).toBe(true)
    expect(JSON.parse(localStorage.getItem(CONSENT_KEY) ?? '{}')).toMatchObject(
      { information: true, specificTerms: true, termsVersion: TERMS_VERSION }
    )
    expect(hasValidConsent()).toBe(true)
  })

  it('keeps consent in memory when the browser blocks localStorage', () => {
    localStorage.clear()
    blockStorage()
    expect(hasValidConsent()).toBe(false)
    const record = saveConsent()
    expect(record.persisted).toBe(false)
    expect(hasValidConsent()).toBe(true)
    expect(getStoredConsent()?.termsVersion).toBe(TERMS_VERSION)
  })

  it('prefers a readable stored record over the in-memory one', () => {
    blockStorage()
    saveConsent()
    vi.restoreAllMocks()
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        information: true,
        specificTerms: true,
        consentedAt: '2026-01-01T00:00:00.000Z',
        termsVersion: 'older',
      })
    )
    expect(getStoredConsent()?.termsVersion).toBe('older')
    expect(hasValidConsent()).toBe(false)
  })

  it('reports whether consent can be persisted', () => {
    expect(canPersistConsent()).toBe(true)
    expect(localStorage.getItem(`${CONSENT_KEY}-probe`)).toBeNull()
    blockStorage()
    expect(canPersistConsent()).toBe(false)
  })
})
