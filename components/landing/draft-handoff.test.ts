import { describe, expect, it } from 'vitest'

import { createInitialWhitepaperData } from '@/lib/context/whitepaper-context'
import {
  DRAFT_HANDOFF_KEY,
  DRAFT_HANDOFF_WARNINGS_KEY,
  TOKEN_TYPE_HANDOFF_KEY,
} from '@/lib/draft-storage'

import {
  getConsentRequest,
  handOffImportedDraft,
  handOffNewDraft,
  readDraftFile,
} from './draft-handoff'

class MemoryStorage {
  readonly items = new Map<string, string>()
  setItem(key: string, value: string) {
    this.items.set(key, value)
  }
  removeItem(key: string) {
    this.items.delete(key)
  }
}

function fakeFile(text: string, size = text.length) {
  return { size, text: () => Promise.resolve(text) }
}

describe('handOffNewDraft', () => {
  it('stores only the token type and clears a pending import', () => {
    const storage = new MemoryStorage()
    storage.setItem(DRAFT_HANDOFF_KEY, '{}')
    storage.setItem(DRAFT_HANDOFF_WARNINGS_KEY, '["x"]')

    expect(handOffNewDraft(storage, 'ART')).toBe('/draft?token=ART')
    expect(storage.items.get(TOKEN_TYPE_HANDOFF_KEY)).toBe('ART')
    expect(storage.items.has(DRAFT_HANDOFF_KEY)).toBe(false)
    expect(storage.items.has(DRAFT_HANDOFF_WARNINGS_KEY)).toBe(false)
  })
})

describe('handOffImportedDraft', () => {
  it('stores the data and the warnings and clears the token type', () => {
    const storage = new MemoryStorage()
    storage.setItem(TOKEN_TYPE_HANDOFF_KEY, 'EMT')
    const data = createInitialWhitepaperData('OTHR')

    expect(handOffImportedDraft(storage, data, ['Field X was dropped'])).toBe(
      '/draft'
    )
    expect(storage.items.has(TOKEN_TYPE_HANDOFF_KEY)).toBe(false)
    expect(JSON.parse(storage.items.get(DRAFT_HANDOFF_KEY) ?? 'null')).toEqual(
      data
    )
    expect(
      JSON.parse(storage.items.get(DRAFT_HANDOFF_WARNINGS_KEY) ?? 'null')
    ).toEqual(['Field X was dropped'])
  })

  it('removes stale warnings when there are none', () => {
    const storage = new MemoryStorage()
    storage.setItem(DRAFT_HANDOFF_WARNINGS_KEY, '["old"]')
    handOffImportedDraft(storage, createInitialWhitepaperData('OTHR'), [])
    expect(storage.items.has(DRAFT_HANDOFF_WARNINGS_KEY)).toBe(false)
  })

  it('lets storage errors reach the caller', () => {
    const storage = {
      setItem() {
        throw new Error('QuotaExceededError')
      },
      removeItem() {},
    }
    expect(() =>
      handOffImportedDraft(storage, createInitialWhitepaperData('OTHR'), [])
    ).toThrow('QuotaExceededError')
  })
})

describe('readDraftFile', () => {
  it('parses a saved draft', async () => {
    const data = createInitialWhitepaperData('OTHR')
    const result = await readDraftFile(fakeFile(JSON.stringify(data)))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data.tokenType).toBe('OTHR')
  })

  it('rejects non-JSON and non-draft files with a message', async () => {
    const notJson = await readDraftFile(fakeFile('hello'))
    expect(notJson.ok).toBe(false)
    if (!notJson.ok) expect(notJson.error).toMatch(/\S/)

    const notDraft = await readDraftFile(fakeFile('{"foo":1}'))
    expect(notDraft.ok).toBe(false)
  })

  it('rejects files that are far too large without reading them', async () => {
    let read = false
    const result = await readDraftFile({
      size: 100_000_000,
      text: () => {
        read = true
        return Promise.resolve('{}')
      },
    })
    expect(result.ok).toBe(false)
    expect(read).toBe(false)
  })

  it('reports unreadable files', async () => {
    const result = await readDraftFile({
      size: 10,
      text: () => Promise.reject(new Error('NotReadableError')),
    })
    expect(result).toEqual({ ok: false, error: 'This file could not be read.' })
  })
})

describe('getConsentRequest', () => {
  it('reads the consent request and a safe next path', () => {
    expect(
      getConsentRequest(
        new URLSearchParams('consent=required&next=%2Fdraft%3Ftoken%3DART')
      )
    ).toEqual({ requested: true, next: '/draft?token=ART' })
  })

  it('falls back to the landing page for unsafe or missing next paths', () => {
    for (const next of ['https://evil.example', '//evil.example', '/other']) {
      expect(
        getConsentRequest(new URLSearchParams({ consent: 'required', next }))
          .next
      ).toBe('/')
    }
    expect(getConsentRequest(new URLSearchParams('consent=required'))).toEqual({
      requested: true,
      next: '/',
    })
  })

  it('is not requested without consent=required', () => {
    expect(
      getConsentRequest(new URLSearchParams('next=/draft')).requested
    ).toBe(false)
  })
})
