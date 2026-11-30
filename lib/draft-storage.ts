/**
 * sessionStorage keys shared by the landing page and /draft, plus safe
 * accessors for them. Drafts live only in this browser tab's sessionStorage;
 * nothing is sent to a server.
 *
 * Every accessor catches storage errors: browsers that block site data throw
 * a SecurityError on access, and a full quota throws on write.
 */

/** One-shot hand-off of an imported draft from the landing page to /draft. */
export const DRAFT_HANDOFF_KEY = 'whitepaper-draft'

/** One-shot hand-off of the token type chosen on the landing page. */
export const TOKEN_TYPE_HANDOFF_KEY = 'whitepaper-token-type'

/** Continuous autosave of the draft being edited in this tab. */
export const DRAFT_AUTOSAVE_KEY = 'whitepaper-autosave'

/** Import warnings (JSON string[]) handed from the landing page to /draft with the draft. */
export const DRAFT_HANDOFF_WARNINGS_KEY = 'whitepaper-draft-warnings'

/**
 * Date (YYYY-MM-DD) of the release that fixed the OTHR export. The re-export
 * notice tells users who exported before this date to export again.
 * RELEASE CHECKLIST: set it to the actual production deploy date.
 */
export const OTHR_EXPORT_FIX_RELEASE_DATE = '2026-11-30'

/**
 * localStorage flag: the user dismissed the one-time notice that OTHR exports
 * made before OTHR_EXPORT_FIX_RELEASE_DATE were incomplete.
 */
export const OTHR_REEXPORT_NOTICE_KEY = `mica-notice-othr-reexport-${OTHR_EXPORT_FIX_RELEASE_DATE}`

export type StorageWriteResult = 'ok' | 'quota' | 'blocked'

function getSessionStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.sessionStorage
  } catch {
    return null
  }
}

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage
  } catch {
    return null
  }
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    // Legacy WebKit / old Firefox codes
    error.code === 22 ||
    error.code === 1014
  )
}

export function readSession(key: string): string | null {
  try {
    return getSessionStorage()?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeSession(key: string, value: string): StorageWriteResult {
  const storage = getSessionStorage()
  if (!storage) return 'blocked'
  try {
    storage.setItem(key, value)
    return 'ok'
  } catch (error) {
    return isQuotaError(error) ? 'quota' : 'blocked'
  }
}

export function removeSession(key: string): void {
  try {
    getSessionStorage()?.removeItem(key)
  } catch {
    // Storage blocked: nothing to remove.
  }
}

export function readLocal(key: string): string | null {
  try {
    return getLocalStorage()?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeLocal(key: string, value: string): StorageWriteResult {
  const storage = getLocalStorage()
  if (!storage) return 'blocked'
  try {
    storage.setItem(key, value)
    return 'ok'
  } catch (error) {
    return isQuotaError(error) ? 'quota' : 'blocked'
  }
}

/** True when this tab can read and write sessionStorage. */
export function isSessionStorageAvailable(): boolean {
  const storage = getSessionStorage()
  if (!storage) return false
  const probe = '__whitepaper_storage_probe__'
  try {
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return true
  } catch (error) {
    // A full quota still means storage works; the autosave reports the quota itself.
    return isQuotaError(error)
  }
}

// ---------------------------------------------------------------------------
// Autosave
// ---------------------------------------------------------------------------

const AUTOSAVE_FORMAT = 1

/** Set by discardAutosave(): late writes (e.g. a flush on unmount) are dropped. */
let autosaveSuspended = false

interface AutosaveEnvelope {
  format: typeof AUTOSAVE_FORMAT
  savedAt: string
  /** False when the same content was also saved to a JSON file. */
  unsavedChanges: boolean
  data: unknown
}

export interface AutosaveRecord {
  /** ISO timestamp of the autosave. */
  savedAt: string
  /** True when the autosaved content was never written to a JSON file. */
  unsavedChanges: boolean
  /** The draft as JSON text. Always run it through parseDraftJson() before use. */
  draftJson: string
}

export interface SaveAutosaveOptions {
  unsavedChanges: boolean
  now?: Date
}

/** Writes the draft to this tab's autosave slot. Never throws. */
export function saveAutosave(
  data: unknown,
  { unsavedChanges, now = new Date() }: SaveAutosaveOptions
): StorageWriteResult {
  if (autosaveSuspended) return 'ok'
  const envelope: AutosaveEnvelope = {
    format: AUTOSAVE_FORMAT,
    savedAt: now.toISOString(),
    unsavedChanges,
    data,
  }
  let serialized: string
  try {
    serialized = JSON.stringify(envelope)
  } catch {
    return 'blocked'
  }
  return writeSession(DRAFT_AUTOSAVE_KEY, serialized)
}

/**
 * Reads this tab's autosave. Returns null when there is none, storage is
 * blocked or the stored value is not an autosave envelope (the caller should
 * then clear it). The draft itself is not validated here.
 */
export function loadAutosave(): AutosaveRecord | null {
  const raw = readSession(DRAFT_AUTOSAVE_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const envelope = parsed as Partial<AutosaveEnvelope>
    if (envelope.format !== AUTOSAVE_FORMAT) return null
    if (typeof envelope.savedAt !== 'string') return null
    if (!envelope.data || typeof envelope.data !== 'object') return null
    return {
      savedAt: envelope.savedAt,
      unsavedChanges: envelope.unsavedChanges !== false,
      draftJson: JSON.stringify(envelope.data),
    }
  } catch {
    return null
  }
}

/** True when an autosave value exists, readable or not. */
export function hasAutosaveValue(): boolean {
  return readSession(DRAFT_AUTOSAVE_KEY) !== null
}

export function clearAutosave(): void {
  removeSession(DRAFT_AUTOSAVE_KEY)
}

/**
 * Deletes the autosave because the user discarded the draft, and ignores
 * autosave writes until resumeAutosave() (called when a new editor mounts),
 * so a pending write from the discarded draft cannot bring it back.
 */
export function discardAutosave(): void {
  autosaveSuspended = true
  clearAutosave()
}

export function resumeAutosave(): void {
  autosaveSuspended = false
}

/**
 * True between discardAutosave() and resumeAutosave(): the user has already
 * chosen to throw the draft away, so the page must not ask again on unload.
 */
export function isAutosaveSuspended(): boolean {
  return autosaveSuspended
}

// ---------------------------------------------------------------------------
// Landing page hand-off
// ---------------------------------------------------------------------------

export interface DraftHandoff {
  /** Imported draft JSON, or null when the landing page handed none over. */
  draftJson: string | null
  /** Import warnings recorded by the landing page. */
  warnings: string[]
  /** Token type chosen on the landing page for a new draft (unvalidated). */
  tokenType: string | null
}

function parseWarnings(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is string => typeof item === 'string' && item.length > 0
    )
  } catch {
    return []
  }
}

/** Reads the hand-off without removing it (safe to call more than once). */
export function readDraftHandoff(): DraftHandoff {
  return {
    draftJson: readSession(DRAFT_HANDOFF_KEY),
    warnings: parseWarnings(readSession(DRAFT_HANDOFF_WARNINGS_KEY)),
    tokenType: readSession(TOKEN_TYPE_HANDOFF_KEY),
  }
}

/** Removes the hand-off keys once /draft has taken them over. */
export function clearDraftHandoff(): void {
  removeSession(DRAFT_HANDOFF_KEY)
  removeSession(DRAFT_HANDOFF_WARNINGS_KEY)
  removeSession(TOKEN_TYPE_HANDOFF_KEY)
}
