/**
 * Decides which draft /draft opens with. Priority:
 *   1. a draft imported on the landing page (one-shot hand-off),
 *   2. a token type chosen on the landing page ("start a new draft"),
 *   3. this tab's autosave (reload, crash recovery),
 *   4. a fresh draft for ?token= (default OTHR).
 * All stored JSON goes through parseDraftJson so old or malformed data is
 * validated and migrated the same way as a file import.
 */
import { parseDraftJson } from '@/lib/draft-io'
import type { AutosaveRecord } from '@/lib/draft-storage'
import { isTokenType } from '@/lib/token-types'
import type { TokenType } from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'

export type InitialDraftSource = 'handoff' | 'autosave' | 'fresh'

export interface SupersededAutosave {
  savedAt: string
  data: WhitepaperData
}

export interface InitialDraft {
  source: InitialDraftSource
  tokenType: TokenType
  /** Data to load into the editor; null for a fresh draft. */
  data: WhitepaperData | null
  /** Import warnings to show (hand-off or migration). */
  warnings: string[]
  /** Problems with stored data that was skipped. */
  errors: string[]
  /** When source is 'autosave': the autosave time. */
  restoredAt: string | null
  /** True when the loaded content has not been saved to a JSON file. */
  startsDirty: boolean
  /** An autosave with unsaved changes that a new draft replaced. */
  supersededAutosave: SupersededAutosave | null
  /** True when the stored autosave is unreadable and should be removed. */
  discardAutosave: boolean
}

export interface InitialDraftInput {
  handoffDraftJson: string | null
  handoffWarnings: string[]
  handoffTokenType: string | null
  queryTokenType: string | null
  autosave: AutosaveRecord | null
  /** An autosave value exists but is not a readable envelope. */
  autosaveUnreadable?: boolean
  /** Ignore stored data and start a fresh draft of this type. */
  forceFresh?: TokenType | null
}

function fresh(
  tokenType: TokenType,
  extra: Partial<InitialDraft> = {}
): InitialDraft {
  return {
    source: 'fresh',
    tokenType,
    data: null,
    warnings: [],
    errors: [],
    restoredAt: null,
    startsDirty: false,
    supersededAutosave: null,
    discardAutosave: false,
    ...extra,
  }
}

export function resolveInitialDraft(input: InitialDraftInput): InitialDraft {
  const queryType: TokenType = isTokenType(input.queryTokenType)
    ? input.queryTokenType
    : 'OTHR'

  if (input.forceFresh) return fresh(input.forceFresh)

  const errors: string[] = []

  const autosave = input.autosave
  const parsedAutosave = autosave ? parseDraftJson(autosave.draftJson) : null
  const autosaveUnreadable =
    Boolean(input.autosaveUnreadable) ||
    (parsedAutosave !== null && !parsedAutosave.ok)
  /** Unsaved autosaved work that a hand-off would silently overwrite. */
  const unsavedAutosave: SupersededAutosave | null =
    autosave && parsedAutosave?.ok && autosave.unsavedChanges
      ? { savedAt: autosave.savedAt, data: parsedAutosave.data }
      : null

  if (input.handoffDraftJson !== null) {
    const parsed = parseDraftJson(input.handoffDraftJson)
    if (parsed.ok) {
      // Importing a file replaces the autosave like "start a new draft"
      // does, so offer the unsaved work the same way, unless it is the
      // same content.
      const superseded =
        unsavedAutosave &&
        draftSnapshot(unsavedAutosave.data) !== draftSnapshot(parsed.data)
          ? unsavedAutosave
          : null
      return {
        ...fresh(parsed.data.tokenType),
        source: 'handoff',
        data: parsed.data,
        warnings: [...input.handoffWarnings, ...parsed.warnings],
        supersededAutosave: superseded,
        discardAutosave: autosaveUnreadable,
      }
    }
    errors.push(`The imported draft could not be opened: ${parsed.error}`)
  }

  if (isTokenType(input.handoffTokenType)) {
    // Explicit "start a new draft" from the landing page.
    return fresh(input.handoffTokenType, {
      errors,
      supersededAutosave: unsavedAutosave,
      discardAutosave: autosaveUnreadable,
    })
  }

  if (autosave && parsedAutosave?.ok) {
    return {
      ...fresh(parsedAutosave.data.tokenType),
      source: 'autosave',
      data: parsedAutosave.data,
      warnings: parsedAutosave.warnings,
      errors,
      restoredAt: autosave.savedAt,
      startsDirty: autosave.unsavedChanges,
    }
  }

  if (autosaveUnreadable) {
    errors.push(
      'The autosaved draft in this tab could not be read and was discarded.'
    )
  }
  return fresh(queryType, { errors, discardAutosave: autosaveUnreadable })
}

/**
 * Comparable form of a draft for "unsaved changes" checks. Timestamps are
 * left out because the reducer refreshes them on every update.
 */
export function draftSnapshot(data: WhitepaperData): string {
  return JSON.stringify({ ...data, createdAt: null, updatedAt: null })
}
