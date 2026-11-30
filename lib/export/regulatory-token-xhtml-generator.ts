/**
 * Inline XBRL exporter for the ART (Table 3) and EMT (Table 4) templates.
 *
 * Follows the ESMA MiCA XBRL Reporting Manual: escape="true" with XHTML
 * content for text blocks and escape="false" for every other fact (2.2.6), a
 * unique id on every fact (2.2.7), enumerations as hidden facts linked from
 * the visible label with -ix-hidden (1.3.2, 2.3.1), booleans tagged with the
 * ixt4:fixed-true / fixed-false transforms around a visible Yes / No, and
 * periods shared with the OTHR exporter (lib/export/reporting-period.ts).
 */
import { ExportError } from '@/lib/export/errors'
import {
  buildNationalIdentifierScheme,
  isSafeImageDataUri,
} from '@/lib/export/ixbrl'
import {
  getReportingPeriods,
  isValidIsoDate,
} from '@/lib/export/reporting-period'
import {
  SCALED_UNIT_LABELS,
  getRepeatableItemCount,
  getTokenFieldOptions,
  getTokenFieldPeriod,
  getTokenFieldStorageKey,
  getTokenSchema,
  isTokenFieldFilled,
} from '@/lib/token-config'
import { isRegulatoryTokenFieldRequired } from '@/lib/token-validation'
import type {
  TokenDimension,
  TokenFactPeriod,
  TokenFieldSchema,
  TokenFieldValue,
  TokenSchema,
  TokenSectionSchema,
} from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'
import { validateLEI } from '@/lib/validation/validators'

export const LEI_SCHEME = 'http://standards.iso.org/iso/17442'

const TAXONOMY_VERSION = '2025-03-31'

const NUMERIC_FIELD_TYPES = new Set<TokenFieldSchema['type']>([
  'integer',
  'decimal',
  'monetary',
  'percent',
  'energy',
  'ghgEmissions',
  'mass',
  'volume',
])

/** Unit printed after a numeric value in the human-readable layer. */
const VISIBLE_UNITS: Partial<Record<TokenFieldSchema['type'], string>> = {
  percent: '%',
  energy: 'kWh',
  ghgEmissions: 'tCO2e',
  mass: 't',
  volume: 'm³',
}

const UNIT_IDS: Record<string, string> = {
  'xbrli:pure': 'XBRLI_PURE',
  'utr:kWh': 'UTR_KWH',
  'utr:tCO2e': 'UTR_TCO2E',
  'utr:t': 'UTR_TONNE',
  'utr:m3': 'UTR_M3',
}

// ---------------------------------------------------------------------------
// Pure helpers (exported for tests)
// ---------------------------------------------------------------------------

/**
 * Removes characters that XML 1.0 does not allow (C0 controls other than tab,
 * line feed and carriage return, lone surrogates, U+FFFE and U+FFFF). One such
 * character, typically pasted from a PDF, makes the whole file unparseable.
 */
export function stripInvalidXmlChars(value: string): string {
  return value.replace(/[^\t\n\r -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
}

export function escapeXml(value: string): string {
  return stripInvalidXmlChars(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Plain text to well-formed XHTML for a text-block fact: blank lines separate
 * paragraphs (<p>), single line breaks become <br />.
 */
export function textToXhtmlParagraphs(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .split(/\n(?:[ \t]*\n)+/)
    .map((paragraph) => paragraph.replace(/^\n+|\n+$/g, ''))
    .filter((paragraph) => paragraph.trim().length > 0)
    .map(
      (paragraph) =>
        `<p>${paragraph
          .split('\n')
          .map((line) => escapeXml(line))
          .join('<br />')}</p>`
    )
    .join('')
}

/** Text for an escape="false" fact that may contain line breaks. */
function textToInlineXhtml(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => escapeXml(line))
    .join('<br />')
}

/**
 * Expands JavaScript's shortest round-trip representation into a plain
 * decimal string without exponent ('1e-7' -> '0.0000001',
 * '1.5e+21' -> '1500000000000000000000').
 */
function toPlainDecimal(absolute: number): string {
  const text = String(absolute)
  const match = /^(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(text)
  if (!match) return text
  const [, integerPart, fractionPart = '', exponentText] = match
  const exponent = Number(exponentText)
  const digits = integerPart + fractionPart
  const pointIndex = integerPart.length + exponent
  if (pointIndex <= 0) return `0.${'0'.repeat(-pointIndex)}${digits}`
  if (pointIndex >= digits.length) {
    return digits + '0'.repeat(pointIndex - digits.length)
  }
  return `${digits.slice(0, pointIndex)}.${digits.slice(pointIndex)}`
}

export interface FormattedXbrlNumber {
  /** Absolute value in ixt4:num-dot-decimal form, never in exponent notation */
  text: string
  /** True when the fact needs sign="-" */
  negative: boolean
  /**
   * The decimals attribute for the XBRL value (text x 10^scale): as precise
   * as the number typed, so 0.0004 tCO2e is not declared accurate to 1 t.
   */
  decimals: number
}

export function formatXbrlNumber(
  value: number,
  scale = 0
): FormattedXbrlNumber {
  const text = toPlainDecimal(Math.abs(value))
  const fractionDigits = text.includes('.') ? text.split('.')[1].length : 0
  return {
    text,
    negative: value < 0,
    decimals: fractionDigits - scale,
  }
}

/**
 * Extensible Enumerations 2.0 requires an enumerationSetItemType value to be
 * free of duplicates and in lexicographical order of the expanded names
 * (enum2ie:RepeatedEnumerationSetValue, enum2ie:InvalidEnumerationSetOrder).
 * Arelle orders by (namespace, local name) in code-point order; this sorts
 * the same way, whatever order the user ticked the options in.
 */
export function normalizeEnumerationSet(codes: readonly string[]): string[] {
  const split = (uri: string): [string, string] => {
    const index = uri.lastIndexOf('#')
    return index < 0 ? [uri, ''] : [uri.slice(0, index), uri.slice(index + 1)]
  }
  const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
  return Array.from(new Set(codes.map((code) => code.trim())))
    .filter(Boolean)
    .sort((a, b) => {
      const [namespaceA, localA] = split(a)
      const [namespaceB, localB] = split(b)
      return compare(namespaceA, namespaceB) || compare(localA, localB)
    })
}

export interface EntityIdentifier {
  scheme: string
  value: string
}

/**
 * The context entity identifier: the issuer's LEI when it is valid, otherwise
 * its national identifier. Never a placeholder: without either the export
 * cannot identify the issuer, and the user is told what to fill in.
 */
export function resolveEntityIdentifier(
  schema: TokenSchema,
  values: Record<string, TokenFieldValue>
): EntityIdentifier {
  const read = (fieldId: string | undefined) => {
    const value = fieldId ? values[fieldId] : undefined
    return typeof value === 'string' ? stripInvalidXmlChars(value).trim() : ''
  }
  const lei = read(schema.leiField).toUpperCase()
  if (lei && validateLEI(lei).valid) return { scheme: LEI_SCHEME, value: lei }

  const national = read(schema.alternateIdentifierField).replace(/\s+/g, ' ')
  const nationalField = schema.sections
    .flatMap((section) => section.groups.flatMap((group) => group.fields))
    .find((field) => field.id === schema.alternateIdentifierField)
  if (national && nationalField) {
    return {
      // The expanded name of the A.8 concept (lib/export/ixbrl.ts), the
      // same rule as for OTHR.
      scheme: buildNationalIdentifierScheme(nationalField.qname),
      value: national,
    }
  }

  throw new ExportError(
    lei
      ? `The issuer's legal entity identifier "${lei}" is not a valid LEI. Correct it in Part A, or enter the issuer's national identifier instead.`
      : "The white paper cannot be exported without an issuer identifier. Enter the issuer's legal entity identifier (LEI) in Part A or, if it has none, its national identifier."
  )
}

// ---------------------------------------------------------------------------
// Fact model
// ---------------------------------------------------------------------------

interface ExportFact {
  field: TokenFieldSchema
  value: TokenFieldValue
  storageKey: string
  contextRef: string
  id: string
}

interface ExportGroup {
  heading?: string
  title?: string
  items: Array<{ label?: string; facts: ExportFact[] }>
}

interface ExportSection {
  schema: TokenSectionSchema
  groups: ExportGroup[]
}

interface UnitDefinition {
  id: string
  measure: string
}

interface RenderedFact {
  /** Markup for the visible layer */
  visible: string
  /** Markup for ix:hidden (enumerations only) */
  hidden?: string
}

function getStringValue(value: TokenFieldValue | undefined): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  return ''
}

function toFactId(fieldId: string, itemIndex?: number): string {
  const base = `fact-${fieldId.replace(/[^A-Za-z0-9]+/g, '-')}`
  return itemIndex === undefined ? base : `${base}-${itemIndex + 1}`
}

/** EMT A.11 Response time (days): ESMA A11ValueRangeRule (ERROR) allows 0 to 999. */
const RESPONSE_TIME_RANGE = { min: 0, max: 999 }

/**
 * Values whose type does not match the concept would make the whole file
 * fail XBRL validation. The export dialog lists them (getRegulatoryExportIssues);
 * the exporter leaves them out rather than writing an invalid fact.
 */
export function isExportableValue(
  field: TokenFieldSchema,
  value: TokenFieldValue
): boolean {
  if (field.type === 'integer') {
    if (typeof value !== 'number' || !Number.isInteger(value)) return false
    if (field.label.includes('Response time (days)')) {
      return (
        value >= RESPONSE_TIME_RANGE.min && value <= RESPONSE_TIME_RANGE.max
      )
    }
    return true
  }
  if (NUMERIC_FIELD_TYPES.has(field.type)) {
    return typeof value === 'number' && Number.isFinite(value)
  }
  switch (field.type) {
    case 'boolean':
      return typeof value === 'boolean'
    case 'booleanTrue':
      return true
    case 'date':
      return typeof value === 'string' && isValidIsoDate(value.trim())
    case 'enumeration':
      return (
        typeof value === 'string' &&
        getTokenFieldOptions(field).some((option) => option.code === value)
      )
    case 'enumerationSet':
      return Array.isArray(value) && getValidSetCodes(field, value).length > 0
    case 'lei':
      return (
        typeof value === 'string' &&
        validateLEI(value.trim().toUpperCase()).valid
      )
    default:
      return (
        typeof value === 'string' && stripInvalidXmlChars(value).trim() !== ''
      )
  }
}

function getValidSetCodes(
  field: TokenFieldSchema,
  value: readonly string[]
): string[] {
  const options = new Set(getTokenFieldOptions(field).map((o) => o.code))
  return normalizeEnumerationSet(value).filter((code) => options.has(code))
}

function getCurrency(
  fact: ExportFact,
  values: Record<string, TokenFieldValue>
): string {
  const selected = values[`${fact.storageKey}__unit`]
  const currency =
    typeof selected === 'string' ? selected : fact.field.defaultUnit || 'EUR'
  return /^[A-Z]{3}$/.test(currency) ? currency : 'EUR'
}

function getUnitDefinition(
  fact: ExportFact,
  values: Record<string, TokenFieldValue>
): UnitDefinition {
  if (fact.field.type === 'monetary') {
    const currency = getCurrency(fact, values)
    return { id: `ISO4217_${currency}`, measure: `iso4217:${currency}` }
  }
  const measure = fact.field.unitRef || 'xbrli:pure'
  return {
    id:
      UNIT_IDS[measure] ??
      `UNIT_${measure.replace(/[^A-Za-z0-9_-]/g, '_').toUpperCase()}`,
    measure,
  }
}

function optionName(field: TokenFieldSchema, code: string): string {
  return (
    getTokenFieldOptions(field).find((option) => option.code === code)?.name ??
    code
  )
}

function factAttributes(fact: ExportFact): string {
  return `name="${escapeXml(fact.field.qname)}" contextRef="${fact.contextRef}" id="${fact.id}"`
}

function renderFact(
  fact: ExportFact,
  values: Record<string, TokenFieldValue>
): RenderedFact {
  const { field, value } = fact

  if (NUMERIC_FIELD_TYPES.has(field.type)) {
    const number = value as number
    const unit = getUnitDefinition(fact, values)
    const scale = field.scale ?? 0
    const formatted = formatXbrlNumber(number, scale)
    const sign = formatted.negative ? ' sign="-"' : ''
    const visibleUnit =
      field.type === 'monetary'
        ? getCurrency(fact, values)
        : (SCALED_UNIT_LABELS[field.qname]?.visible ??
          VISIBLE_UNITS[field.type])
    return {
      visible: `${formatted.negative ? '-' : ''}<ix:nonFraction ${factAttributes(fact)} unitRef="${unit.id}" decimals="${formatted.decimals}" scale="${scale}" format="ixt4:num-dot-decimal"${sign}>${formatted.text}</ix:nonFraction>${visibleUnit ? ` ${escapeXml(visibleUnit)}` : ''}`,
    }
  }

  switch (field.type) {
    case 'booleanTrue':
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} format="ixt4:fixed-true" escape="false">${(
          field.fixedValue || 'true'
        )
          .split(/\n(?:[ \t]*\n)+/)
          .map(textToInlineXhtml)
          .join('<br /><br />')}</ix:nonNumeric>`,
      }
    case 'boolean':
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} format="${value === true ? 'ixt4:fixed-true' : 'ixt4:fixed-false'}" escape="false">${value === true ? 'Yes' : 'No'}</ix:nonNumeric>`,
      }
    case 'enumeration':
    case 'enumerationSet': {
      const codes =
        field.type === 'enumerationSet'
          ? getValidSetCodes(field, value as string[])
          : [value as string]
      const label = codes.map((code) => optionName(field, code)).join(', ')
      return {
        hidden: `<ix:nonNumeric ${factAttributes(fact)} escape="false">${escapeXml(codes.join(' '))}</ix:nonNumeric>`,
        visible: `<span style="-ix-hidden:${fact.id}">${escapeXml(label)}</span>`,
      }
    }
    case 'textBlock':
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} escape="true">${textToXhtmlParagraphs(getStringValue(value))}</ix:nonNumeric>`,
      }
    case 'lei':
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} escape="false">${escapeXml(getStringValue(value).trim().toUpperCase())}</ix:nonNumeric>`,
      }
    case 'date':
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} escape="false">${escapeXml(getStringValue(value).trim())}</ix:nonNumeric>`,
      }
    default:
      return {
        visible: `<ix:nonNumeric ${factAttributes(fact)} escape="false">${textToInlineXhtml(getStringValue(value))}</ix:nonNumeric>`,
      }
  }
}

function getDisplayValue(
  field: TokenFieldSchema,
  value: TokenFieldValue
): string {
  if (field.type === 'enumeration' && typeof value === 'string') {
    return optionName(field, value)
  }
  return getStringValue(value)
}

// ---------------------------------------------------------------------------
// Contexts
// ---------------------------------------------------------------------------

function getDimensionSignature(
  dimensions: TokenDimension[] | undefined,
  itemIndex?: number
): string {
  if (!dimensions?.length) return ''
  return dimensions
    .map((dimension) => {
      const member = itemIndex === undefined ? dimension.member : itemIndex + 1
      return [dimension.axis, dimension.typedDomain ?? '', member].join('|')
    })
    .join('||')
}

function getPeriodSignature(period: TokenFactPeriod): string {
  return period.type === 'instant'
    ? `instant|${period.instant}`
    : `duration|${period.startDate}|${period.endDate}`
}

function renderScenario(
  dimensions: TokenDimension[] | undefined,
  itemIndex?: number
): string {
  if (!dimensions?.length) return ''

  const members = dimensions
    .map((dimension) => {
      const member = String(
        itemIndex === undefined ? dimension.member : itemIndex + 1
      )
      if (dimension.typedDomain) {
        return `
    <xbrldi:typedMember dimension="${escapeXml(dimension.axis)}">
     <${dimension.typedDomain}>${escapeXml(member)}</${dimension.typedDomain}>
    </xbrldi:typedMember>`
      }
      return `
    <xbrldi:explicitMember dimension="${escapeXml(dimension.axis)}">${escapeXml(member)}</xbrldi:explicitMember>`
    })
    .join('')

  return `
   <xbrli:scenario>${members}
   </xbrli:scenario>`
}

function renderContext(
  id: string,
  entity: EntityIdentifier,
  period: TokenFactPeriod,
  dimensions?: TokenDimension[],
  itemIndex?: number
): string {
  const renderedPeriod =
    period.type === 'instant'
      ? `<xbrli:instant>${escapeXml(period.instant)}</xbrli:instant>`
      : `<xbrli:startDate>${escapeXml(period.startDate)}</xbrli:startDate><xbrli:endDate>${escapeXml(period.endDate)}</xbrli:endDate>`
  return `<xbrli:context id="${id}">
   <xbrli:entity>
    <xbrli:identifier scheme="${escapeXml(entity.scheme)}">${escapeXml(entity.value)}</xbrli:identifier>
   </xbrli:entity>
   <xbrli:period>${renderedPeriod}</xbrli:period>${renderScenario(dimensions, itemIndex)}
  </xbrli:context>`
}

// ---------------------------------------------------------------------------
// Document
// ---------------------------------------------------------------------------

/**
 * Only PNG, JPEG or GIF data URIs whose bytes match the declared type
 * (Reporting Manual Guidance 2.4.1; SVG is excluded because it can carry
 * script). Shared with the OTHR exporter.
 */
function isSafeLogoData(value: string | undefined): value is string {
  return isSafeImageDataUri(value)
}

/** Text that is safe inside an XML comment ("--" is not allowed there). */
function commentText(value: string): string {
  return stripInvalidXmlChars(value).replace(/-{2,}/g, '-').replace(/-$/, '')
}

function getGeneratorInfo(): { version: string; build: string } {
  return {
    version: process.env.NEXT_PUBLIC_APP_VERSION || 'dev',
    build: process.env.NEXT_PUBLIC_BUILD_ID || 'dev',
  }
}

/** Section rendered before the table of contents (first-page statements). */
const FIRST_PAGE_SECTION_ID = 'generalInfo'

const DOCUMENT_CSS = `
  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 20px; }
  h1 { color: #0E2841; font-size: 24px; border-bottom: 2px solid #072A44; padding-bottom: 10px; }
  h2 { color: #0E2841; font-size: 18px; margin-top: 30px; background: #f5f5f5; padding: 10px; border-left: 4px solid #072A44; }
  h3 { color: #0E2841; font-size: 16px; margin-top: 20px; }
  h4 { color: #0E2841; font-size: 14px; margin: 0 0 12px; }
  p { margin: 0 0 8px; }
  p:last-child { margin-bottom: 0; }
  .section { margin-bottom: 30px; }
  .field { margin-bottom: 15px; }
  .field-label { font-weight: bold; color: #555; display: block; margin-bottom: 4px; }
  .field-value { background: #fafafa; padding: 10px; border: 1px solid #ddd; border-radius: 4px; overflow-wrap: anywhere; }
  .header-info { background: #072A44; color: white; padding: 20px; margin-bottom: 30px; }
  .header-info h1 { color: white; border: none; margin: 0; }
  .header-logo { height: 120px; width: auto; margin-bottom: 16px; }
  .toc { background: #f9f9f9; padding: 20px; margin-bottom: 30px; border: 1px solid #ddd; }
  .toc a { color: #0066cc; text-decoration: none; }
  .member-card { background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 4px; }
  @page { size: A4; margin: 18mm 16mm; }
  @media print {
   body { max-width: none; margin: 0; padding: 0; font-size: 10.5pt; line-height: 1.45; color: #000; }
   .header-info { background: none; color: #000; padding: 0 0 12pt; border-bottom: 2pt solid #000; }
   .header-info h1 { color: #000; }
   h1, h2, h3, h4 { color: #000; break-after: avoid; page-break-after: avoid; }
   h2 { background: none; border-left: 3pt solid #000; padding: 4pt 8pt; }
   .toc { background: none; border: none; padding: 0; break-after: page; page-break-after: always; }
   .toc a { color: #000; }
   .field { break-inside: avoid; page-break-inside: avoid; }
   .field-value, .member-card { background: none; border: 0.5pt solid #999; border-radius: 0; }
   a { color: #000; text-decoration: none; }
  }`

export function generateRegulatoryTokenXHTML(
  data: WhitepaperData,
  logoData?: string
): string {
  const schema = getTokenSchema(data.tokenType)
  if (!schema) {
    throw new Error(`No regulatory token schema found for ${data.tokenType}`)
  }

  const values = data.variantFields
  const entity = resolveEntityIdentifier(schema, values)
  const periods = getReportingPeriods(
    getStringValue(
      schema.notificationDateField
        ? values[schema.notificationDateField]
        : undefined
    ).trim()
  )

  const name =
    getStringValue(
      schema.primaryNameField ? values[schema.primaryNameField] : undefined
    ).trim() ||
    getStringValue(
      schema.fallbackNameField ? values[schema.fallbackNameField] : undefined
    ).trim() ||
    schema.name
  const abbreviation = getStringValue(
    schema.abbreviationField ? values[schema.abbreviationField] : undefined
  ).trim()
  const allFields = schema.sections.flatMap((section) =>
    section.groups.flatMap((group) => group.fields)
  )
  const submissionField = allFields.find(
    (field) => field.id === schema.submissionTypeField
  )
  const submissionValue = schema.submissionTypeField
    ? values[schema.submissionTypeField]
    : undefined
  const submission =
    submissionField && isTokenFieldFilled(submissionValue)
      ? getDisplayValue(submissionField, submissionValue as TokenFieldValue)
      : ''

  const contexts = new Map<
    string,
    {
      id: string
      period: TokenFactPeriod
      dimensions: TokenDimension[]
      itemIndex?: number
    }
  >()

  const getContextRef = (
    period: TokenFactPeriod,
    dimensions: TokenDimension[] | undefined,
    itemIndex?: number
  ): string => {
    const signature = `${getPeriodSignature(period)}||${getDimensionSignature(dimensions, itemIndex)}`
    const existing = contexts.get(signature)
    if (existing) return existing.id

    const id = `_ctx${contexts.size + 1}`
    contexts.set(signature, {
      id,
      period,
      dimensions: dimensions ?? [],
      itemIndex,
    })
    return id
  }

  const makeFact = (
    field: TokenFieldSchema,
    itemIndex?: number
  ): ExportFact | undefined => {
    const storageKey = getTokenFieldStorageKey(field, itemIndex)
    const value =
      field.type === 'booleanTrue'
        ? isRegulatoryTokenFieldRequired(schema.tokenType, field, values)
          ? true
          : undefined
        : values[storageKey]
    if (value === undefined || !isTokenFieldFilled(value)) return undefined
    if (!isExportableValue(field, value)) return undefined
    return {
      field,
      value,
      storageKey,
      contextRef: getContextRef(
        getTokenFieldPeriod(field, periods),
        field.dimensions,
        itemIndex
      ),
      id: toFactId(field.id, itemIndex),
    }
  }

  // I.00 'Table of content' is a fixed-true fact on the table of contents heading.
  const tableOfContentField = allFields.find(
    (field) => field.hidden && field.type === 'booleanTrue'
  )
  const tableOfContentFact = tableOfContentField
    ? makeFact(tableOfContentField)
    : undefined

  const sections: ExportSection[] = schema.sections.map((section) => ({
    schema: section,
    groups: section.groups
      .map((group): ExportGroup => {
        const count = getRepeatableItemCount(group, values)
        const items = Array.from({ length: count }, (_, itemIndex) => {
          const repeatableIndex = group.repeatable ? itemIndex : undefined
          const facts = group.fields
            .filter((field) => !field.hidden)
            .map((field) => makeFact(field, repeatableIndex))
            .filter((fact): fact is ExportFact => Boolean(fact))
          return {
            label: group.repeatable
              ? `${group.repeatable.itemLabel} ${itemIndex + 1}`
              : undefined,
            facts,
          }
        }).filter((item) => item.facts.length > 0)

        return { heading: group.heading, title: group.title, items }
      })
      .filter((group) => group.items.length > 0),
  }))

  const exportedSections = sections.filter(
    (section) => section.groups.length > 0
  )
  const allFacts = exportedSections.flatMap((section) =>
    section.groups.flatMap((group) => group.items.flatMap((item) => item.facts))
  )

  const units = new Map<string, UnitDefinition>()
  for (const fact of allFacts) {
    if (!NUMERIC_FIELD_TYPES.has(fact.field.type)) continue
    const unit = getUnitDefinition(fact, values)
    units.set(unit.id, unit)
  }

  const hiddenFacts: string[] = []
  const renderVisibleFact = (fact: ExportFact): string => {
    const rendered = renderFact(fact, values)
    if (rendered.hidden) hiddenFacts.push(rendered.hidden)
    return `<div class="field">
    <span class="field-label">${escapeXml(fact.field.label)}</span>
    <div class="field-value">${rendered.visible}</div>
   </div>`
  }

  const tableOfContents = exportedSections
    .map(
      (section) =>
        `<li><a href="#${escapeXml(section.schema.id)}">${escapeXml(section.schema.label)}</a></li>`
    )
    .join('\n    ')
  const tableOfContentsHeading = tableOfContentFact
    ? `<ix:nonNumeric ${factAttributes(tableOfContentFact)} format="ixt4:fixed-true" escape="false">Table of contents</ix:nonNumeric>`
    : 'Table of contents'

  const renderSection = (section: ExportSection): string => {
    const groups = section.groups
      .map((group) => {
        const items = group.items
          .map((item) => {
            const fields = item.facts.map(renderVisibleFact).join('\n')
            return item.label
              ? `<div class="member-card">
   <h4>${escapeXml(item.label)}</h4>
${fields}
  </div>`
              : fields
          })
          .join('\n')
        const heading = group.heading
          ? `<h3>${escapeXml(group.heading)}</h3>\n`
          : ''
        const title = group.title ? `<h3>${escapeXml(group.title)}</h3>\n` : ''
        return `${heading}${title}${items}`
      })
      .join('\n')

    // H.1 (ART) / G.1 (EMT): the whole sustainability section is the value
    // of one text-block fact, with the indicator facts nested inside it.
    const blockTag = section.schema.blockTag
    const body = blockTag
      ? `<ix:nonNumeric name="${escapeXml(blockTag.qname)}" contextRef="${getContextRef(
          { type: 'duration', ...periods.duration },
          undefined
        )}" id="${toFactId(`${schema.code}-${section.schema.id}-block`)}" escape="true"><div>
${groups}
</div></ix:nonNumeric>`
      : groups
    return `<div class="section" id="${escapeXml(section.schema.id)}">
  <h2>${escapeXml(section.schema.label)}</h2>
${body}
 </div>`
  }

  // MiCA Art. 51(3) (EMT) requires the "not approved by any competent
  // authority" statement (I.02) on the first page, so General information
  // (I.01-I.08) comes before the table of contents, as in the OTHR export.
  // The print style starts a new page after the table of contents.
  const firstPageSections = exportedSections
    .filter((section) => section.schema.id === FIRST_PAGE_SECTION_ID)
    .map(renderSection)
    .join('\n\n')
  const visibleSections = exportedSections
    .filter((section) => section.schema.id !== FIRST_PAGE_SECTION_ID)
    .map(renderSection)
    .join('\n\n')

  const unitResources = Array.from(units.values())
    .map(
      (unit) =>
        `<xbrli:unit id="${unit.id}"><xbrli:measure>${escapeXml(unit.measure)}</xbrli:measure></xbrli:unit>`
    )
    .join('\n  ')
  const contextResources = Array.from(contexts.values())
    .map((context) =>
      renderContext(
        context.id,
        entity,
        context.period,
        context.dimensions,
        context.itemIndex
      )
    )
    .join('\n  ')

  const generator = getGeneratorInfo()
  const generatorLabel = `MiCA White Paper Generator ${generator.version} (build ${generator.build})`
  const issuerLabel =
    entity.scheme === LEI_SCHEME ? 'Issuer LEI' : 'Issuer national identifier'
  const logo = isSafeLogoData(logoData)
    ? `<img class="header-logo" src="${escapeXml(logoData)}" alt="Issuer logo" />`
    : ''

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${commentText(`Generated by ${generatorLabel}.`)} -->
<!-- ${commentText(`Template: ESMA MiCA taxonomy ${TAXONOMY_VERSION}, Table ${schema.tableNumber} (${schema.code}, white paper for ${schema.fullName.toLowerCase()}). Template status: BETA. This template is still being validated. Check this file against the ESMA MiCA taxonomy and with your national competent authority before filing.`)} -->
<html xmlns="http://www.w3.org/1999/xhtml"
   xmlns:xbrli="http://www.xbrl.org/2003/instance"
   xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
   xmlns:xbrldi="http://xbrl.org/2006/xbrldi"
   xmlns:link="http://www.xbrl.org/2003/linkbase"
   xmlns:xlink="http://www.w3.org/1999/xlink"
   xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
   xmlns:mica="https://www.esma.europa.eu/taxonomy/2025-03-31/mica/"
   xmlns:ixt4="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
   xmlns:utr="http://www.xbrl.org/2009/utr"
   xml:lang="en">
<head>
 <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
 <meta name="generator" content="${escapeXml(generatorLabel)}" />
 <title>${escapeXml(`${schema.code} white paper – ${name}`)}</title>
 <style type="text/css">${DOCUMENT_CSS}
 </style>
</head>
<body>
 <div class="header-info">
  ${logo}
  <h1>White paper for ${escapeXml(schema.fullName.toLowerCase())}</h1>
  <p><strong>Token:</strong> ${escapeXml(name)}${abbreviation ? ` (${escapeXml(abbreviation)})` : ''}</p>
  <p><strong>${issuerLabel}:</strong> ${escapeXml(entity.value)}</p>
  ${submission ? `<p><strong>Type of submission:</strong> ${escapeXml(submission)}</p>` : ''}
 </div>

 ${firstPageSections}

 <div class="toc">
  <h2>${tableOfContentsHeading}</h2>
  <ul>
    ${tableOfContents}
  </ul>
 </div>

 ${visibleSections}

 <div style="display:none">
  <ix:header>${
    hiddenFacts.length > 0
      ? `
   <ix:hidden>
    ${hiddenFacts.join('\n    ')}
   </ix:hidden>`
      : ''
  }
   <ix:references xml:lang="en">
    <link:schemaRef xlink:type="simple" xlink:href="${escapeXml(schema.schemaRef)}" />
   </ix:references>
   <ix:resources>
  ${unitResources}
  ${contextResources}
   </ix:resources>
  </ix:header>
 </div>
</body>
</html>`
}
