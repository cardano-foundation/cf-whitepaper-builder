/**
 * Serialisation helpers for Inline XBRL (iXBRL 1.1) documents, shared by the
 * OTHR renderer and available to the ART/EMT exporter. Everything here is
 * pure and framework-free so it can be unit-tested under plain Node.
 *
 * References:
 * - ESMA MiCA White Paper Reporting Manual v1.0 (July 2025)
 * - XBRL Extensible Enumerations 2.0, Inline XBRL Transformation Registry 4
 */

export const XBRL_NAMESPACES = {
  xhtml: 'http://www.w3.org/1999/xhtml',
  xbrli: 'http://www.xbrl.org/2003/instance',
  xbrldi: 'http://xbrl.org/2006/xbrldi',
  link: 'http://www.xbrl.org/2003/linkbase',
  xlink: 'http://www.w3.org/1999/xlink',
  ix: 'http://www.xbrl.org/2013/inlineXBRL',
  ixt4: 'http://www.xbrl.org/inlineXBRL/transformation/2020-02-12',
  iso4217: 'http://www.xbrl.org/2003/iso4217',
  utr: 'http://www.xbrl.org/2009/utr',
} as const

/** Entity identifier scheme for an ISO 17442 LEI (Reporting Manual Guidance 2.1.1). */
export const LEI_SCHEME = 'http://standards.iso.org/iso/17442'

/** Namespace of the ESMA MiCA taxonomy 2025-03-31 (all tables). */
export const MICA_TAXONOMY_NAMESPACE =
  'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/'

/**
 * Entity identifier scheme for an identifier "required pursuant to
 * applicable national law" (no LEI). One rule for every table (OTHR, ART,
 * EMT):
 *
 *   scheme = expanded name of the taxonomy concept that holds the identifier
 *            (`<MiCA namespace>#<concept local name>`)
 *
 * ESMA, the ITS and the Reporting Manual (Guidance 2.1.1) define a scheme
 * only for the LEI. Using the concept's expanded name makes the scheme state
 * exactly what the value is, and it is a valid xs:anyURI. Pass the local
 * name of the concept the user filled in, e.g.
 * `OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw`
 * (Table 2 A.7) or the issuer's national identifier concept of Table 3/4.
 */
export function buildNationalIdentifierScheme(
  conceptLocalName: string
): string {
  const local = conceptLocalName.startsWith('mica:')
    ? conceptLocalName.slice('mica:'.length)
    : conceptLocalName
  if (!/^[A-Za-z_][A-Za-z0-9._-]*$/.test(local)) {
    throw new Error(`Not a taxonomy concept local name: ${conceptLocalName}`)
  }
  return `${MICA_TAXONOMY_NAMESPACE}#${local}`
}

/** Namespace of the XBRL International country taxonomy used by the MiCA taxonomy. */
export const COUNTRY_ENUM_NAMESPACE = 'https://xbrl.org/2024/iso3166'
/** Namespace of the XBRL International currency taxonomy used by the MiCA taxonomy. */
export const CURRENCY_ENUM_NAMESPACE = 'http://www.xbrl.org/2003/iso4217'

/** Expanded-name URI of a country member, e.g. `https://xbrl.org/2024/iso3166#DE`. */
export function countryEnumUri(alpha2: string): string {
  return `${COUNTRY_ENUM_NAMESPACE}#${alpha2}`
}

/** Expanded-name URI of a currency member, e.g. `http://www.xbrl.org/2003/iso4217#EUR`. */
export function currencyEnumUri(code: string): string {
  return `${CURRENCY_ENUM_NAMESPACE}#${code}`
}

export function isCountryEnumUri(uri: string): boolean {
  return /^https:\/\/xbrl\.org\/2024\/iso3166#[A-Z]{2}$/.test(uri)
}

export function isCurrencyEnumUri(uri: string): boolean {
  return /^http:\/\/www\.xbrl\.org\/2003\/iso4217#[A-Z]{3}$/.test(uri)
}

// ---------------------------------------------------------------------------
// Text escaping
// ---------------------------------------------------------------------------

// Everything outside the XML 1.0 `Char` production, including lone surrogates.
const INVALID_XML_CHARS = /[^\t\n\r -퟿-�\u{10000}-\u{10FFFF}]/gu

/** Removes characters that may not appear in an XML 1.0 document. */
export function stripInvalidXmlChars(text: string): string {
  return text.replace(INVALID_XML_CHARS, '')
}

/**
 * Escapes text for use in XML character data or a double- or single-quoted
 * attribute value. Invalid XML characters are removed first.
 */
export function escapeXml(text: string): string {
  return stripInvalidXmlChars(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Converts plain text to an XHTML fragment: blank lines separate paragraphs,
 * single line breaks become `<br/>`. Used for text-block facts whose source is
 * not Markdown, and as the safe fallback for Markdown that cannot be converted.
 */
export function textToXhtmlParagraphs(text: string): string {
  const normalised = stripInvalidXmlChars(text).replace(/\r\n?/g, '\n').trim()
  if (!normalised) return ''
  return normalised
    .split(/\n[ \t]*\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(
      (paragraph) =>
        `<p>${paragraph.split('\n').map(escapeXml).join('<br/>')}</p>`
    )
    .join('')
}

// ---------------------------------------------------------------------------
// Identifiers
// ---------------------------------------------------------------------------

/** Turns an arbitrary string into a valid XML NCName fragment. */
export function toNcName(value: string): string {
  const cleaned = value.replace(/[^A-Za-z0-9_.-]+/g, '_').replace(/_+/g, '_')
  if (!cleaned) return '_'
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : `_${cleaned}`
}

/**
 * Returns a function that turns a base name into a unique, deterministic XML
 * id (NCName). Repeated bases get `_2`, `_3`, ... suffixes.
 */
export function createIdFactory(): (base: string) => string {
  const used = new Set<string>()
  return (base: string) => {
    const root = toNcName(base)
    let candidate = root
    let n = 2
    while (used.has(candidate)) {
      candidate = `${root}_${n}`
      n += 1
    }
    used.add(candidate)
    return candidate
  }
}

/** ISO 17442 format and MOD 97-10 check digits. */
export function isValidLei(value: string): boolean {
  if (!/^[A-Z0-9]{18}[0-9]{2}$/.test(value)) return false
  let remainder = 0
  for (const char of value) {
    const digits = /[0-9]/.test(char) ? char : String(char.charCodeAt(0) - 55)
    for (const digit of digits) {
      remainder = (remainder * 10 + Number(digit)) % 97
    }
  }
  return remainder === 1
}

// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

function compareCodePoints(a: string, b: string): number {
  const left = Array.from(a)
  const right = Array.from(b)
  const length = Math.min(left.length, right.length)
  for (let i = 0; i < length; i += 1) {
    const diff = (left[i].codePointAt(0) ?? 0) - (right[i].codePointAt(0) ?? 0)
    if (diff !== 0) return diff
  }
  return left.length - right.length
}

/**
 * Value of an `enum2:enumerationSetItemType` fact: expanded-name URIs without
 * duplicates, in lexicographical (code point) order, separated by single
 * spaces. Extensible Enumerations 2.0 rejects other orders
 * (enum2ie:InvalidEnumerationSetOrder) and repeats
 * (enum2ie:RepeatedEnumerationSetValue).
 */
export function orderEnumerationSet(uris: readonly string[]): string[] {
  return Array.from(
    new Set(uris.map((uri) => uri.trim()).filter(Boolean))
  ).sort(compareCodePoints)
}

// ---------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------

/**
 * Plain decimal notation for a finite number, never exponent notation
 * (`1e21` -> `1000000000000000000000`, `1e-7` -> `0.0000001`). Uses the
 * shortest round-trip representation, so no precision is invented.
 */
export function toPlainDecimalString(value: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Not a finite number: ${value}`)
  }
  if (Object.is(value, -0)) return '0'
  const text = String(value)
  const match = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(text)
  if (!match) return text
  const [, sign, intPart, fracPart = '', expText] = match
  const exponent = Number(expText)
  const digits = intPart + fracPart
  const pointIndex = intPart.length + exponent
  let result: string
  if (pointIndex <= 0) {
    result = `0.${'0'.repeat(-pointIndex)}${digits}`
  } else if (pointIndex >= digits.length) {
    result = digits + '0'.repeat(pointIndex - digits.length)
  } else {
    result = `${digits.slice(0, pointIndex)}.${digits.slice(pointIndex)}`
  }
  result = result.replace(/^0+(?=\d)/, '')
  if (result.includes('.')) result = result.replace(/\.?0+$/, '')
  return `${sign}${result}`
}

export interface XbrlNumber {
  /** Absolute value as displayed, `ixt4:num-dot-decimal` compatible (`1,234.5`). */
  display: string
  /** True when the value is negative; emit `sign="-"`. */
  negative: boolean
  /** Value of the `decimals` attribute (accuracy of the fact value after scaling). */
  decimals: number
  /** Value of the `scale` attribute, or 0 when none is needed. */
  scale: number
}

export interface FormatXbrlNumberOptions {
  /**
   * Power of ten between the displayed number and the fact value
   * (`-2` for percentages: displayed 81 is the fact value 0.81).
   */
  scale?: number
  /** Require a whole number (xbrli:integerItemType). */
  integer?: boolean
}

/**
 * Formats a number for an `ix:nonFraction` with `format="ixt4:num-dot-decimal"`.
 * The displayed value carries exactly the digits the user entered, so
 * `decimals` states that precision and never understates it.
 */
export function formatXbrlNumber(
  value: number,
  options: FormatXbrlNumberOptions = {}
): XbrlNumber {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Not a finite number: ${value}`)
  }
  if (options.integer && !Number.isInteger(value)) {
    throw new RangeError(`Not a whole number: ${value}`)
  }
  const scale = options.scale ?? 0
  const plain = toPlainDecimalString(Math.abs(value))
  const [intPart, fracPart = ''] = plain.split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return {
    display: fracPart ? `${grouped}.${fracPart}` : grouped,
    negative: value < 0,
    decimals: fracPart.length - scale,
    scale,
  }
}

// ---------------------------------------------------------------------------
// Embedded images
// ---------------------------------------------------------------------------

const IMAGE_SIGNATURES: Record<string, RegExp> = {
  // Base64 of the first bytes of each format.
  'image/png': /^iVBORw0KGgo/,
  'image/jpeg': /^\/9j\//,
  'image/gif': /^R0lGOD[dl]h/,
}

/**
 * Accepts only base64 data URIs of PNG, JPEG or GIF images whose content
 * matches the declared MIME type (Reporting Manual Guidance 2.4.1:
 * imageFormatNotSupported, incorrectMIMETypeSpecified). SVG is excluded
 * because it can carry script.
 */
export function isSafeImageDataUri(
  value: string | null | undefined
): value is string {
  if (!value) return false
  const match =
    /^data:(image\/(?:png|jpeg|gif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match) return false
  const [, mime, payload] = match
  return payload.length % 4 === 0 && IMAGE_SIGNATURES[mime].test(payload)
}

// ---------------------------------------------------------------------------
// XHTML fragments
// ---------------------------------------------------------------------------

const VOID_ELEMENTS = new Set(['br', 'hr'])

const COMMON_ATTRIBUTES = new Set(['title', 'class', 'xml:lang', 'dir'])

/**
 * Elements allowed inside a text-block fact, with their extra attributes.
 * Limited to the XHTML 1.1 modules that the Inline XBRL 1.1 schema accepts
 * (no HTML5 or legacy elements such as `u`, `s` or `ol@start`).
 */
const FRAGMENT_ELEMENTS: Record<string, ReadonlySet<string>> = {
  p: new Set(),
  br: new Set(),
  hr: new Set(),
  span: new Set(),
  div: new Set(),
  strong: new Set(),
  b: new Set(),
  em: new Set(),
  i: new Set(),
  small: new Set(),
  sub: new Set(),
  sup: new Set(),
  del: new Set(),
  ins: new Set(),
  abbr: new Set(),
  cite: new Set(),
  q: new Set(),
  code: new Set(),
  kbd: new Set(),
  samp: new Set(),
  pre: new Set(),
  blockquote: new Set(),
  ul: new Set(),
  ol: new Set(),
  li: new Set(),
  dl: new Set(),
  dt: new Set(),
  dd: new Set(),
  h1: new Set(),
  h2: new Set(),
  h3: new Set(),
  h4: new Set(),
  h5: new Set(),
  h6: new Set(),
  table: new Set(['summary']),
  caption: new Set(),
  thead: new Set(),
  tbody: new Set(),
  tfoot: new Set(),
  tr: new Set(['align', 'valign']),
  th: new Set([
    'colspan',
    'rowspan',
    'scope',
    'align',
    'valign',
    'abbr',
    'style',
  ]),
  td: new Set(['colspan', 'rowspan', 'align', 'valign', 'abbr', 'style']),
  a: new Set(['href', 'rel']),
}

const CELL_ALIGN_STYLE =
  /^\s*text-align:\s*(?:left|right|center|justify)\s*;?\s*$/

const ENTITY = /^&(?:amp|lt|gt|quot|apos|#[0-9]{1,7}|#x[0-9A-Fa-f]{1,6});/

function hasOnlyValidEntities(text: string): boolean {
  for (let i = text.indexOf('&'); i !== -1; i = text.indexOf('&', i + 1)) {
    const match = ENTITY.exec(text.slice(i, i + 12))
    if (!match) return false
    const ref = match[0]
    if (ref.startsWith('&#')) {
      const codePoint = ref.startsWith('&#x')
        ? parseInt(ref.slice(3, -1), 16)
        : parseInt(ref.slice(2, -1), 10)
      const char = String.fromCodePoint(Math.min(codePoint, 0x10ffff))
      if (codePoint > 0x10ffff || stripInvalidXmlChars(char) !== char)
        return false
    }
  }
  return true
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#([0-9]+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function isAllowedHref(rawValue: string): boolean {
  // Strip characters browsers ignore when resolving the scheme.
  const value = decodeBasicEntities(rawValue)
    .replace(/[\u0000- \u007f-\u009f]/g, '')
    .toLowerCase()
  if (value.startsWith('#')) return true
  return value.startsWith('https://') || value.startsWith('http://')
}

const START_TAG =
  /<([a-z][a-z0-9]*)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/y
const END_TAG = /<\/([a-z][a-z0-9]*)\s*>/y
const ATTRIBUTE = /\s+([^\s=/>]+)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/g

/**
 * Checks that an XHTML fragment is well-formed XML and uses only the
 * presentational elements and attributes expected in a white paper text block:
 * no scripts, styles, forms, embedded objects, images, event handlers,
 * comments, or links other than http(s) and in-document anchors (e-mail
 * addresses must be plain text, Reporting Manual Guidance 2.4.1).
 *
 * This is a defence-in-depth check on the output of the Markdown converter;
 * a fragment that fails it is exported as escaped plain text instead.
 */
export function isSafeXhtmlFragment(fragment: string): boolean {
  if (stripInvalidXmlChars(fragment) !== fragment) return false
  if (fragment.includes(']]>')) return false
  const stack: string[] = []
  let index = 0
  while (index < fragment.length) {
    const lt = fragment.indexOf('<', index)
    const textEnd = lt === -1 ? fragment.length : lt
    if (!hasOnlyValidEntities(fragment.slice(index, textEnd))) return false
    if (lt === -1) break

    END_TAG.lastIndex = lt
    const end = END_TAG.exec(fragment)
    if (end) {
      if (stack.pop() !== end[1]) return false
      index = END_TAG.lastIndex
      continue
    }

    START_TAG.lastIndex = lt
    const start = START_TAG.exec(fragment)
    if (!start) return false
    const [, name, attributeText, selfClosing] = start
    const allowed = FRAGMENT_ELEMENTS[name]
    if (!allowed) return false
    const seen = new Set<string>()
    for (const attribute of attributeText.matchAll(ATTRIBUTE)) {
      const attrName = attribute[1]
      const attrValue = attribute[2] ?? attribute[3] ?? ''
      if (seen.has(attrName)) return false
      seen.add(attrName)
      if (!COMMON_ATTRIBUTES.has(attrName) && !allowed.has(attrName))
        return false
      if (!hasOnlyValidEntities(attrValue)) return false
      if (attrName === 'href' && !isAllowedHref(attrValue)) return false
      // Only cell alignment; any other CSS could hide or restyle tagged text.
      if (attrName === 'style' && !CELL_ALIGN_STYLE.test(attrValue))
        return false
    }
    if (selfClosing) {
      // Self-closed elements are well-formed; nothing to push.
    } else if (VOID_ELEMENTS.has(name)) {
      return false
    } else {
      stack.push(name)
    }
    index = START_TAG.lastIndex
  }
  return stack.length === 0
}
