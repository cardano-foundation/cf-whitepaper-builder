/**
 * Markdown -> safe XHTML for the form preview and the OTHR export.
 *
 * `marked` is used only as a lexer. Rendering is done here, token by token,
 * so that every byte of output is produced by this file:
 *
 * - raw HTML (block or inline, including comments and CDATA) is shown as
 *   escaped text, never interpreted;
 * - links are emitted only for absolute http(s) URLs, with
 *   rel="noopener noreferrer"; e-mail addresses (mailto:) are rendered as
 *   plain text, as ESMA's MiCA Reporting Manual (Guidance 2.4.1) asks;
 *   every other scheme (javascript:, data:, relative URLs ...) becomes text;
 * - images are never emitted as <img> (no remote fetches or tracking pixels
 *   in a filed document): they become a link to the image, or their alt text;
 * - task-list checkboxes become the text "[ ]" / "[x]";
 * - void elements are self-closed, all text and attribute values are
 *   escaped with the five XML escapes only (no named HTML entities), and
 *   characters that are not allowed in XML 1.0 are removed;
 * - headings are kept within h2-h6 (h1 belongs to the document title).
 *
 * The output is always a well-formed XHTML fragment that is also valid HTML,
 * so the same string is safe for dangerouslySetInnerHTML in the preview and
 * for an `ix:nonNumeric escape="true"` element in the export.
 */
import { Lexer, type Token, type Tokens } from 'marked'

const LEXER_OPTIONS = { gfm: true, breaks: true } as const

/** Characters that may not appear in an XML 1.0 document, plus C1 controls and lone surrogates. */
const INVALID_XML_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g

/** Removes characters that would make an XML document ill-formed (keeps tab, LF and CR). */
export function stripInvalidXmlChars(text: string): string {
  return text.replace(INVALID_XML_CHARS, '')
}

/** Escapes text for use in XML content or a double- or single-quoted attribute. */
export function escapeXml(text: string): string {
  return stripInvalidXmlChars(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Named character references people realistically type or paste. Anything
 * not listed here is kept as literal text (and escaped), never passed through.
 */
const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00A0',
  ensp: '\u2002',
  emsp: '\u2003',
  thinsp: '\u2009',
  shy: '\u00AD',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  euro: '\u20AC',
  pound: '\u00A3',
  yen: '\u00A5',
  cent: '\u00A2',
  curren: '\u00A4',
  sect: '\u00A7',
  para: '\u00B6',
  deg: '\u00B0',
  plusmn: '\u00B1',
  times: '\u00D7',
  divide: '\u00F7',
  micro: '\u00B5',
  middot: '\u00B7',
  bull: '\u2022',
  hellip: '\u2026',
  ndash: '\u2013',
  mdash: '\u2014',
  lsquo: '\u2018',
  rsquo: '\u2019',
  sbquo: '\u201A',
  ldquo: '\u201C',
  rdquo: '\u201D',
  bdquo: '\u201E',
  laquo: '\u00AB',
  raquo: '\u00BB',
  frac12: '\u00BD',
  frac14: '\u00BC',
  frac34: '\u00BE',
  sup1: '\u00B9',
  sup2: '\u00B2',
  sup3: '\u00B3',
  permil: '\u2030',
  larr: '\u2190',
  rarr: '\u2192',
  uarr: '\u2191',
  darr: '\u2193',
  le: '\u2264',
  ge: '\u2265',
  ne: '\u2260',
  asymp: '\u2248',
  infin: '\u221E',
  check: '\u2713',
}

function decodeCodePoint(codePoint: number): string {
  if (
    !Number.isFinite(codePoint) ||
    codePoint <= 0 ||
    codePoint > 0x10ffff ||
    (codePoint >= 0xd800 && codePoint <= 0xdfff)
  ) {
    return '\uFFFD'
  }
  return stripInvalidXmlChars(String.fromCodePoint(codePoint))
}

/** Decodes numeric and common named character references in Markdown text. */
export function decodeEntities(text: string): string {
  return text.replace(
    /&(?:#(\d{1,7})|#[xX]([0-9A-Fa-f]{1,6})|([A-Za-z][A-Za-z0-9]{1,31}));/g,
    (match, dec?: string, hex?: string, name?: string) => {
      if (dec) return decodeCodePoint(Number.parseInt(dec, 10))
      if (hex) return decodeCodePoint(Number.parseInt(hex, 16))
      if (name && Object.hasOwn(NAMED_ENTITIES, name)) {
        return NAMED_ENTITIES[name]
      }
      return match
    }
  )
}

/** Escaped text with literal newlines turned into <br/> (used for raw HTML shown as text). */
function escapeMultiline(text: string): string {
  return escapeXml(text.replace(/\n+$/, '')).replace(/\r?\n/g, '<br/>')
}

/**
 * Returns a normalised absolute http(s) URL, or null when the destination
 * must not become a link (other schemes, relative or malformed URLs).
 */
export function toSafeHttpUrl(href: string): string | null {
  const candidate = stripInvalidXmlChars(decodeEntities(href)).trim()
  if (!/^https?:\/\//i.test(candidate)) return null
  try {
    const url = new URL(candidate)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname || url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}

function linkOpenTag(url: string, title?: string | null): string {
  const titleAttr = title ? ` title="${escapeXml(decodeEntities(title))}"` : ''
  return `<a href="${escapeXml(url)}" rel="noopener noreferrer"${titleAttr}>`
}

function isToken<T extends Token['type']>(
  token: Token,
  type: T
): token is Extract<Token, { type: T }> {
  return token.type === type
}

interface InlineContext {
  /** True while rendering the content of an <a>, where links must not nest. */
  inLink: boolean
}

function renderInline(tokens: readonly Token[], ctx: InlineContext): string {
  let out = ''
  for (const token of tokens) out += renderInlineToken(token, ctx)
  return out
}

/** Plain text of inline tokens (for alt text and link text inside links). */
function inlineText(tokens: readonly Token[] | undefined, fallback: string) {
  if (!tokens || tokens.length === 0) return escapeXml(decodeEntities(fallback))
  return renderInline(tokens, { inLink: true })
}

function renderInlineToken(token: Token, ctx: InlineContext): string {
  switch (token.type) {
    case 'text': {
      const t = token as Tokens.Text
      if (t.tokens && t.tokens.length > 0) return renderInline(t.tokens, ctx)
      return escapeXml(decodeEntities(t.text))
    }
    case 'escape':
      return escapeXml((token as Tokens.Escape).text)
    case 'strong':
      return `<strong>${renderInline((token as Tokens.Strong).tokens, ctx)}</strong>`
    case 'em':
      return `<em>${renderInline((token as Tokens.Em).tokens, ctx)}</em>`
    case 'del':
      return `<del>${renderInline((token as Tokens.Del).tokens, ctx)}</del>`
    case 'codespan':
      // Code is literal: entities are shown as typed, not decoded.
      return `<code>${escapeXml((token as Tokens.Codespan).text)}</code>`
    case 'br':
      return '<br/>'
    case 'html':
      // Inline raw HTML (tags, comments, CDATA, processing instructions).
      return escapeMultiline((token as Tokens.Tag).text)
    case 'link': {
      const link = token as Tokens.Link
      const content = renderInline(link.tokens, { inLink: true })
      if (ctx.inLink) return content
      const url = toSafeHttpUrl(link.href)
      if (!url) return content
      return `${linkOpenTag(url, link.title)}${content}</a>`
    }
    case 'image': {
      const image = token as Tokens.Image
      const alt = inlineText(image.tokens, image.text)
      const url = toSafeHttpUrl(image.href)
      if (ctx.inLink || !url) return alt
      return `${linkOpenTag(url, image.title)}${alt || escapeXml(url)}</a>`
    }
    case 'checkbox':
      return (token as Tokens.Checkbox).checked ? '[x] ' : '[ ] '
    default:
      // Unknown (extension) token: show its source as text.
      return escapeMultiline(token.raw ?? '')
  }
}

function headingLevel(depth: number): number {
  return Math.min(6, Math.max(2, Math.trunc(depth) || 2))
}

function alignStyle(align: Tokens.TableCell['align']): string {
  return align ? ` style="text-align: ${align}"` : ''
}

function renderTableRow(
  cells: readonly Tokens.TableCell[],
  tag: 'th' | 'td'
): string {
  const ctx: InlineContext = { inLink: false }
  const inner = cells
    .map(
      (c) =>
        `<${tag}${alignStyle(c.align)}>${renderInline(c.tokens, ctx)}</${tag}>`
    )
    .join('')
  return `<tr>${inner}</tr>`
}

function renderTable(table: Tokens.Table): string {
  const header = renderTableRow(table.header, 'th')
  const rows = table.rows.map((row) => renderTableRow(row, 'td')).join('')
  // XHTML 1.1 requires at least one tbody or tr; a header-only table keeps
  // its header row in tbody.
  if (!rows) return `<table><tbody>${header}</tbody></table>\n`
  return `<table><thead>${header}</thead><tbody>${rows}</tbody></table>\n`
}

function renderListItem(item: Tokens.ListItem): string {
  const prefix = item.task ? (item.checked ? '[x] ' : '[ ] ') : ''
  const children = item.tokens.filter((t) => !isToken(t, 'checkbox'))
  if (!prefix) return `<li>${renderBlocks(children)}</li>`
  const [first, ...rest] = children
  if (first && isToken(first, 'paragraph')) {
    const para = `<p>${prefix}${renderInline(first.tokens, { inLink: false })}</p>\n`
    return `<li>${para}${renderBlocks(rest)}</li>`
  }
  return `<li>${prefix}${renderBlocks(children)}</li>`
}

function renderBlocks(tokens: readonly Token[]): string {
  let out = ''
  for (const token of tokens) out += renderBlockToken(token)
  return out
}

function renderBlockToken(token: Token): string {
  switch (token.type) {
    case 'space':
    case 'def':
      return ''
    case 'paragraph':
      return `<p>${renderInline((token as Tokens.Paragraph).tokens, { inLink: false })}</p>\n`
    case 'text': {
      // Block-level text appears in tight list items.
      const t = token as Tokens.Text
      return t.tokens
        ? renderInline(t.tokens, { inLink: false })
        : escapeXml(decodeEntities(t.text))
    }
    case 'heading': {
      const h = token as Tokens.Heading
      const level = headingLevel(h.depth)
      return `<h${level}>${renderInline(h.tokens, { inLink: false })}</h${level}>\n`
    }
    case 'hr':
      return '<hr/>\n'
    case 'code':
      return `<pre><code>${escapeXml((token as Tokens.Code).text)}</code></pre>\n`
    case 'blockquote': {
      const inner = renderBlocks((token as Tokens.Blockquote).tokens)
      // XHTML 1.1 does not allow an empty blockquote.
      return inner.trim() ? `<blockquote>\n${inner}</blockquote>\n` : ''
    }
    case 'list': {
      const list = token as Tokens.List
      const tag = list.ordered ? 'ol' : 'ul'
      // `start` is not an XHTML 1.1 attribute, so numbering restarts at 1.
      const items = list.items.map(renderListItem).join('\n')
      return `<${tag}>\n${items}\n</${tag}>\n`
    }
    case 'table':
      return renderTable(token as Tokens.Table)
    case 'html':
      // Raw HTML block: shown as text, line breaks preserved.
      return `<p>${escapeMultiline((token as Tokens.HTML).text)}</p>\n`
    default:
      return `<p>${renderInlineToken(token, { inLink: false })}</p>\n`
  }
}

// ---------------------------------------------------------------------------
// Complexity guard
//
// marked's lexer is fast on real documents but super-linear on some hostile
// inputs, and it runs on the main thread (field preview and export). Measured
// with marked 17 on a laptop:
// - inline: every unmatched emphasis/code/strike/link delimiter rescans the
//   rest of its paragraph, so cost grows with (delimiters x paragraph
//   length). '*'.repeat(40_000) took ~3 s; 5,000 '*' followed by 195k letters
//   ~1.6 s;
// - blocks: blockquotes are re-lexed for every lazy continuation line and
//   every nesting level. '> - a\nb\n' repeated to 200k characters took 17 s,
//   a staircase of '>' lines overflowed the stack or used 4 GB of heap, and a
//   single line of 20,000 nested list markers ('- - - ...') took 0.8 s.
// Input over any limit below is rendered as escaped plain text instead: every
// word is kept, only the formatting is dropped. Each limit caps the lexer at
// roughly 0.1-0.2 s per field; real white-paper text is orders of magnitude
// below all of them.
// ---------------------------------------------------------------------------

/** Most container markers (blockquote '>', list bullets/numbers) at the start of one line. */
export const MAX_MARKDOWN_NESTING = 16

/**
 * Upper bound on the sum, over blank-line-separated regions, of
 * (blockquote markers in the region x region length). Measured worst case at
 * the limit is ~0.1 s; a 5,000-character region with 50 quoted lines scores
 * 2.5e5.
 */
export const MAX_MARKDOWN_BLOCKQUOTE_COST = 30_000_000

/**
 * Upper bound on the sum, over the inline runs the lexer will tokenise
 * (paragraphs, headings, table cells, list item text), of
 * (inline delimiters x run length). Measured worst case at the limit is
 * ~0.2 s; a 30,000-character paragraph with 1,500 delimiters scores 4.5e7.
 */
export const MAX_MARKDOWN_INLINE_COST = 100_000_000

/** Characters that open or close inline constructs the lexer has to pair up. */
const INLINE_DELIMITERS = /[*_~`[\]]/g

/**
 * Optional indentation, then one blockquote marker (group 1) or one list
 * marker followed by whitespace or the end of the line.
 */
const CONTAINER_MARKER = /[ \t]*(?:(>)|(?:[-+*]|\d{1,9}[.)])(?=[ \t]|$))/y

/** Same line-ending normalisation as marked's Lexer.lex. */
function normaliseNewlines(text: string): string {
  return text.replace(/\r\n|\r/g, '\n')
}

/** False when the block structure (nesting, blockquotes) is too costly to lex. */
function blockStructureWithinLimits(source: string): boolean {
  let quoteCost = 0
  for (const region of source.split(/\n[ \t]*\n/)) {
    let quoteMarkers = 0
    for (const line of region.split('\n')) {
      CONTAINER_MARKER.lastIndex = 0
      let depth = 0
      let match: RegExpExecArray | null
      while ((match = CONTAINER_MARKER.exec(line))) {
        depth += 1
        if (depth > MAX_MARKDOWN_NESTING) return false
        if (match[1]) quoteMarkers += 1
      }
    }
    quoteCost += quoteMarkers * region.length
    if (quoteCost > MAX_MARKDOWN_BLOCKQUOTE_COST) return false
  }
  return true
}

function countInlineDelimiters(text: string): number {
  INLINE_DELIMITERS.lastIndex = 0
  let count = 0
  while (INLINE_DELIMITERS.test(text)) count += 1
  return count
}

/**
 * Lexes `source` the way `Lexer.lex` does (block pass, then the queued inline
 * runs), but checks the limits before each costly step. Returns null, without
 * running the costly step, when a limit is exceeded. With `inline: false` the
 * inline runs are only measured, so the returned block tokens have no inline
 * children.
 */
function lexWithinLimits(source: string, inline: boolean): Token[] | null {
  const src = normaliseNewlines(source)
  if (!blockStructureWithinLimits(src)) return null

  const lexer = new Lexer({ ...LEXER_OPTIONS })
  lexer.blockTokens(src, lexer.tokens)

  let inlineCost = 0
  for (const run of lexer.inlineQueue) {
    inlineCost += countInlineDelimiters(run.src) * run.src.length
    if (inlineCost > MAX_MARKDOWN_INLINE_COST) return null
  }
  if (!inline) return lexer.tokens

  for (let i = 0; i < lexer.inlineQueue.length; i++) {
    const run = lexer.inlineQueue[i]
    lexer.inlineTokens(run.src, run.tokens)
  }
  lexer.inlineQueue = []
  return lexer.tokens
}

/**
 * Tokenises Markdown with the options used for rendering, or returns null
 * when the input exceeds the complexity limits. Same tokens as
 * `Lexer.lex(text, { gfm: true, breaks: true })` otherwise.
 */
export function lexMarkdown(text: string): Token[] | null {
  return lexWithinLimits(String(text), true)
}

/**
 * True when `text` is too costly to parse as Markdown (see the complexity
 * guard above). {@link markdownToXhtml} then returns it as escaped paragraphs
 * without formatting, so callers can warn that formatting was dropped.
 */
export function exceedsMarkdownLimits(text: string): boolean {
  if (!text) return false
  try {
    return lexWithinLimits(stripInvalidXmlChars(String(text)), false) === null
  } catch {
    return true
  }
}

/**
 * Escaped plain text as XHTML: blank lines separate paragraphs, single line
 * breaks become <br/>. Used when Markdown cannot or must not be parsed.
 */
function plainTextToXhtml(source: string): string {
  return normaliseNewlines(source)
    .split(/\n[ \t]*\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeMultiline(paragraph)}</p>`)
    .join('\n')
}

/**
 * Converts Markdown to a sanitised, well-formed XHTML fragment (see the
 * module comment for the rules). Returns '' for empty input. Input over the
 * complexity limits ({@link exceedsMarkdownLimits}) is returned as escaped
 * paragraphs without formatting.
 */
export function markdownToXhtml(text: string): string {
  if (!text) return ''
  const source = stripInvalidXmlChars(String(text))
  try {
    const tokens = lexWithinLimits(source, true)
    if (!tokens) return plainTextToXhtml(source)
    return renderBlocks(tokens).trimEnd()
  } catch {
    // The lexer should never throw; if it does, fall back to escaped text.
    return plainTextToXhtml(source)
  }
}

/**
 * HTML for the in-app preview. Identical to {@link markdownToXhtml} so the
 * preview shows exactly what the export will contain.
 */
export function markdownToHtml(text: string): string {
  return markdownToXhtml(text)
}

/** Field paths whose values are Markdown and rendered with {@link markdownToXhtml}. */
export const MARKDOWN_FIELDS = new Set([
  // Common fields
  'common.businessActivity',
  'common.parentCompanyBusinessActivity',
  // Summary
  'summary.cryptoAssetCharacteristics',
  'summary.utilityTokenInfo',
  'summary.keyOfferInfo',
  // Part A
  'partA.businessActivity',
  'partA.parentCompanyBusinessActivity',
  'partA.financialConditionThreeYears',
  // Part B
  'partB.businessActivity',
  'partB.parentCompanyBusinessActivity',
  // Part C
  'partC.reasonForPreparation',
  'partC.operatorBusinessActivity',
  'partC.parentCompanyBusinessActivity',
  'partC.otherPersonsDrawingWhitepaper',
  'partC.reasonForOtherPersonsDrawing',
  // Part D
  'partD.projectDescription',
  'partD.keyFeaturesForUtility',
  'partD.pastMilestones',
  'partD.futureMilestones',
  'partD.resourceAllocation',
  'partD.plannedUseOfFunds',
  // Part E
  'partE.reasonsForOffer',
  'partE.priceMethod',
  'partE.offerPhases',
  'partE.earlyPurchaseDiscount',
  'partE.safeguardingArrangements',
  'partE.paymentMethods',
  'partE.reimbursementMethods',
  'partE.rightOfWithdrawal',
  'partE.involvedCosts',
  'partE.offerExpenses',
  'partE.conflictsOfInterest',
  // Part F
  'partF.tokenFunctionality',
  'partF.plannedFunctionalities',
  'partF.tokenCharacteristics',
  'partF.otherServices',
  // Part G
  'partG.purchaserRightsObligations',
  'partG.exerciseOfRights',
  'partG.modificationConditions',
  'partG.futurePublicOffers',
  'partG.keyFeaturesUtility',
  'partG.purchaseSaleModalities',
  'partG.transferRestrictions',
  'partG.supplyAdjustmentMechanisms',
  'partG.tokenValueProtectionDescription',
  'partG.compensationSchemesDescription',
  // Part H
  'partH.technologyUsed',
  'partH.incentiveMechanisms',
  'partH.dltFunctionalityDescription',
  'partH.auditOutcome',
  // Part I
  'partI.offerRelatedRisks',
  'partI.issuerRelatedRisks',
  'partI.tokenRelatedRisks',
  'partI.projectImplementationRisks',
  'partI.technologyRelatedRisks',
  'partI.mitigationMeasures',
  // Part J
  'partJ.adverseImpacts',
  'partJ.energyConsumptionMethodology',
  'partJ.keyEnergyMethodology',
  'partJ.keyGHGMethodology',
  'partJ.ghgReductionTargets',
  'partJ.wasteReductionTargets',
  'partJ.naturalResourcesImpact',
  'partJ.naturalResourcesReductionTargets',
  'partJ.otherEnergyMethodology',
  'partJ.otherGHGMethodology',
  'partJ.wasteMethodology',
  'partJ.naturalResourcesMethodology',
])
