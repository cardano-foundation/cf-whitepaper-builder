/**
 * Request guards for /api/feedback. Pure functions over standard Request /
 * Headers objects so they can be unit-tested without a server.
 */

/** True when the Content-Type media type is exactly application/json. */
export function isJsonContentType(value: string | null): boolean {
  if (!value) return false
  const mediaType = value.split(';', 1)[0]?.trim().toLowerCase()
  return mediaType === 'application/json'
}

function hostOf(origin: string): string | null {
  try {
    return new URL(origin).host.toLowerCase()
  } catch {
    return null
  }
}

/**
 * Accepts only requests a browser sent from a page of this site:
 * - `Sec-Fetch-Site`, when present, must be `same-origin`;
 * - `Origin`, when present, must have the same host as the request;
 * - at least one of the two must be present (every current browser sends
 *   Origin on a fetch POST).
 *
 * Non-browser clients can forge these headers; this check stops cross-site
 * requests from other people's browsers, not scripts. Rate limiting covers
 * the rest.
 */
export function isSameOriginRequest(headers: Headers): boolean {
  const fetchSite = headers.get('sec-fetch-site')
  if (fetchSite !== null && fetchSite.toLowerCase() !== 'same-origin') {
    return false
  }

  const origin = headers.get('origin')
  if (origin === null) return fetchSite !== null

  const originHost = hostOf(origin)
  if (!originHost) return false

  const hosts = [headers.get('host'), headers.get('x-forwarded-host')]
    .flatMap((h) => (h ? h.split(',') : []))
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
  return hosts.includes(originHost)
}

const MAX_IP_LENGTH = 64

/**
 * Best-effort client address for rate limiting. On Vercel both headers are
 * set by the platform; elsewhere they may be forged, which only weakens the
 * per-client limit (the global cap still applies).
 */
export function getClientIp(headers: Headers): string {
  const realIp = headers.get('x-real-ip')?.trim()
  const forwarded = headers.get('x-forwarded-for')?.split(',', 1)[0]?.trim()
  const ip = realIp || forwarded
  if (!ip || ip.length > MAX_IP_LENGTH) return 'unknown'
  return ip
}

export type BodyReadResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'too_large' | 'unreadable' }

/**
 * Reads the request body as UTF-8, stopping as soon as it exceeds
 * `maxBytes` (Content-Length is checked first but not trusted).
 */
export async function readBodyWithLimit(
  request: Request,
  maxBytes: number
): Promise<BodyReadResult> {
  const declared = request.headers.get('content-length')
  if (declared !== null) {
    const length = Number(declared)
    if (Number.isFinite(length) && length > maxBytes) {
      return { ok: false, reason: 'too_large' }
    }
  }
  if (!request.body) return { ok: true, text: '' }

  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let received = 0
  let text = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      received += value.byteLength
      if (received > maxBytes) {
        await reader.cancel().catch(() => undefined)
        return { ok: false, reason: 'too_large' }
      }
      text += decoder.decode(value, { stream: true })
    }
    text += decoder.decode()
    return { ok: true, text }
  } catch {
    return { ok: false, reason: 'unreadable' }
  }
}
