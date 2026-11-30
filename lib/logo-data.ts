/**
 * The optional logo stored in a draft (WhitepaperData.logoData): a PNG, JPEG
 * or GIF image as a base64 data URI of at most MAX_LOGO_BYTES decoded bytes.
 * The same rule applies when the logo is uploaded (components/draft/logo.ts),
 * when a draft is imported (lib/othr/draft-migration.ts) and when it is
 * embedded in an export (isSafeImageDataUri in lib/export/ixbrl.ts).
 */
import { isSafeImageDataUri } from '@/lib/export/ixbrl'

export const MAX_LOGO_BYTES = 1024 * 1024

/** Decoded size of a base64 payload, in bytes. */
function base64DecodedLength(payload: string): number {
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0
  return (payload.length / 4) * 3 - padding
}

/** True for a PNG, JPEG or GIF data URI of at most MAX_LOGO_BYTES bytes. */
export function isValidLogoDataUri(value: unknown): value is string {
  if (typeof value !== 'string') return false
  // Cheap bound before the regular expression runs on a huge string.
  if (value.length > Math.ceil(MAX_LOGO_BYTES / 3) * 4 + 32) return false
  if (!isSafeImageDataUri(value)) return false
  const payload = value.slice(value.indexOf(',') + 1)
  return base64DecodedLength(payload) <= MAX_LOGO_BYTES
}
