/**
 * Parses `xml` as application/xhtml+xml with the platform DOMParser and
 * reports the first parser error. Works in browsers (Chromium, Firefox,
 * WebKit) and under vitest's jsdom environment.
 *
 * Where no DOMParser exists (plain Node), the check cannot run and the result
 * is `{ ok: true, checked: false }`.
 */
export interface WellFormedResult {
  ok: boolean
  error?: string
  /** False when no XML parser was available and nothing was checked. */
  checked?: boolean
}

const MAX_MESSAGE_LENGTH = 300

function describeParserError(element: Element): string {
  // Chromium/WebKit wrap the message in <div>/<h3> children; Firefox puts the
  // message first and the offending source line in a <sourcetext> child.
  const sourceText = Array.from(element.getElementsByTagName('sourcetext'))
    .map((node) => node.textContent ?? '')
    .join('')
  const details = element.getElementsByTagName('div')[0]?.textContent
  let message = (details ?? element.textContent ?? '').replace(sourceText, '')
  message = message.replace(/\s+/g, ' ').trim()
  if (!message) message = 'The document is not well-formed XML.'
  return message.length > MAX_MESSAGE_LENGTH
    ? `${message.slice(0, MAX_MESSAGE_LENGTH - 1)}…`
    : message
}

export function checkWellFormedXhtml(xml: string): WellFormedResult {
  if (typeof DOMParser === 'undefined') return { ok: true, checked: false }
  let doc: Document
  try {
    doc = new DOMParser().parseFromString(xml, 'application/xhtml+xml')
  } catch (error) {
    return {
      ok: false,
      checked: true,
      error: error instanceof Error ? error.message : String(error),
    }
  }
  const parserError = doc.getElementsByTagNameNS('*', 'parsererror')[0]
  if (parserError) {
    return { ok: false, checked: true, error: describeParserError(parserError) }
  }
  return { ok: true, checked: true }
}
