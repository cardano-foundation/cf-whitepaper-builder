/**
 * Pure helpers for the landing page's two ways into /draft: starting a new
 * draft and importing a saved JSON draft. Both hand data to /draft through
 * this tab's sessionStorage (see lib/draft-storage.ts).
 */
import { CONSENT_NEXT_PARAM, getSafeNextPath } from '@/lib/consent'
import {
  MAX_DRAFT_FILE_LENGTH,
  type ParseDraftResult,
  parseDraftJson,
} from '@/lib/draft-io'
import {
  DRAFT_HANDOFF_KEY,
  DRAFT_HANDOFF_WARNINGS_KEY,
  TOKEN_TYPE_HANDOFF_KEY,
} from '@/lib/draft-storage'
import type { TokenType } from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'

export type HandoffStorage = Pick<Storage, 'setItem' | 'removeItem'>

/** Prepares /draft to open an empty draft of `tokenType`; returns the URL to open. */
export function handOffNewDraft(
  storage: HandoffStorage,
  tokenType: TokenType
): string {
  storage.removeItem(DRAFT_HANDOFF_KEY)
  storage.removeItem(DRAFT_HANDOFF_WARNINGS_KEY)
  storage.setItem(TOKEN_TYPE_HANDOFF_KEY, tokenType)
  return `/draft?token=${tokenType}`
}

/**
 * Prepares /draft to open an imported draft; returns the URL to open.
 * Throws if the browser refuses to store the draft (quota, blocked storage).
 */
export function handOffImportedDraft(
  storage: HandoffStorage,
  data: WhitepaperData,
  warnings: readonly string[]
): string {
  storage.removeItem(TOKEN_TYPE_HANDOFF_KEY)
  storage.removeItem(DRAFT_HANDOFF_WARNINGS_KEY)
  storage.setItem(DRAFT_HANDOFF_KEY, JSON.stringify(data))
  if (warnings.length > 0) {
    storage.setItem(DRAFT_HANDOFF_WARNINGS_KEY, JSON.stringify(warnings))
  }
  return '/draft'
}

/** UTF-8 needs at most 4 bytes per character, so larger files cannot pass the length check. */
const MAX_DRAFT_FILE_BYTES = MAX_DRAFT_FILE_LENGTH * 4

/** Reads and parses a draft file chosen by the user. Never throws. */
export async function readDraftFile(
  file: Pick<File, 'size' | 'text'>
): Promise<ParseDraftResult> {
  if (file.size > MAX_DRAFT_FILE_BYTES) {
    return { ok: false, error: 'This file is too large to be a draft.' }
  }
  let text: string
  try {
    text = await file.text()
  } catch {
    return { ok: false, error: 'This file could not be read.' }
  }
  return parseDraftJson(text)
}

export interface ConsentRequest {
  /** True when the URL asks the landing page to collect consent. */
  requested: boolean
  /** Where to go after accepting: a safe /draft path, otherwise '/'. */
  next: string
}

/** Reads `?consent=required&next=<path>` (see buildConsentRedirect in lib/consent.ts). */
export function getConsentRequest(params: {
  get(name: string): string | null
}): ConsentRequest {
  return {
    requested: params.get('consent') === 'required',
    next: getSafeNextPath(params.get(CONSENT_NEXT_PARAM)) ?? '/',
  }
}
