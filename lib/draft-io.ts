// Draft file parsing: size limit, JSON parsing, shape check, version check,
// then deep validation and migration (lib/othr/draft-migration.ts). The
// landing page and /draft both call parseDraftJson().
import {
  DRAFT_MAJOR_VERSION,
  getDraftMajorVersion,
  migrateDraft,
} from '@/lib/othr/draft-migration'
import { isTokenType } from '@/lib/token-types'
import { DRAFT_VERSION, type WhitepaperData } from '@/lib/types/whitepaper'

export { DRAFT_VERSION }

export type ParseDraftResult =
  | { ok: true; data: WhitepaperData; warnings: string[] }
  | { ok: false; error: string }

/** Largest draft file accepted, in characters. */
export const MAX_DRAFT_FILE_LENGTH = 5_000_000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * True for objects that look like a draft saved by this app: a string
 * version plus either the OTHR sections or (ART/EMT) the template fields.
 */
export function isWhitepaperDraft(value: unknown): boolean {
  if (!isRecord(value) || typeof value.version !== 'string') return false
  if (isTokenType(value.tokenType) && value.tokenType !== 'OTHR') {
    return isRecord(value.variantFields)
  }
  return isRecord(value.generalInfo) && isRecord(value.partA)
}

export function parseDraftJson(text: string): ParseDraftResult {
  if (text.length > MAX_DRAFT_FILE_LENGTH) {
    return { ok: false, error: 'This file is too large to be a draft.' }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' }
  }
  if (!isWhitepaperDraft(parsed) || !isRecord(parsed)) {
    return { ok: false, error: 'This file is not a white paper draft.' }
  }
  if (parsed.tokenType !== undefined && !isTokenType(parsed.tokenType)) {
    return {
      ok: false,
      error: `This draft is for an unknown token type ("${String(parsed.tokenType).slice(0, 20)}").`,
    }
  }
  if (getDraftMajorVersion(parsed) > DRAFT_MAJOR_VERSION) {
    return {
      ok: false,
      error: `This draft was saved by a newer version of the app (draft version ${String(parsed.version).slice(0, 20)}; this app reads up to ${DRAFT_VERSION}).`,
    }
  }
  const { data, warnings } = migrateDraft(parsed)
  return { ok: true, data, warnings }
}
