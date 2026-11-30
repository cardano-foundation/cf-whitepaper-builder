/**
 * Inline XBRL renderer for white papers for crypto-assets other than ARTs and
 * EMTs (ESMA MiCA taxonomy 2025-03-31, Table 2).
 *
 * The data model (lib/othr/facts.ts) decides WHAT is reported; this module
 * decides HOW: contexts, units, ids, escape attributes, hidden enumeration
 * facts, and the human-readable layout. The layout is driven by the Table 2
 * presentation tree (TABLE2_NODES), so every reportable concept has a place.
 *
 * Contract for numeric facts: `value` is the number as the user sees it.
 * Percentages are in percent (81 means 81 %), the renderer applies
 * scale="-2" (Reporting Manual Guidance 2.2.2). Monetary facts carry the
 * ISO 4217 currency code in `unit`.
 */
import { markdownToXhtml } from '@/lib/markdown'
import type { Table2Report } from '@/lib/othr/facts'
import {
  MICA_NAMESPACE,
  TABLE2_NODES,
  TABLE2_SCHEMA_REF,
} from '@/lib/othr/table2-schema'
import type {
  Table2DataType,
  Table2EntityParty,
  Table2Fact,
  Table2FactValue,
  Table2Node,
} from '@/lib/othr/types'

import { ExportError } from './errors'
import {
  LEI_SCHEME,
  XBRL_NAMESPACES,
  buildNationalIdentifierScheme,
  createIdFactory,
  escapeXml,
  formatXbrlNumber,
  isCountryEnumUri,
  isCurrencyEnumUri,
  isSafeImageDataUri,
  isSafeXhtmlFragment,
  isValidLei,
  orderEnumerationSet,
  stripInvalidXmlChars,
  textToXhtmlParagraphs,
} from './ixbrl'
import { getReportingPeriods, isValidIsoDate } from './reporting-period'

export const OTHR_GENERATOR_NAME = 'MiCA White Paper Generator'
export const TAXONOMY_LABEL = 'ESMA MiCA taxonomy 2025-03-31, Table 2'

/**
 * Schemes for "another identifier required pursuant to applicable national
 * law" (A.7, C.7), by the party the filing role (02) names. The rule, shared
 * with the ART/EMT exporter, is documented at buildNationalIdentifierScheme.
 */
export const NATIONAL_IDENTIFIER_SCHEMES: Record<Table2EntityParty, string> = {
  offeror: buildNationalIdentifierScheme(
    'OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
  ),
  operator: buildNationalIdentifierScheme(
    'OperatorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw'
  ),
}

export interface RenderTable2Options {
  /** Logo as a data URI; only PNG, JPEG and GIF are embedded. */
  logoData?: string
  /** Generation time; also the fallback period anchor when the notification date is missing. */
  generatedAt?: Date
  /** Overrides NEXT_PUBLIC_APP_VERSION (tests). */
  appVersion?: string
  /** Overrides NEXT_PUBLIC_BUILD_ID (tests). */
  buildId?: string
}

// ---------------------------------------------------------------------------
// Schema indexes
// ---------------------------------------------------------------------------

const NODE_BY_QNAME = new Map<string, Table2Node>(
  TABLE2_NODES.map((node) => [node.qname, node])
)

const CHILDREN = new Map<string, Table2Node[]>()
for (const node of TABLE2_NODES) {
  if (!node.parent) continue
  const siblings = CHILDREN.get(node.parent) ?? []
  siblings.push(node)
  CHILDREN.set(node.parent, siblings)
}

function childrenOf(node: Table2Node): Table2Node[] {
  return CHILDREN.get(node.qname) ?? []
}

function descendantsOf(node: Table2Node): Table2Node[] {
  return childrenOf(node).flatMap((child) => [child, ...descendantsOf(child)])
}

const ROOT = TABLE2_NODES.find((node) => node.depth === 0)
if (!ROOT) throw new Error('Table 2 schema has no root node')

const GENERAL_SECTION_QNAME = 'mica:GeneralInformationAboutOtherTokensAbstract'
const TOC_QNAME = 'mica:TableOfContentForOtherTokenWhitePaper'
const OFFEROR_NAME_QNAME = 'mica:NameOfOtherTokenOfferor'
const OPERATOR_NAME_QNAME = 'mica:NameOfOtherTokenOperator'
const DTI_QNAME = 'mica:OtherTokenDigitalTokenIdentifierCode'
const SUBMISSION_TYPE_QNAME = 'mica:OtherTokenTypeOfSubmission'

const ALLOWED_KINDS: Record<
  Table2DataType,
  ReadonlyArray<Table2FactValue['kind']>
> = {
  string: ['text'],
  lei: ['text'],
  textBlock: ['text', 'markdown'],
  boolean: ['boolean', 'statement'],
  date: ['date'],
  integer: ['number'],
  decimal: ['number'],
  monetary: ['number'],
  percent: ['number'],
  energy: ['number'],
  ghgEmissions: ['number'],
  mass: ['number'],
  volume: ['number'],
  enumeration: ['enum'],
  enumerationSet: ['enumSet'],
}

/** Unit id, measure and visible symbol by data type (Reporting Manual Guidance 1.4.1). */
const FIXED_UNITS: Partial<
  Record<Table2DataType, { id: string; measure: string; symbol: string }>
> = {
  integer: { id: 'unit_pure', measure: 'xbrli:pure', symbol: '' },
  decimal: { id: 'unit_pure', measure: 'xbrli:pure', symbol: '' },
  percent: { id: 'unit_pure', measure: 'xbrli:pure', symbol: '%' },
  energy: { id: 'unit_kWh', measure: 'utr:kWh', symbol: 'kWh' },
  ghgEmissions: { id: 'unit_tCO2e', measure: 'utr:tCO2e', symbol: 'tCO2e' },
  mass: { id: 'unit_t', measure: 'utr:t', symbol: 't' },
  volume: { id: 'unit_m3', measure: 'utr:m3', symbol: 'm³' },
}

/**
 * Concepts whose form value is in a smaller unit than the measure of their
 * data type. Delegated Regulation (EU) 2025/422 (Annex, Tables 3 and 4)
 * defines S.14 in kilograms CO2e per transaction and S.27 in grams per
 * transaction; the UTR has no kgCO2e or g-based measure that the Reporting
 * Manual (Guidance 1.4.1) recommends, so the fact keeps utr:tCO2e / utr:t
 * and `scale` states the factor (12.5 kgCO2e is the fact value 0.0125 tCO2e).
 * `symbol` replaces the visible unit.
 */
const UNIT_OVERRIDES: Readonly<
  Record<string, { scale: number; symbol: string }>
> = {
  'mica:GHGIntensity': { scale: -3, symbol: 'kgCO2e per transaction' },
  'mica:WasteIntensityAllTypes': { scale: -6, symbol: 'g per transaction' },
}

/**
 * Visible texts of boolean facts, worded as the ITS (Table 2) words the
 * values. ESMA's terse labels read the opposite way for some fields (A.15
 * "Newly established", G.9 "Non-trading request"), so a bare Yes/No would
 * misinform readers. The fact value (ixt4:fixed-true/false) is unaffected.
 */
const BOOLEAN_VALUE_TEXTS: Readonly<
  Record<string, { true: string; false: string }>
> = {
  'mica:StatementAboutExchangeabilityForOtherToken': {
    true: 'Yes',
    false: 'Not applicable',
  },
  'mica:NewlyEstablishedOfferorsIndicator': {
    true: 'Yes – established for the past three years',
    false: 'No – not established for the past three years',
  },
  'mica:OtherTokenVoluntaryDataFlagIndicator': {
    true: 'Voluntary',
    false: 'Mandatory',
  },
  'mica:LEIEligibilityIndicatorForOtherToken': {
    true: 'Eligible',
    false: 'Not eligible',
  },
  'mica:NontradingRequestIndicatorRelatedToOtherTokens': {
    true: 'Sought',
    false: 'Not sought',
  },
  'mica:UseOfDistributedLedgerTechnologyIndicatorForOtherToken': {
    true: 'Yes, DLT operated by the issuer or a third-party acting on the issuer’s behalf',
    false:
      'No, DLT not operated by the issuer or a third-party acting on the issuer’s behalf',
  },
}

/**
 * Visible titles that differ from the taxonomy's terse labels: ESMA typos
 * ("offerror") and the taxonomy's "other token" wording, replaced by the
 * field names of the ITS (Table 2). Tagging does not depend on them.
 */
const VISIBLE_TITLES: Readonly<Record<string, string>> = {
  'mica:IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading':
    'Issuer different from offeror or person seeking admission to trading',
  'mica:NewlyEstablishedOfferorsIndicator':
    'Established for the past three years',
  'mica:InformationAboutOtherTokenProjectAbstract':
    'Part D - Information about the crypto-asset project',
  'mica:PlannedUseOfCollectedFundsOrOtherTokensExplanatory':
    'Planned use of collected funds or crypto-assets',
  'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract':
    'Part E - Information about the offer to the public of crypto-assets or their admission to trading',
  'mica:AnyOtherOtherTokensDeterminingIssuePrice':
    'Any other crypto-assets determining the issue price',
  'mica:TotalNumberOfOfferedOrTradedOtherTokens':
    'Total number of offered or traded crypto-assets',
  'mica:SafeguardingArrangementsForOfferedFundsOrOtherTokensExplanatory':
    'Safeguarding arrangements for offered funds or crypto-assets',
  'mica:PaymentMethodsForOtherTokenPurchaseExplanatory':
    'Payment methods for crypto-asset purchase',
  'mica:TransferOfPurchasedOtherTokensExplanatory':
    'Transfer of purchased crypto-assets',
  'mica:OtherTokenServiceProviderCharacteristicsAbstract':
    'Crypto-asset service provider characteristics',
  'mica:NameOfOtherTokenServiceProvider':
    'Crypto-asset service provider (CASP) name',
  'mica:InformationAboutOtherTokensAbstract':
    'Part F - Information about the crypto-assets',
  'mica:OtherTokenType': 'Crypto-asset type',
  'mica:InformationAboutOtherTokenFunctionalityExplanatory':
    'Crypto-asset functionality',
  'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract':
    'A description of the characteristics of the crypto-asset, including the data necessary for classification of the crypto-asset white paper in the register referred to in Article 109 of Regulation (EU) 2023/1114, as specified in accordance with paragraph 8 of that Article',
  'mica:DescriptionOfOtherTokenCharacteristicsExplanatory':
    'Crypto-asset characteristics',
  'mica:InformationAboutLanguagesUsedInOtherTokenWhitePaper':
    'Language or languages of the crypto-asset white paper',
  'mica:OtherTokenHomeMemberState': 'Home Member State',
  'mica:OtherTokenHostMemberStates': 'Host Member States',
  'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract':
    'Part G - Information on the rights and obligations attached to the crypto-assets',
  'mica:NumberOfIssuersRetainedOtherTokens': 'Issuer retained crypto-assets',
  'mica:NontradingRequestIndicatorRelatedToOtherTokens':
    'Non-trading request: is admission to trading sought?',
  'mica:OtherTokensPurchaseOrSaleModalitiesExplanatory':
    'Crypto-assets purchase or sale modalities',
  'mica:OtherTokensTransferRestrictionsExplanatory':
    'Crypto-assets transfer restrictions',
  'mica:OtherTokenSchemesDetailsAbstract': 'Crypto-asset schemes details',
  'mica:DistributedLedgerTechnologyForOtherTokenExplanatory':
    'Distributed ledger technology (DLT)',
  'mica:OtherTokenAuditDetailsAbstract': 'Crypto-asset audit details',
  'mica:OtherTokensrelatedRisksExplanatory': 'Crypto-assets-related risks',
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function localName(qname: string): string {
  return qname.slice(qname.indexOf(':') + 1)
}

/** Human name of a field for error messages, e.g. 'A.3 Country'. */
function fieldName(node: Table2Node): string {
  const code = node.code || node.parentCode
  return code ? `${code} ${node.title}` : node.title
}

function displayTitle(title: string): string {
  // The taxonomy spells the summary heading in capitals.
  return title === title.toUpperCase()
    ? title.charAt(0) + title.slice(1).toLowerCase()
    : title
}

/** Title shown in the document: ITS wording where it differs from ESMA's label. */
export function visibleTitle(node: Table2Node): string {
  return displayTitle(VISIBLE_TITLES[node.qname] ?? node.title)
}

function nodeLabelHtml(node: Table2Node): string {
  const title = escapeXml(visibleTitle(node))
  return node.code
    ? `<span class="code">${escapeXml(node.code)}</span> ${title}`
    : title
}

function headingTag(level: number): string {
  return `h${Math.min(Math.max(level, 2), 6)}`
}

function factKey(qname: string, row: number | undefined): string {
  return row === undefined ? qname : `${qname}#${row}`
}

function sanitiseStamp(value: string | undefined, fallback: string): string {
  const cleaned = (value ?? '')
    .replace(/[^A-Za-z0-9._+-]/g, '')
    .replace(/-{2,}/g, '-')
  return cleaned || fallback
}

function readBuildInfo(options: RenderTable2Options): {
  version: string
  buildId: string
} {
  let version: string | undefined
  let buildId: string | undefined
  try {
    // Referenced literally so Next.js inlines them at build time.
    version = process.env.NEXT_PUBLIC_APP_VERSION
    buildId = process.env.NEXT_PUBLIC_BUILD_ID
  } catch {
    // No `process` in this environment.
  }
  return {
    version: sanitiseStamp(options.appVersion ?? version, 'dev'),
    buildId: sanitiseStamp(options.buildId ?? buildId, 'dev'),
  }
}

function sectionId(node: Table2Node): string {
  const part = /^Part ([A-J])\b/.exec(node.title)
  if (part) return `sec_part_${part[1].toLowerCase()}`
  return `sec_${node.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')}`
}

// ---------------------------------------------------------------------------
// Renderer state
// ---------------------------------------------------------------------------

interface ContextDef {
  id: string
  periodType: 'instant' | 'duration'
  axis?: { dimension: string; domainElement: string; row: number }
}

interface UnitDef {
  id: string
  measure: string
}

class RenderState {
  readonly nextId = createIdFactory()
  readonly contexts = new Map<string, ContextDef>()
  readonly units = new Map<string, UnitDef>()
  readonly hiddenFacts: string[] = []

  contextFor(node: Table2Node, row: number | undefined): string {
    const axis = node.typedAxis
    const key = axis
      ? `${node.periodType}|${axis.axis}|${row}`
      : node.periodType
    const existing = this.contexts.get(key)
    if (existing) return existing.id
    const periodTag = node.periodType === 'instant' ? 'instant' : 'duration'
    let def: ContextDef
    if (axis) {
      if (row === undefined) throw new Error(`Missing row for ${node.qname}`)
      const table = (node.parentCode || localName(axis.axis)).replace(
        /[^A-Za-z0-9]/g,
        ''
      )
      def = {
        id: this.nextId(`ctx_${periodTag}_${table}_row${row}`),
        periodType: node.periodType,
        axis: { dimension: axis.axis, domainElement: axis.domainElement, row },
      }
    } else {
      def = { id: this.nextId(`ctx_${periodTag}`), periodType: node.periodType }
    }
    this.contexts.set(key, def)
    return def.id
  }

  unitFor(id: string, measure: string): string {
    if (!this.units.has(id)) this.units.set(id, { id, measure })
    return id
  }
}

// ---------------------------------------------------------------------------
// Fact validation
// ---------------------------------------------------------------------------

interface IndexedFacts {
  byKey: Map<string, Table2Fact>
  rowsByQname: Map<string, Set<number>>
}

function indexFacts(facts: readonly Table2Fact[]): IndexedFacts {
  const byKey = new Map<string, Table2Fact>()
  const rowsByQname = new Map<string, Set<number>>()
  for (const fact of facts) {
    const node = NODE_BY_QNAME.get(fact.qname)
    if (!node) throw new Error(`Unknown Table 2 concept: ${fact.qname}`)
    if (node.abstract || !node.dataType) {
      throw new Error(`Table 2 concept ${fact.qname} is not reportable`)
    }
    if (!ALLOWED_KINDS[node.dataType].includes(fact.value.kind)) {
      throw new Error(
        `Value kind '${fact.value.kind}' does not fit ${fact.qname} (${node.dataType})`
      )
    }
    if (node.typedAxis) {
      if (
        fact.row === undefined ||
        !Number.isInteger(fact.row) ||
        fact.row < 1
      ) {
        throw new Error(`${fact.qname} needs a positive integer row number`)
      }
    } else if (fact.row !== undefined) {
      throw new Error(`${fact.qname} is not a line item of a repeatable table`)
    }
    if (isEmptyValue(fact.value)) continue
    const key = factKey(fact.qname, fact.row)
    if (byKey.has(key)) throw new Error(`Duplicate fact for ${key}`)
    byKey.set(key, fact)
    if (fact.row !== undefined) {
      const rows = rowsByQname.get(fact.qname) ?? new Set<number>()
      rows.add(fact.row)
      rowsByQname.set(fact.qname, rows)
    }
  }
  return { byKey, rowsByQname }
}

/** Facts without content are omitted; the exporter never invents a value. */
function isEmptyValue(value: Table2FactValue): boolean {
  switch (value.kind) {
    case 'text':
      return !stripInvalidXmlChars(value.text).trim()
    case 'markdown':
      return !stripInvalidXmlChars(value.markdown).trim()
    case 'statement':
      return !stripInvalidXmlChars(value.text).trim()
    case 'enumSet':
      return value.options.length === 0
    default:
      return false
  }
}

// ---------------------------------------------------------------------------
// Fact serialisation
// ---------------------------------------------------------------------------

function textBlockContent(value: Table2FactValue): string {
  if (value.kind === 'markdown') {
    const source = stripInvalidXmlChars(value.markdown)
    const converted = markdownToXhtml(source).trim()
    // Defence in depth: anything that is not a well-formed, presentational
    // fragment is exported as escaped text, so the document always parses.
    if (converted && isSafeXhtmlFragment(converted)) return converted
    return textToXhtmlParagraphs(source)
  }
  return value.kind === 'text' ? textToXhtmlParagraphs(value.text) : ''
}

function enumLabel(node: Table2Node, uri: string, label: string): string {
  const trimmed = stripInvalidXmlChars(label).trim()
  if (trimmed) return trimmed
  const option = node.enumOptions?.find((candidate) => candidate.uri === uri)
  if (option) return option.label
  return uri.slice(uri.indexOf('#') + 1)
}

function assertEnumUri(node: Table2Node, uri: string): void {
  let valid: boolean
  if (node.enumOptions) {
    valid = node.enumOptions.some((option) => option.uri === uri)
  } else if (node.enumDomain === 'country:CountryDomain') {
    valid = isCountryEnumUri(uri)
  } else if (node.enumDomain === 'currency:CurrencyDomain') {
    valid = isCurrencyEnumUri(uri)
  } else {
    valid = false
  }
  if (!valid) {
    throw new ExportError(
      `"${fieldName(node)}" has a value that is not in the ESMA list of allowed values. Please choose it again in the form.`
    )
  }
}

function renderNumber(
  node: Table2Node,
  number: { value: number; unit?: string },
  head: string,
  state: RenderState
): string {
  const dataType = node.dataType as Table2DataType
  const { value } = number
  const override = UNIT_OVERRIDES[node.qname]
  let formatted
  try {
    formatted = formatXbrlNumber(value, {
      integer: dataType === 'integer',
      scale: override?.scale ?? (dataType === 'percent' ? -2 : 0),
    })
  } catch {
    throw new ExportError(
      dataType === 'integer'
        ? `"${fieldName(node)}" must be a whole number.`
        : `"${fieldName(node)}" is not a valid number.`
    )
  }
  let unitRef: string
  let prefix = ''
  let suffix = ''
  if (dataType === 'monetary') {
    const currency = (number.unit ?? '').trim().toUpperCase()
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new ExportError(
        `"${fieldName(node)}" needs a currency (ISO 4217 code such as EUR).`
      )
    }
    unitRef = state.unitFor(`unit_${currency}`, `iso4217:${currency}`)
    prefix = `${currency} `
  } else {
    const unit = FIXED_UNITS[dataType]
    if (!unit) throw new Error(`No unit for ${dataType}`)
    unitRef = state.unitFor(unit.id, unit.measure)
    const symbol = override?.symbol ?? unit.symbol
    if (symbol) suffix = symbol === '%' ? ' %' : ` ${symbol}`
  }
  const attributes = [
    head,
    `unitRef="${unitRef}"`,
    `decimals="${formatted.decimals}"`,
    formatted.scale ? `scale="${formatted.scale}"` : '',
    `format="ixt4:num-dot-decimal"`,
    formatted.negative ? 'sign="-"' : '',
  ]
    .filter(Boolean)
    .join(' ')
  return `<span class="number">${escapeXml(prefix)}${formatted.negative ? '-' : ''}<ix:nonFraction ${attributes}>${formatted.display}</ix:nonFraction>${escapeXml(suffix)}</span>`
}

/**
 * Returns the visible markup for one fact; hidden facts are queued on `state`.
 * `inlineLabel` replaces the visible text of boolean and statement facts.
 */
function renderFact(
  node: Table2Node,
  fact: Table2Fact,
  state: RenderState,
  inlineLabel?: string
): string {
  const name = escapeXml(node.qname)
  const contextRef = state.contextFor(node, fact.row)
  const id = state.nextId(
    `fact_${localName(node.qname)}${fact.row === undefined ? '' : `_row${fact.row}`}`
  )
  const value = fact.value
  const head = `name="${name}" contextRef="${contextRef}" id="${id}"`

  switch (value.kind) {
    case 'text':
    case 'markdown': {
      if (node.dataType === 'textBlock') {
        return `<div class="text-block"><ix:nonNumeric ${head} escape="true">${textBlockContent(value)}</ix:nonNumeric></div>`
      }
      const text = stripInvalidXmlChars(
        value.kind === 'text' ? value.text : value.markdown
      ).trim()
      if (node.dataType === 'lei' && !isValidLei(text)) {
        throw new ExportError(
          `"${fieldName(node)}" is not a valid legal entity identifier (ISO 17442).`
        )
      }
      return `<span class="text"><ix:nonNumeric ${head} escape="false">${escapeXml(text)}</ix:nonNumeric></span>`
    }
    case 'boolean': {
      const format = value.value ? 'ixt4:fixed-true' : 'ixt4:fixed-false'
      const texts = BOOLEAN_VALUE_TEXTS[node.qname]
      const text =
        inlineLabel ??
        (value.value ? (texts?.true ?? 'Yes') : (texts?.false ?? 'No'))
      return `<span class="boolean"><ix:nonNumeric ${head} format="${format}" escape="false">${escapeXml(text)}</ix:nonNumeric></span>`
    }
    case 'statement': {
      if (inlineLabel !== undefined) {
        return `<ix:nonNumeric ${head} format="ixt4:fixed-true" escape="false">${escapeXml(inlineLabel)}</ix:nonNumeric>`
      }
      return `<div class="statement"><ix:nonNumeric ${head} format="ixt4:fixed-true" escape="false">${textToXhtmlParagraphs(value.text)}</ix:nonNumeric></div>`
    }
    case 'date': {
      if (!isValidIsoDate(value.iso)) {
        throw new ExportError(
          `"${fieldName(node)}" is not a valid date (YYYY-MM-DD).`
        )
      }
      return `<span class="date"><ix:nonNumeric ${head} escape="false">${value.iso}</ix:nonNumeric></span>`
    }
    case 'number':
      return renderNumber(node, value, head, state)
    case 'enum': {
      assertEnumUri(node, value.uri)
      state.hiddenFacts.push(
        `<ix:nonNumeric ${head} escape="false">${escapeXml(value.uri)}</ix:nonNumeric>`
      )
      return `<span class="enum" style="-ix-hidden:${id}">${escapeXml(enumLabel(node, value.uri, value.label))}</span>`
    }
    case 'enumSet': {
      const labels = new Map<string, string>()
      for (const option of value.options) {
        assertEnumUri(node, option.uri)
        if (!labels.has(option.uri)) {
          labels.set(option.uri, enumLabel(node, option.uri, option.label))
        }
      }
      const ordered = orderEnumerationSet(Array.from(labels.keys()))
      state.hiddenFacts.push(
        `<ix:nonNumeric ${head} escape="false">${escapeXml(ordered.join(' '))}</ix:nonNumeric>`
      )
      const visible = ordered.map((uri) => labels.get(uri) ?? '').join(', ')
      return `<span class="enum" style="-ix-hidden:${id}">${escapeXml(visible)}</span>`
    }
  }
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

interface LayoutContext {
  facts: IndexedFacts
  state: RenderState
  /** Concepts rendered elsewhere (table of contents). */
  skip: ReadonlySet<string>
}

function renderField(
  node: Table2Node,
  fact: Table2Fact,
  ctx: LayoutContext
): string {
  const content = renderFact(node, fact, ctx.state)
  const kind =
    fact.value.kind === 'statement'
      ? ' field-statement'
      : node.dataType === 'textBlock'
        ? ' field-block'
        : ''
  return `<div class="field${kind}"><div class="field-label">${nodeLabelHtml(node)}</div><div class="field-value">${content}</div></div>`
}

function lineItemsOf(node: Table2Node): Table2Node[] {
  return descendantsOf(node).filter(
    (child) => !child.abstract && child.typedAxis
  )
}

function isRepeatableGroup(node: Table2Node): boolean {
  return node.abstract && node.code !== '' && lineItemsOf(node).length > 0
}

function renderRepeatable(
  node: Table2Node,
  level: number,
  ctx: LayoutContext
): string {
  const items = lineItemsOf(node)
  const rows = new Set<number>()
  for (const item of items) {
    for (const row of ctx.facts.rowsByQname.get(item.qname) ?? []) rows.add(row)
  }
  if (rows.size === 0) return ''
  const rowNoun = /management body/i.test(node.title) ? 'Member' : 'Person'
  const tag = headingTag(level)
  const rowTag = headingTag(level + 1)
  const cards = Array.from(rows)
    .sort((a, b) => a - b)
    .map((row) => {
      const fields = items
        .map((item) => {
          const fact = ctx.facts.byKey.get(factKey(item.qname, row))
          return fact ? renderField(item, fact, ctx) : ''
        })
        .join('')
      return `<div class="row-card"><${rowTag} class="row-title">${rowNoun} ${row}</${rowTag}>${fields}</div>`
    })
    .join('')
  return `<div class="group repeatable"><${tag} class="group-title">${nodeLabelHtml(node)}</${tag}>${cards}</div>`
}

function renderNode(
  node: Table2Node,
  level: number,
  ctx: LayoutContext
): string {
  if (ctx.skip.has(node.qname)) return ''
  if (isRepeatableGroup(node)) return renderRepeatable(node, level, ctx)
  const inner = childrenOf(node)
    .map((child) => renderNode(child, level + 1, ctx))
    .join('')
  if (node.abstract) {
    if (!inner) return ''
    const tag = headingTag(level)
    return `<div class="group"><${tag} class="group-title">${nodeLabelHtml(node)}</${tag}>${inner}</div>`
  }
  const fact = node.typedAxis ? undefined : ctx.facts.byKey.get(node.qname)
  const own = fact ? renderField(node, fact, ctx) : ''
  return own + inner
}

interface SectionPlan {
  node: Table2Node
  /** Children rendered as their own sections. */
  promoted: ReadonlySet<string>
}

/** Parts A-J plus General information and Summary as top-level sections. */
function planSections(root: Table2Node): SectionPlan[] {
  const plans: SectionPlan[] = []
  for (const section of childrenOf(root)) {
    // Only the Summary is nested in the taxonomy (under General information)
    // although the ITS presents it as a heading of its own.
    const promoted =
      section.qname === GENERAL_SECTION_QNAME
        ? childrenOf(section).filter((child) => child.abstract)
        : []
    plans.push({
      node: section,
      promoted: new Set(promoted.map((child) => child.qname)),
    })
    for (const child of promoted) {
      plans.push({ node: child, promoted: new Set() })
    }
  }
  return plans
}

interface RenderedSection {
  id: string
  title: string
  html: string
}

function renderSection(
  plan: SectionPlan,
  ctx: LayoutContext
): RenderedSection | null {
  const skip = new Set([...ctx.skip, ...plan.promoted])
  const inner = childrenOf(plan.node)
    .map((child) => renderNode(child, 3, { ...ctx, skip }))
    .join('')
  if (!inner) return null
  const id = ctx.state.nextId(sectionId(plan.node))
  const title = visibleTitle(plan.node)
  const isPart = /^Part [A-J]\b/.test(plan.node.title)
  return {
    id,
    title,
    html: `<div class="section${isPart ? ' part' : ''}" id="${id}"><h2>${escapeXml(title)}</h2>${inner}</div>`,
  }
}

function renderTableOfContents(
  sections: RenderedSection[],
  facts: IndexedFacts,
  state: RenderState
): string {
  const tocNode = NODE_BY_QNAME.get(TOC_QNAME)
  const tocFact = facts.byKey.get(TOC_QNAME)
  const heading =
    tocNode && tocFact
      ? renderTocHeading(tocNode, tocFact, state)
      : 'Table of contents'
  const code = tocNode?.code
    ? `<span class="code">${escapeXml(tocNode.code)}</span> `
    : ''
  const items = sections
    .map(
      (section) =>
        `<li><a href="#${section.id}">${escapeXml(section.title)}</a></li>`
    )
    .join('')
  return `<div class="toc" id="toc"><h2>${code}${heading}</h2><ol>${items}</ol></div>`
}

function renderTocHeading(
  node: Table2Node,
  fact: Table2Fact,
  state: RenderState
): string {
  // 00 is a boolean concept: tag the heading itself with ixt4:fixed-true.
  if (
    fact.value.kind === 'statement' ||
    (fact.value.kind === 'boolean' && fact.value.value)
  ) {
    return renderFact(node, fact, state, 'Table of contents')
  }
  return `Table of contents ${renderFact(node, fact, state)}`
}

function textOf(fact: Table2Fact | undefined): string {
  if (!fact) return ''
  const { value } = fact
  if (value.kind === 'text') return stripInvalidXmlChars(value.text).trim()
  if (value.kind === 'enum') return stripInvalidXmlChars(value.label).trim()
  return ''
}

function renderCover(
  report: Table2Report,
  facts: IndexedFacts,
  identifier: { scheme: 'lei' | 'national'; value: string },
  logoData: string | undefined
): string {
  const { meta } = report
  const rows: Array<[string, string]> = []
  const token = stripInvalidXmlChars(meta.tokenName).trim()
  const abbreviation = stripInvalidXmlChars(meta.tokenAbbreviation).trim()
  if (token || abbreviation) {
    rows.push([
      'Crypto-asset',
      token && abbreviation
        ? `${token} (${abbreviation})`
        : token || abbreviation,
    ])
  }
  const offeror = textOf(facts.byKey.get(OFFEROR_NAME_QNAME))
  const operator = textOf(facts.byKey.get(OPERATOR_NAME_QNAME))
  if (offeror)
    rows.push(['Offeror or person seeking admission to trading', offeror])
  if (operator) rows.push(['Operator of the trading platform', operator])
  rows.push([
    identifier.scheme === 'lei'
      ? 'Legal entity identifier'
      : 'Identifier under applicable national law',
    identifier.value,
  ])
  const dti = textOf(facts.byKey.get(DTI_QNAME))
  if (dti) rows.push(['Digital token identifier', dti])
  const submission = textOf(facts.byKey.get(SUBMISSION_TYPE_QNAME))
  if (submission) rows.push(['Type of submission', submission])

  const title = stripInvalidXmlChars(meta.title).trim() || (ROOT?.title ?? '')
  const logo = isSafeImageDataUri(logoData)
    ? `<img class="cover-logo" src="${escapeXml(logoData)}" alt="" />`
    : ''
  const list = rows
    .map(
      ([label, value]) =>
        `<tr><th scope="row">${escapeXml(label)}</th><td>${escapeXml(value)}</td></tr>`
    )
    .join('')
  return `<div class="cover">${logo}<p class="cover-kicker">Crypto-asset white paper</p><h1>${escapeXml(title)}</h1>${list ? `<table class="cover-meta">${list}</table>` : ''}</div>`
}

// ---------------------------------------------------------------------------
// XBRL header
// ---------------------------------------------------------------------------

function renderContext(
  def: ContextDef,
  identifier: { scheme: string; value: string },
  periods: ReturnType<typeof getReportingPeriods>
): string {
  const period =
    def.periodType === 'instant'
      ? `<xbrli:instant>${periods.instant}</xbrli:instant>`
      : `<xbrli:startDate>${periods.duration.startDate}</xbrli:startDate><xbrli:endDate>${periods.duration.endDate}</xbrli:endDate>`
  const scenario = def.axis
    ? `<xbrli:scenario><xbrldi:typedMember dimension="${escapeXml(def.axis.dimension)}"><${def.axis.domainElement}>${def.axis.row}</${def.axis.domainElement}></xbrldi:typedMember></xbrli:scenario>`
    : ''
  return `<xbrli:context id="${def.id}"><xbrli:entity><xbrli:identifier scheme="${escapeXml(identifier.scheme)}">${escapeXml(identifier.value)}</xbrli:identifier></xbrli:entity><xbrli:period>${period}</xbrli:period>${scenario}</xbrli:context>`
}

const STYLES = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0 auto; max-width: 960px; padding: 24px; font-family: "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 15px; line-height: 1.55; color: #1a1a1a; background: #ffffff; }
a { color: #0b4f8a; }
h1, h2, h3, h4, h5, h6 { color: #0e2841; line-height: 1.3; break-after: avoid; page-break-after: avoid; }
.cover { border-top: 6px solid #072a44; border-bottom: 1px solid #c9d3dd; padding: 20px 0 16px; margin-bottom: 24px; }
.cover-logo { display: block; max-height: 72px; max-width: 240px; width: auto; margin-bottom: 12px; }
.cover-kicker { margin: 0; font-size: 13px; letter-spacing: 0.04em; text-transform: uppercase; color: #4a5a6a; }
.cover h1 { font-size: 26px; margin: 4px 0 16px; }
.cover-meta { border-collapse: collapse; margin: 0; }
.cover-meta th { font-weight: 600; color: #4a5a6a; text-align: left; vertical-align: top; padding: 2px 16px 2px 0; }
.cover-meta td { padding: 2px 0; overflow-wrap: anywhere; }
.section { margin: 0 0 32px; }
.section > h2 { font-size: 20px; border-bottom: 2px solid #072a44; padding-bottom: 6px; margin: 32px 0 16px; }
.group { margin: 16px 0; }
.group-title { font-size: 16px; margin: 20px 0 8px; }
.repeatable .row-card { border: 1px solid #c9d3dd; border-radius: 4px; padding: 8px 14px; margin: 10px 0; break-inside: avoid; page-break-inside: avoid; }
.row-title { font-size: 15px; margin: 6px 0; }
.field { margin: 0 0 14px; }
.field-label { font-weight: 600; color: #33414f; margin-bottom: 4px; break-after: avoid; page-break-after: avoid; }
.code { display: inline-block; min-width: 3em; font-variant-numeric: tabular-nums; color: #072a44; }
.field-value { padding: 8px 12px; border-left: 3px solid #c9d3dd; background: #f7f9fb; overflow-wrap: anywhere; }
.field-value .text { white-space: pre-line; }
.field-statement .field-value { border-left-color: #072a44; background: #eef3f8; font-weight: 500; }
.text-block p, .statement p { margin: 0 0 8px; }
.text-block p:last-child, .statement p:last-child { margin-bottom: 0; }
.text-block table { border-collapse: collapse; margin: 8px 0; }
.text-block th, .text-block td { border: 1px solid #c9d3dd; padding: 4px 8px; text-align: left; vertical-align: top; }
.text-block ul, .text-block ol { margin: 4px 0 8px; padding-left: 24px; }
.text-block h1, .text-block h2, .text-block h3, .text-block h4, .text-block h5, .text-block h6 { font-size: 15px; margin: 10px 0 4px; }
.text-block pre { white-space: pre-wrap; }
.toc { border: 1px solid #c9d3dd; padding: 12px 20px; margin: 0 0 32px; }
.toc h2 { font-size: 18px; margin: 4px 0 8px; }
.toc ol { margin: 0; padding-left: 20px; }
.number { font-variant-numeric: tabular-nums; }
@page { size: A4; margin: 18mm 16mm 20mm; }
@media print {
  body { max-width: none; padding: 0; font-size: 10.5pt; }
  a { color: inherit; }
  .cover { border-top-color: #072a44; }
  .field-value, .field-statement .field-value { background: none; }
  .field-statement .field-value { border-left-width: 3px; }
  .section.part { break-before: page; page-break-before: always; }
  .toc { break-inside: avoid; page-break-inside: avoid; }
}
`

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function resolveIdentifier(report: Table2Report): {
  scheme: 'lei' | 'national'
  schemeUri: string
  value: string
} {
  const entity = report.meta.entityIdentifier
  const value = entity ? stripInvalidXmlChars(entity.value).trim() : ''
  if (!entity || !value) {
    throw new ExportError(
      'The white paper cannot be exported without an identifier for the offeror or person seeking admission to trading: enter the legal entity identifier (A.6) or, where there is none, another identifier required pursuant to applicable national law (A.7). When the operator of a trading platform draws up the white paper, use C.6 or C.7.'
    )
  }
  if (entity.scheme === 'lei') {
    if (!isValidLei(value)) {
      throw new ExportError(
        `The legal entity identifier "${value}" is not a valid ISO 17442 LEI. Check A.6 (or C.6).`
      )
    }
    return { scheme: 'lei', schemeUri: LEI_SCHEME, value }
  }
  // The party comes from the filing role (buildMeta), never from which
  // facts happen to be filled in.
  return {
    scheme: 'national',
    schemeUri: NATIONAL_IDENTIFIER_SCHEMES[entity.party ?? 'offeror'],
    value,
  }
}

function resolveLanguage(language: string): string {
  const trimmed = language.trim()
  return /^[A-Za-z]{2,3}(-[A-Za-z0-9]{1,8})*$/.test(trimmed) ? trimmed : 'en'
}

/**
 * Serialises a Table 2 report as a single Inline XBRL 1.1 XHTML document.
 * Throws ExportError (message suitable for the user) when the report cannot
 * produce a valid document, e.g. without an entity identifier.
 */
export function renderTable2Xhtml(
  report: Table2Report,
  options: RenderTable2Options = {}
): string {
  const generatedAt = options.generatedAt ?? new Date()
  const identifier = resolveIdentifier(report)
  const periods = getReportingPeriods(report.meta.notificationDate, generatedAt)
  const language = resolveLanguage(report.meta.language)
  const build = readBuildInfo(options)
  const facts = indexFacts(report.facts)
  const state = new RenderState()
  const ctx: LayoutContext = { facts, state, skip: new Set([TOC_QNAME]) }

  if (!ROOT) throw new Error('Table 2 schema has no root node')
  const sections = planSections(ROOT)
    .map((plan) => renderSection(plan, ctx))
    .filter((section): section is RenderedSection => section !== null)
  const [first, ...rest] = sections
  const toc = renderTableOfContents(sections, facts, state)
  const cover = renderCover(report, facts, identifier, options.logoData)
  // Cover, then General information (01-06 including the Article 6(3)
  // statement, so it is on the first page), then the table of contents.
  const body = [
    cover,
    first?.html ?? '',
    toc,
    ...rest.map((section) => section.html),
  ].join('\n')

  const contexts = Array.from(state.contexts.values())
    .map((def) =>
      renderContext(
        def,
        { scheme: identifier.schemeUri, value: identifier.value },
        periods
      )
    )
    .join('\n')
  const units = Array.from(state.units.values())
    .map(
      (unit) =>
        `<xbrli:unit id="${unit.id}"><xbrli:measure>${unit.measure}</xbrli:measure></xbrli:unit>`
    )
    .join('\n')
  const hidden = state.hiddenFacts.length
    ? `<ix:hidden>\n${state.hiddenFacts.join('\n')}\n</ix:hidden>\n`
    : ''

  const title =
    stripInvalidXmlChars(report.meta.title).trim() ||
    (ROOT.title ?? 'White paper')
  const tokenLabel = stripInvalidXmlChars(report.meta.tokenName).trim()
  const documentTitle = tokenLabel ? `${tokenLabel} - ${title}` : title
  const generator = `${OTHR_GENERATOR_NAME} ${build.version} (build ${build.buildId})`
  const timestamp = generatedAt.toISOString()

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${OTHR_GENERATOR_NAME} | version ${build.version} | build ${build.buildId} | generated ${timestamp} | ${TAXONOMY_LABEL} -->
<html xmlns="${XBRL_NAMESPACES.xhtml}" xmlns:xbrli="${XBRL_NAMESPACES.xbrli}" xmlns:xbrldi="${XBRL_NAMESPACES.xbrldi}" xmlns:link="${XBRL_NAMESPACES.link}" xmlns:xlink="${XBRL_NAMESPACES.xlink}" xmlns:ix="${XBRL_NAMESPACES.ix}" xmlns:ixt4="${XBRL_NAMESPACES.ixt4}" xmlns:iso4217="${XBRL_NAMESPACES.iso4217}" xmlns:utr="${XBRL_NAMESPACES.utr}" xmlns:mica="${MICA_NAMESPACE}" xml:lang="${language}">
<head>
<meta http-equiv="Content-Type" content="application/xhtml+xml; charset=UTF-8" />
<meta name="generator" content="${escapeXml(generator)}" />
<meta name="dcterms.created" content="${timestamp}" />
<title>${escapeXml(documentTitle)}</title>
<style type="text/css">${STYLES}</style>
</head>
<body>
<div style="display:none">
<ix:header>
${hidden}<ix:references xml:lang="${language}">
<link:schemaRef xlink:type="simple" xlink:href="${TABLE2_SCHEMA_REF}" />
</ix:references>
<ix:resources>
${contexts}
${units}
</ix:resources>
</ix:header>
</div>
<div class="document">
${body}
</div>
</body>
</html>
`
}
