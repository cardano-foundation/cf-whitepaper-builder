import {
  getRepeatableCountKey,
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
  TokenFieldGroup,
  TokenFieldSchema,
  TokenFieldValue,
} from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'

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

interface ExportFact {
  field: TokenFieldSchema
  value: TokenFieldValue
  storageKey: string
  contextRef: string
}

interface ExportGroup {
  heading?: string
  title?: string
  items: Array<{
    label?: string
    facts: ExportFact[]
  }>
}

interface ExportSection {
  id: string
  label: string
  groups: ExportGroup[]
}

interface UnitDefinition {
  id: string
  measure: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function textToHtml(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br />')
}

function getStringValue(value: TokenFieldValue | undefined): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  return ''
}

function getRepeatableItemCount(
  group: TokenFieldGroup,
  values: Record<string, TokenFieldValue>
): number {
  if (!group.repeatable) return 1

  const storedCount = values[getRepeatableCountKey(group.repeatable.key)]
  let populatedCount = 0

  for (const field of group.fields) {
    const prefix = `${field.id}::`
    for (const [key, value] of Object.entries(values)) {
      if (!key.startsWith(prefix) || !isTokenFieldFilled(value)) continue
      const itemNumber = Number.parseInt(key.slice(prefix.length), 10)
      if (Number.isFinite(itemNumber)) {
        populatedCount = Math.max(populatedCount, itemNumber)
      }
    }
  }

  return Math.max(
    group.repeatable.minimumItems,
    typeof storedCount === 'number' && Number.isFinite(storedCount)
      ? Math.floor(storedCount)
      : 0,
    populatedCount
  )
}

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
    <xbrldi:typedMember dimension="${escapeHtml(dimension.axis)}">
     <${dimension.typedDomain}>${escapeHtml(member)}</${dimension.typedDomain}>
    </xbrldi:typedMember>`
      }
      return `
    <xbrldi:explicitMember dimension="${escapeHtml(dimension.axis)}">${escapeHtml(member)}</xbrldi:explicitMember>`
    })
    .join('')

  return `
   <xbrli:scenario>${members}
   </xbrli:scenario>`
}

function renderContext(
  id: string,
  entityIdentifier: string,
  entityIdentifierScheme: string,
  period: TokenFactPeriod,
  dimensions?: TokenDimension[],
  itemIndex?: number
): string {
  const renderedPeriod =
    period.type === 'instant'
      ? `<xbrli:instant>${escapeHtml(period.instant)}</xbrli:instant>`
      : `<xbrli:startDate>${escapeHtml(period.startDate)}</xbrli:startDate><xbrli:endDate>${escapeHtml(period.endDate)}</xbrli:endDate>`
  return `<xbrli:context id="${id}">
   <xbrli:entity>
    <xbrli:identifier scheme="${escapeHtml(entityIdentifierScheme)}">${escapeHtml(entityIdentifier)}</xbrli:identifier>
   </xbrli:entity>
   <xbrli:period>${renderedPeriod}</xbrli:period>${renderScenario(dimensions, itemIndex)}
  </xbrli:context>`
}

function getNumericValue(value: TokenFieldValue): string | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? String(value)
    : undefined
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
  const knownIds: Record<string, string> = {
    'xbrli:pure': 'XBRLI_PURE',
    'utr:kWh': 'UTR_KWH',
    'utr:tCO2e': 'UTR_TCO2E',
    'utr:t': 'UTR_TONNE',
    'utr:m3': 'UTR_M3',
  }
  return {
    id:
      knownIds[measure] ??
      `UNIT_${measure.replace(/[^A-Za-z0-9_-]/g, '_').toUpperCase()}`,
    measure,
  }
}

function getDisplayValue(
  field: TokenFieldSchema,
  value: TokenFieldValue
): string {
  if (field.type === 'booleanTrue') return field.fixedValue || 'true'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'

  if (field.type === 'enumerationSet' && Array.isArray(value)) {
    const options = getTokenFieldOptions(field)
    return value
      .map(
        (code) => options.find((option) => option.code === code)?.name ?? code
      )
      .join(', ')
  }

  if (field.type === 'enumeration' && typeof value === 'string') {
    return (
      getTokenFieldOptions(field).find((option) => option.code === value)
        ?.name ?? value
    )
  }

  return getStringValue(value)
}

function renderFact(
  fact: ExportFact,
  values: Record<string, TokenFieldValue>
): string {
  const { field, value, contextRef } = fact

  if (NUMERIC_FIELD_TYPES.has(field.type)) {
    const numericValue = getNumericValue(value)
    if (numericValue === undefined) return ''
    const unit = getUnitDefinition(fact, values)
    const decimals = field.decimals ?? 'INF'
    const scale = field.scale ?? 0
    return `<ix:nonFraction name="${escapeHtml(field.qname)}" contextRef="${contextRef}" unitRef="${unit.id}" decimals="${escapeHtml(String(decimals))}" scale="${escapeHtml(String(scale))}" format="ixt4:num-dot-decimal">${escapeHtml(numericValue)}</ix:nonFraction>`
  }

  if (field.type === 'booleanTrue') {
    return `<ix:nonNumeric name="${escapeHtml(field.qname)}" contextRef="${contextRef}" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(field.fixedValue || 'true')}</ix:nonNumeric>`
  }

  let factValue: string
  if (field.type === 'enumerationSet') {
    factValue = Array.isArray(value) ? value.join(' ') : ''
  } else {
    factValue = getStringValue(value)
  }

  const language =
    field.type === 'text' || field.type === 'textBlock' || field.type === 'lei'
      ? ' xml:lang="en"'
      : ''
  return `<ix:nonNumeric name="${escapeHtml(field.qname)}" contextRef="${contextRef}"${language} escape="false">${textToHtml(factValue)}</ix:nonNumeric>`
}

function renderVisibleFact(
  fact: ExportFact,
  values: Record<string, TokenFieldValue>
): string {
  const renderedFact = renderFact(fact, values)
  if (!renderedFact) return ''

  const unit =
    fact.field.type === 'monetary'
      ? ` ${escapeHtml(getCurrency(fact, values))}`
      : ''
  return `<div class="field">
    <span class="field-label">${escapeHtml(fact.field.label)}</span>
    <div class="field-value">${renderedFact}${unit}</div>
   </div>`
}

function isSafeLogoData(value: string | undefined): value is string {
  return Boolean(value && /^data:image\/[a-z0-9.+-]+;base64,/i.test(value))
}

export function generateRegulatoryTokenXHTML(
  data: WhitepaperData,
  logoData?: string
): string {
  const schema = getTokenSchema(data.tokenType)
  if (!schema) {
    throw new Error(`No regulatory token schema found for ${data.tokenType}`)
  }

  const values = data.variantFields
  const lei = getStringValue(
    schema.leiField ? values[schema.leiField] : undefined
  ).trim()
  const alternateIdentifier = getStringValue(
    schema.alternateIdentifierField
      ? values[schema.alternateIdentifierField]
      : undefined
  ).trim()
  const entityIdentifier = lei || alternateIdentifier || 'UNKNOWN'
  const entityIdentifierScheme = lei
    ? 'http://standards.iso.org/iso/17442'
    : alternateIdentifier
      ? 'http://esma.europa.eu/mica'
      : 'http://standards.iso.org/iso/17442'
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
  const submissionField = schema.sections
    .flatMap((section) => section.groups)
    .flatMap((group) => group.fields)
    .find((field) => field.id === schema.submissionTypeField)
  const submissionValue = schema.submissionTypeField
    ? values[schema.submissionTypeField]
    : undefined
  const submission =
    submissionField && isTokenFieldFilled(submissionValue)
      ? getDisplayValue(submissionField, submissionValue as TokenFieldValue)
      : 'Not specified'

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
    field: TokenFieldSchema,
    dimensions: TokenDimension[] | undefined,
    itemIndex?: number
  ): string => {
    const period = getTokenFieldPeriod(field)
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

  const sections: ExportSection[] = schema.sections.map((section) => ({
    id: section.id,
    label: section.label,
    groups: section.groups
      .map((group): ExportGroup => {
        const count = getRepeatableItemCount(group, values)
        const items = Array.from({ length: count }, (_, itemIndex) => {
          const repeatableIndex = group.repeatable ? itemIndex : undefined
          const facts = group.fields
            .map((field): ExportFact | undefined => {
              const storageKey = getTokenFieldStorageKey(field, repeatableIndex)
              const value = values[storageKey]
              if (
                field.type === 'booleanTrue' &&
                !isRegulatoryTokenFieldRequired(schema.tokenType, field, values)
              ) {
                return undefined
              }
              if (!isTokenFieldFilled(value)) return undefined
              return {
                field,
                value: value as TokenFieldValue,
                storageKey,
                contextRef: getContextRef(
                  field,
                  field.dimensions,
                  repeatableIndex
                ),
              }
            })
            .filter((fact): fact is ExportFact => Boolean(fact))

          return {
            label: group.repeatable
              ? `${group.repeatable.itemLabel} #${itemIndex + 1}`
              : undefined,
            facts,
          }
        }).filter((item) => item.facts.length > 0)

        return { heading: group.heading, title: group.title, items }
      })
      .filter((group) => group.items.length > 0 || group.heading),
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
    if (getNumericValue(fact.value) === undefined) continue
    const unit = getUnitDefinition(fact, values)
    units.set(unit.id, unit)
  }

  const tableOfContents = exportedSections
    .map(
      (section) =>
        `<li><a href="#${escapeHtml(section.id)}">${escapeHtml(section.label)}</a></li>`
    )
    .join('\n    ')

  const visibleSections = exportedSections
    .map((section) => {
      const groups = section.groups
        .map((group) => {
          const items = group.items
            .map((item) => {
              const fields = item.facts
                .map((fact) => renderVisibleFact(fact, values))
                .filter(Boolean)
                .join('\n')
              if (!fields) return ''
              return item.label
                ? `<div class="member-card">
   <h4>${escapeHtml(item.label)}</h4>
${fields}
  </div>`
                : fields
            })
            .filter(Boolean)
            .join('\n')
          const heading = group.heading
            ? `<h3>${escapeHtml(group.heading)}</h3>\n`
            : ''
          if (!items) return heading
          return `${heading}${group.title ? `<h3>${escapeHtml(group.title)}</h3>\n` : ''}${items}`
        })
        .filter(Boolean)
        .join('\n')
      return `<div class="section" id="${escapeHtml(section.id)}">
  <h2>${escapeHtml(section.label)}</h2>
${groups}
 </div>`
    })
    .join('\n\n')

  const unitResources = Array.from(units.values())
    .map(
      (unit) =>
        `<xbrli:unit id="${unit.id}"><xbrli:measure>${escapeHtml(unit.measure)}</xbrli:measure></xbrli:unit>`
    )
    .join('\n  ')
  const contextResources = Array.from(contexts.values())
    .map((context) =>
      renderContext(
        context.id,
        entityIdentifier,
        entityIdentifierScheme,
        context.period,
        context.dimensions,
        context.itemIndex
      )
    )
    .join('\n  ')

  return `<?xml version="1.0" encoding="UTF-8"?>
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
<!-- MiCA White Paper Generator - ${schema.code} Tokens -->
<head>
 <title>${escapeHtml(schema.code)} White Paper - ${escapeHtml(name)}</title>
 <style type="text/css">
  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 20px; }
  h1 { color: #0E2841; font-size: 24px; border-bottom: 2px solid #072A44; padding-bottom: 10px; }
  h2 { color: #0E2841; font-size: 18px; margin-top: 30px; background: #f5f5f5; padding: 10px; border-left: 4px solid #072A44; }
  h3 { color: #0E2841; font-size: 16px; margin-top: 20px; }
  h4 { color: #0E2841; font-size: 14px; margin: 0 0 12px; }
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
 </style>
</head>
<body>
 <div class="header-info">
  ${isSafeLogoData(logoData) ? `<img class="header-logo" src="${escapeHtml(logoData)}" alt="Logo" />` : ''}
  <h1>White paper for ${escapeHtml(schema.fullName.toLowerCase())}</h1>
  <p><strong>Token:</strong> ${escapeHtml(name)}${abbreviation ? ` (${escapeHtml(abbreviation)})` : ''}</p>
  <p><strong>Issuer identifier:</strong> ${escapeHtml(entityIdentifier)}</p>
  <p><strong>Type of submission:</strong> ${escapeHtml(submission)}</p>
 </div>

 <div class="toc">
  <h2>Table of Contents</h2>
  <ul>
    ${tableOfContents}
  </ul>
 </div>

 ${visibleSections}

 <div style="display:none">
  <ix:header>
   <ix:references>
    <link:schemaRef xlink:type="simple" xlink:href="${escapeHtml(schema.schemaRef)}" />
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
