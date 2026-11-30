/**
 * Descriptive, filesystem-safe names for saved drafts and exports, e.g.
 * `acme-white-paper-2026-11-26.xhtml` or `acme-white-paper-draft-2026-11-26.json`.
 */

const MAX_SLUG_LENGTH = 48

/** Lowercase ASCII slug: letters, digits and single dashes only. */
export function toFileSlug(value: string | null | undefined): string {
  if (!value) return ''
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '')
}

/** Local calendar date as YYYY-MM-DD (not UTC, so it matches the user's day). */
export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export type WhitePaperFileKind = 'xhtml' | 'draft'

export interface WhitePaperFileNameInput {
  /** Preferred label, usually the token abbreviation. */
  abbreviation?: string | null
  /** Used when the abbreviation is empty or has no usable characters. */
  name?: string | null
  /** Last resort, e.g. 'OTHR'. */
  tokenType: string
  kind: WhitePaperFileKind
  date?: Date
}

export function buildWhitePaperFileName({
  abbreviation,
  name,
  tokenType,
  kind,
  date = new Date(),
}: WhitePaperFileNameInput): string {
  const slug =
    toFileSlug(abbreviation) || toFileSlug(name) || toFileSlug(tokenType)
  const stem = slug ? `${slug}-white-paper` : 'white-paper'
  const day = toLocalIsoDate(date)
  return kind === 'xhtml' ? `${stem}-${day}.xhtml` : `${stem}-draft-${day}.json`
}
