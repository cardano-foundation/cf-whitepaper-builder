/**
 * Logo upload rules for the export. ESMA's Reporting Manual (Guidance 2.4.1)
 * allows PNG, GIF, SVG and JPEG images in a filed document; SVG is not
 * accepted here because it can carry script and markup into the XHTML. The
 * exporters embed the same three formats (isSafeImageDataUri in
 * lib/export/ixbrl.ts).
 */
import { MAX_LOGO_BYTES } from '@/lib/logo-data'

export { MAX_LOGO_BYTES }

export const LOGO_ACCEPT = 'image/png,image/jpeg,image/gif'

export type LogoMimeType = 'image/png' | 'image/jpeg' | 'image/gif'

const ALLOWED_TYPES: readonly LogoMimeType[] = [
  'image/png',
  'image/jpeg',
  'image/gif',
]

export type LogoResult =
  | { ok: true; dataUrl: string; mimeType: LogoMimeType }
  | { ok: false; error: string }

/** Detects PNG, JPEG or GIF from the file's first bytes. */
export function sniffLogoType(bytes: Uint8Array): LogoMimeType | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg'
  }
  if (bytes.length >= 6) {
    const signature = String.fromCharCode(...bytes.subarray(0, 6))
    if (signature === 'GIF87a' || signature === 'GIF89a') return 'image/gif'
  }
  return null
}

function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Checks the browser-reported type and size before the file is read. */
export function checkLogoFile(file: {
  type: string
  size: number
}): string | null {
  if (!ALLOWED_TYPES.includes(file.type as LogoMimeType)) {
    return 'Use a PNG, JPEG or GIF image. SVG, WebP and other formats are not accepted.'
  }
  if (file.size > MAX_LOGO_BYTES) {
    return `The logo is ${formatMegabytes(file.size)}. Use an image of 1 MB or less.`
  }
  if (file.size === 0) {
    return 'This file is empty.'
  }
  return null
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

/** Builds a data URL from the file's bytes, using the sniffed (not claimed) type. */
export function logoBytesToDataUrl(bytes: Uint8Array): LogoResult {
  if (bytes.length > MAX_LOGO_BYTES) {
    return {
      ok: false,
      error: `The logo is ${formatMegabytes(bytes.length)}. Use an image of 1 MB or less.`,
    }
  }
  const mimeType = sniffLogoType(bytes)
  if (!mimeType) {
    return {
      ok: false,
      error:
        'This file is not a valid PNG, JPEG or GIF image. Export the logo again from your design tool.',
    }
  }
  return {
    ok: true,
    mimeType,
    dataUrl: `data:${mimeType};base64,${bytesToBase64(bytes)}`,
  }
}

/** Validates and reads a logo file chosen by the user. */
export async function readLogoFile(file: File): Promise<LogoResult> {
  const error = checkLogoFile(file)
  if (error) return { ok: false, error }
  try {
    const buffer = await file.arrayBuffer()
    return logoBytesToDataUrl(new Uint8Array(buffer))
  } catch {
    return { ok: false, error: 'The file could not be read. Try again.' }
  }
}
