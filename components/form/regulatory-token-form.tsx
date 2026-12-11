'use client'

import { Fragment } from 'react'

import { FlaskConical, Plus, Trash2 } from 'lucide-react'

import {
  BooleanField,
  DateField,
  LEIField,
  MultiSelectField,
  NumberField,
  SelectField,
  TextBlockField,
  TextField,
} from '@/components/form/fields'
import {
  FieldGrid,
  SectionWrapper,
  Subsection,
} from '@/components/form/section-wrapper'
import {
  ROW_HEADING_ATTRIBUTE,
  ROW_HEADING_CLASS,
  useRowRemovalFocus,
} from '@/components/form/sections/use-row-removal-focus'
import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  SCALED_UNIT_LABELS,
  getRepeatableCountKey,
  getRepeatableItemCount,
  getTokenFieldOptions,
  getTokenFieldStorageKey,
  getTokenSchema,
} from '@/lib/token-config'
import {
  ENERGY_THRESHOLD_HINT,
  getRegulatoryFieldWarnings,
  getRegulatoryTokenFieldError,
  isEnergyThresholdField,
  isRegulatoryTokenFieldRequired,
} from '@/lib/token-validation'
import type {
  RegulatoryTokenType,
  TokenFieldGroup,
  TokenFieldSchema,
  TokenFieldValue,
  TokenOption,
} from '@/lib/types/token'

const NUMBER_UNITS: Partial<Record<TokenFieldSchema['type'], string>> = {
  percent: '%',
  energy: 'kWh',
  ghgEmissions: 'tCO2e',
  mass: 'tonnes',
  volume: 'm³',
}

/** Keeps a stored currency selectable even if it is no longer in the list. */
function currencyOptions(
  field: TokenFieldSchema,
  selected: string
): TokenOption[] {
  const options = getTokenFieldOptions(field)
  if (!selected || options.some((option) => option.code === selected)) {
    return options
  }
  return [
    { code: selected, name: `${selected} (no longer listed)` },
    ...options,
  ]
}

function fieldHint(
  field: TokenFieldSchema,
  tokenType: RegulatoryTokenType | 'OTHR',
  storageKey: string,
  values: Record<string, TokenFieldValue>
): string | undefined {
  const details = [field.description]
  if (!field.required && field.requirement) {
    details.push(`Conditional rule: ${field.requirement}`)
  }
  if (tokenType !== 'OTHR' && isEnergyThresholdField(tokenType, field.id)) {
    details.push(ENERGY_THRESHOLD_HINT)
  }
  // ESMA warning rules never block completion; the hint says what ESMA
  // expects, and the export dialog lists the same warnings.
  if (tokenType !== 'OTHR') {
    for (const warning of getRegulatoryFieldWarnings(
      tokenType,
      storageKey,
      values
    )) {
      details.push(`Warning: ${warning}`)
    }
  }
  return details.filter(Boolean).join(' ') || undefined
}

function stringValue(value: TokenFieldValue | undefined): string {
  return typeof value === 'string' ? value : ''
}

function numberValue(value: TokenFieldValue | undefined): number | null {
  return typeof value === 'number' ? value : null
}

function stringArrayValue(value: TokenFieldValue | undefined): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function RegulatoryField({
  field,
  storageKey = field.id,
}: {
  field: TokenFieldSchema
  storageKey?: string
}) {
  const { data, updateVariantField } = useWhitepaper()
  const value = data.variantFields[storageKey]
  const hint = fieldHint(field, data.tokenType, storageKey, data.variantFields)
  const required =
    data.tokenType === 'OTHR'
      ? field.required
      : isRegulatoryTokenFieldRequired(
          data.tokenType,
          field,
          data.variantFields
        )
  const error = getRegulatoryTokenFieldError(field, value)
  const update = (nextValue: TokenFieldValue) =>
    updateVariantField(storageKey, nextValue)

  // Conditional fixed facts are generated automatically when their rule
  // applies; outside that branch there is nothing for the user to edit.
  if (field.type === 'booleanTrue' && !required) return null

  switch (field.type) {
    case 'booleanTrue':
      return (
        <BooleanField
          label={field.label}
          fieldId={storageKey}
          value={required && value === true}
          onChange={update}
          required={required}
          fixedText={field.fixedValue || 'true'}
          hint={hint}
        />
      )
    case 'boolean':
      return (
        <BooleanField
          label={field.label}
          fieldId={storageKey}
          value={typeof value === 'boolean' ? value : null}
          onChange={update}
          required={required}
          hint={hint}
        />
      )
    case 'date':
      return (
        <DateField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          required={required}
          hint={hint}
          error={error}
        />
      )
    case 'lei':
      return (
        <LEIField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          required={required}
          hint={hint}
        />
      )
    case 'enumeration':
      return (
        <SelectField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          options={getTokenFieldOptions(field)}
          required={required}
          hint={hint}
          error={error}
        />
      )
    case 'enumerationSet':
      return (
        <MultiSelectField
          label={field.label}
          fieldId={storageKey}
          value={stringArrayValue(value)}
          onChange={update}
          options={getTokenFieldOptions(field)}
          required={required}
          hint={hint}
          error={error}
        />
      )
    case 'textBlock':
      return (
        <TextBlockField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          required={required}
          hint={hint}
          error={error}
          rows={5}
        />
      )
    case 'monetary': {
      const unitKey = `${storageKey}__unit`
      const unit =
        stringValue(data.variantFields[unitKey]) || field.defaultUnit || 'EUR'
      return (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.55fr)]">
          <NumberField
            label={field.label}
            fieldId={storageKey}
            value={numberValue(value)}
            onChange={update}
            required={required}
            hint={hint}
            error={error}
            min={0}
            placeholder="Amount"
          />
          <SelectField
            label="Currency"
            fieldId={unitKey}
            value={unit}
            onChange={(nextUnit) => updateVariantField(unitKey, nextUnit)}
            options={currencyOptions(field, unit)}
          />
        </div>
      )
    }
    case 'integer':
    case 'decimal':
    case 'percent':
    case 'energy':
    case 'ghgEmissions':
    case 'mass':
    case 'volume':
      return (
        <NumberField
          label={field.label}
          fieldId={storageKey}
          value={numberValue(value)}
          onChange={update}
          required={required}
          hint={hint}
          error={error}
          integer={field.type === 'integer'}
          min={0}
          max={field.type === 'percent' ? 100 : undefined}
          unit={
            SCALED_UNIT_LABELS[field.qname]?.input ?? NUMBER_UNITS[field.type]
          }
        />
      )
    default:
      return (
        <TextField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          required={required}
          placeholder={field.placeholder}
          hint={hint}
          error={error}
        />
      )
  }
}

function RegulatoryFieldGrid({
  fields,
  itemIndex,
}: {
  fields: TokenFieldSchema[]
  itemIndex?: number
}) {
  const visibleFields = fields.filter((field) => !field.hidden)
  const longForm = visibleFields.some(
    (field) => field.type === 'textBlock' || field.type === 'booleanTrue'
  )
  if (visibleFields.length === 0) return null

  return (
    <FieldGrid columns={longForm ? 1 : 2}>
      {visibleFields.map((field) => (
        <RegulatoryField
          key={field.id}
          field={field}
          storageKey={getTokenFieldStorageKey(field, itemIndex)}
        />
      ))}
    </FieldGrid>
  )
}

function RepeatableGroup({ group }: { group: TokenFieldGroup }) {
  const { data, updateVariantField } = useWhitepaper()
  const { listRef, addRef, focusAfterRemoval } = useRowRemovalFocus()
  const repeatable = group.repeatable
  if (!repeatable) return null

  const countKey = getRepeatableCountKey(repeatable.key)
  const count = getRepeatableItemCount(group, data.variantFields)

  const removeItem = (itemIndex: number) => {
    for (let index = itemIndex; index < count - 1; index++) {
      for (const field of group.fields) {
        const currentKey = getTokenFieldStorageKey(field, index)
        const nextKey = getTokenFieldStorageKey(field, index + 1)
        updateVariantField(currentKey, data.variantFields[nextKey] ?? null)
        if (field.type === 'monetary') {
          updateVariantField(
            `${currentKey}__unit`,
            data.variantFields[`${nextKey}__unit`] ?? field.defaultUnit ?? 'EUR'
          )
        }
      }
    }

    for (const field of group.fields) {
      const trailingKey = getTokenFieldStorageKey(field, count - 1)
      updateVariantField(trailingKey, null)
      if (field.type === 'monetary') {
        updateVariantField(`${trailingKey}__unit`, field.defaultUnit ?? 'EUR')
      }
    }
    updateVariantField(countKey, count - 1)
    // Keep focus in the list instead of dropping it to <body> (WCAG 2.4.3).
    focusAfterRemoval(itemIndex)
  }

  return (
    <Subsection title={group.title || repeatable.itemLabel}>
      <div ref={listRef} className="space-y-4">
        {Array.from({ length: count }, (_, itemIndex) => (
          <div
            key={itemIndex}
            className="border-border bg-card rounded-lg border p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <p
                {...{ [ROW_HEADING_ATTRIBUTE]: '' }}
                tabIndex={-1}
                className={ROW_HEADING_CLASS}
              >
                {repeatable.itemLabel} #{itemIndex + 1}
              </p>
              {count > repeatable.minimumItems && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(itemIndex)}
                  aria-label={`Remove ${repeatable.itemLabel.toLowerCase()} #${itemIndex + 1}`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Trash2 aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
            <RegulatoryFieldGrid fields={group.fields} itemIndex={itemIndex} />
          </div>
        ))}
        <Button
          ref={addRef}
          type="button"
          variant="outline"
          size="sm"
          onClick={() => updateVariantField(countKey, count + 1)}
        >
          <Plus aria-hidden="true" />
          Add {repeatable.itemLabel.toLowerCase()}
        </Button>
      </div>
    </Subsection>
  )
}

/**
 * Shown above every ART/EMT draft, including drafts opened from a file or a
 * deep link that never passed through the template picker.
 */
export function RegulatoryBetaNotice({
  tokenType,
}: {
  tokenType: RegulatoryTokenType
}) {
  const schema = getTokenSchema(tokenType)
  if (!schema) return null
  const headingId = `regulatory-beta-notice-${tokenType.toLowerCase()}`
  return (
    <section
      aria-labelledby={headingId}
      // DS warning callout (same look as Alert variant="warning"): raised
      // surface, warning rule on the left, the tone on the icon only.
      className="border-border border-l-status-dot-warning bg-raised text-foreground rounded-lg border border-l-[3px] px-4 py-3"
    >
      <h2
        id={headingId}
        className="text-body-sm flex items-center gap-2 font-semibold"
      >
        <FlaskConical
          aria-hidden="true"
          className="text-status-dot-warning size-4 shrink-0"
        />
        Beta template: {schema.fullName.toLowerCase()} (Table{' '}
        {schema.tableNumber})
      </h2>
      <div className="text-body-sm text-muted-foreground mt-1 space-y-2 pl-6">
        <p>
          This template is still being validated, so the exported file may
          contain errors that the form does not catch.
        </p>
        <p>
          Before you file, check the exported file against ESMA&apos;s MiCA
          taxonomy (version 2025-03-31) and confirm its content and format with
          your national competent authority.
        </p>
      </div>
    </section>
  )
}

export function RegulatoryTokenForm() {
  const { data } = useWhitepaper()
  const schema = getTokenSchema(data.tokenType)
  if (!schema) return null

  const sections = schema.sections.map((section) => (
    <SectionWrapper key={section.id} sectionId={section.id}>
      {section.groups.map((group, index) => (
        <Fragment key={`${section.id}-${index}`}>
          {group.heading && (
            <h3 className="text-body text-foreground font-semibold">
              {group.heading}
            </h3>
          )}
          {group.repeatable ? (
            <RepeatableGroup group={group} />
          ) : group.title ? (
            <Subsection title={group.title}>
              <RegulatoryFieldGrid fields={group.fields} />
            </Subsection>
          ) : (
            <RegulatoryFieldGrid fields={group.fields} />
          )}
        </Fragment>
      ))}
    </SectionWrapper>
  ))

  return (
    <>
      <RegulatoryBetaNotice tokenType={schema.tokenType} />
      {sections}
    </>
  )
}
