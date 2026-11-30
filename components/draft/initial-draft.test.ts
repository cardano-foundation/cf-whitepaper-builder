import { describe, expect, it } from 'vitest'

import {
  createInitialWhitepaperData,
  normalizeWhitepaperData,
} from '@/lib/context/whitepaper-context'
import { parseDraftJson } from '@/lib/draft-io'
import type { AutosaveRecord } from '@/lib/draft-storage'

import {
  type InitialDraftInput,
  draftSnapshot,
  resolveInitialDraft,
} from './initial-draft'

const artJson = JSON.stringify(createInitialWhitepaperData('ART'))
const emtJson = JSON.stringify(createInitialWhitepaperData('EMT'))

const autosave = (
  draftJson: string,
  unsavedChanges = true
): AutosaveRecord => ({
  savedAt: '2026-11-26T10:00:00.000Z',
  unsavedChanges,
  draftJson,
})

const base: InitialDraftInput = {
  handoffDraftJson: null,
  handoffWarnings: [],
  handoffTokenType: null,
  queryTokenType: null,
  autosave: null,
}

describe('resolveInitialDraft', () => {
  it('starts a fresh OTHR draft by default', () => {
    const result = resolveInitialDraft(base)
    expect(result.source).toBe('fresh')
    expect(result.tokenType).toBe('OTHR')
    expect(result.data).toBeNull()
  })

  it('uses a valid ?token for a fresh draft', () => {
    expect(
      resolveInitialDraft({ ...base, queryTokenType: 'EMT' }).tokenType
    ).toBe('EMT')
    expect(
      resolveInitialDraft({ ...base, queryTokenType: 'xyz' }).tokenType
    ).toBe('OTHR')
  })

  it('restores the logo saved with the autosave', () => {
    const logoData = 'data:image/png;base64,iVBORw0KGgoAAAAA'
    const result = resolveInitialDraft({
      ...base,
      autosave: autosave(
        JSON.stringify({ ...createInitialWhitepaperData('OTHR'), logoData })
      ),
    })
    expect(result.data?.logoData).toBe(logoData)
  })

  it('prefers the landing hand-off over the autosave', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffDraftJson: artJson,
      handoffWarnings: ['Old format migrated'],
      autosave: autosave(emtJson),
    })
    expect(result.source).toBe('handoff')
    expect(result.tokenType).toBe('ART')
    expect(result.warnings).toContain('Old format migrated')
    expect(result.startsDirty).toBe(false)
  })

  it('offers unsaved autosave content that an imported draft replaces', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffDraftJson: artJson,
      autosave: autosave(emtJson, true),
    })
    expect(result.source).toBe('handoff')
    expect(result.supersededAutosave?.data.tokenType).toBe('EMT')
    expect(result.supersededAutosave?.savedAt).toBe('2026-11-26T10:00:00.000Z')
  })

  it('does not offer the autosave on import when it was saved or is the same draft', () => {
    expect(
      resolveInitialDraft({
        ...base,
        handoffDraftJson: artJson,
        autosave: autosave(emtJson, false),
      }).supersededAutosave
    ).toBeNull()
    expect(
      resolveInitialDraft({
        ...base,
        handoffDraftJson: artJson,
        autosave: autosave(artJson, true),
      }).supersededAutosave
    ).toBeNull()
  })

  it('discards an unreadable autosave when a draft is imported', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffDraftJson: artJson,
      autosave: autosave('{"version": 1}'),
    })
    expect(result.source).toBe('handoff')
    expect(result.discardAutosave).toBe(true)
    expect(result.supersededAutosave).toBeNull()
  })

  it('reports a broken hand-off and falls back to the autosave', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffDraftJson: '{not json',
      autosave: autosave(emtJson),
    })
    expect(result.source).toBe('autosave')
    expect(result.tokenType).toBe('EMT')
    expect(result.errors[0]).toMatch(/imported draft could not be opened/)
  })

  it('restores the autosave over ?token and keeps its token type', () => {
    const result = resolveInitialDraft({
      ...base,
      queryTokenType: 'OTHR',
      autosave: autosave(artJson, false),
    })
    expect(result.source).toBe('autosave')
    expect(result.tokenType).toBe('ART')
    expect(result.restoredAt).toBe('2026-11-26T10:00:00.000Z')
    expect(result.startsDirty).toBe(false)
  })

  it('starts a new draft when the landing page chose a token type, keeping unsaved autosave content available', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffTokenType: 'EMT',
      autosave: autosave(artJson, true),
    })
    expect(result.source).toBe('fresh')
    expect(result.tokenType).toBe('EMT')
    expect(result.supersededAutosave?.data.tokenType).toBe('ART')
  })

  it('does not offer an autosave that was already saved to a file', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffTokenType: 'EMT',
      autosave: autosave(artJson, false),
    })
    expect(result.supersededAutosave).toBeNull()
  })

  it('discards an unreadable autosave', () => {
    const result = resolveInitialDraft({
      ...base,
      autosave: autosave('{"version": 1}'),
    })
    expect(result.source).toBe('fresh')
    expect(result.discardAutosave).toBe(true)
    expect(result.errors[0]).toMatch(/could not be read/)
  })

  it('honours forceFresh', () => {
    const result = resolveInitialDraft({
      ...base,
      handoffDraftJson: artJson,
      autosave: autosave(emtJson),
      forceFresh: 'OTHR',
    })
    expect(result.source).toBe('fresh')
    expect(result.tokenType).toBe('OTHR')
  })
})

describe('draftSnapshot', () => {
  it('ignores timestamps', () => {
    const a = createInitialWhitepaperData('OTHR')
    const b = { ...a, createdAt: 'x', updatedAt: 'y' }
    expect(draftSnapshot(a)).toBe(draftSnapshot(b))
  })
})

describe('unsaved-changes baseline', () => {
  // The editor records draftSnapshot(parsed) as "saved" and then loads the
  // draft with setData(), which normalises it again. Both must agree, or a
  // freshly loaded file would count as changed.
  it.each(['OTHR', 'ART', 'EMT'] as const)(
    'is stable when a parsed %s draft is normalised again',
    (tokenType) => {
      const parsed = parseDraftJson(
        JSON.stringify(createInitialWhitepaperData(tokenType))
      )
      expect(parsed.ok).toBe(true)
      if (!parsed.ok) return
      expect(
        draftSnapshot(normalizeWhitepaperData(parsed.data, tokenType))
      ).toBe(draftSnapshot(parsed.data))
    }
  )
})
