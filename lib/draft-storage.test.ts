// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  DRAFT_AUTOSAVE_KEY,
  DRAFT_HANDOFF_KEY,
  DRAFT_HANDOFF_WARNINGS_KEY,
  OTHR_EXPORT_FIX_RELEASE_DATE,
  OTHR_REEXPORT_NOTICE_KEY,
  TOKEN_TYPE_HANDOFF_KEY,
  clearAutosave,
  clearDraftHandoff,
  discardAutosave,
  isAutosaveSuspended,
  isSessionStorageAvailable,
  loadAutosave,
  readDraftHandoff,
  resumeAutosave,
  saveAutosave,
} from './draft-storage'

afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

describe('autosave', () => {
  it('round-trips the draft with its timestamp', () => {
    const now = new Date('2026-11-26T09:30:00.000Z')
    expect(
      saveAutosave(
        { version: '2.0.0', tokenType: 'OTHR' },
        {
          unsavedChanges: true,
          now,
        }
      )
    ).toBe('ok')
    const record = loadAutosave()
    expect(record).toEqual({
      savedAt: now.toISOString(),
      unsavedChanges: true,
      draftJson: JSON.stringify({ version: '2.0.0', tokenType: 'OTHR' }),
    })
    clearAutosave()
    expect(loadAutosave()).toBeNull()
  })

  it('ignores writes after the draft was discarded, until resumed', () => {
    saveAutosave({ a: 1 }, { unsavedChanges: true })
    discardAutosave()
    expect(loadAutosave()).toBeNull()
    saveAutosave({ a: 2 }, { unsavedChanges: true })
    expect(loadAutosave()).toBeNull()
    resumeAutosave()
    saveAutosave({ a: 3 }, { unsavedChanges: true })
    expect(loadAutosave()?.draftJson).toBe('{"a":3}')
  })

  it('rejects values that are not autosave envelopes', () => {
    sessionStorage.setItem(DRAFT_AUTOSAVE_KEY, '{"version":"2.0.0"}')
    expect(loadAutosave()).toBeNull()
    sessionStorage.setItem(DRAFT_AUTOSAVE_KEY, 'not json')
    expect(loadAutosave()).toBeNull()
  })

  it('reports a full quota', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(saveAutosave({}, { unsavedChanges: true })).toBe('quota')
    expect(isSessionStorageAvailable()).toBe(true)
  })

  it('reports blocked storage without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    expect(saveAutosave({}, { unsavedChanges: true })).toBe('blocked')
    expect(loadAutosave()).toBeNull()
    expect(isSessionStorageAvailable()).toBe(false)
    expect(readDraftHandoff()).toEqual({
      draftJson: null,
      warnings: [],
      tokenType: null,
    })
  })
})

describe('hand-off', () => {
  it('reads without consuming, then clears', () => {
    sessionStorage.setItem(DRAFT_HANDOFF_KEY, '{"a":1}')
    sessionStorage.setItem(
      DRAFT_HANDOFF_WARNINGS_KEY,
      JSON.stringify(['one', 2, '', 'two'])
    )
    sessionStorage.setItem(TOKEN_TYPE_HANDOFF_KEY, 'ART')
    const first = readDraftHandoff()
    expect(first).toEqual({
      draftJson: '{"a":1}',
      warnings: ['one', 'two'],
      tokenType: 'ART',
    })
    expect(readDraftHandoff()).toEqual(first)
    clearDraftHandoff()
    expect(readDraftHandoff()).toEqual({
      draftJson: null,
      warnings: [],
      tokenType: null,
    })
  })

  it('ignores malformed warnings', () => {
    sessionStorage.setItem(DRAFT_HANDOFF_WARNINGS_KEY, '{"x":1}')
    expect(readDraftHandoff().warnings).toEqual([])
  })
})

describe('discardAutosave', () => {
  it('reports the suspended state until resumeAutosave()', () => {
    expect(isAutosaveSuspended()).toBe(false)
    discardAutosave()
    expect(isAutosaveSuspended()).toBe(true)
    resumeAutosave()
    expect(isAutosaveSuspended()).toBe(false)
  })
})

describe('OTHR re-export notice', () => {
  it('derives the dismissal key from the release date', () => {
    expect(OTHR_EXPORT_FIX_RELEASE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(OTHR_REEXPORT_NOTICE_KEY).toBe(
      `mica-notice-othr-reexport-${OTHR_EXPORT_FIX_RELEASE_DATE}`
    )
  })
})
