'use client'

import { Fragment } from 'react'

import { Plus, Trash2 } from 'lucide-react'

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
import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  getRepeatableCountKey,
  getTokenFieldOptions,
  getTokenFieldStorageKey,
  getTokenOptionSet,
  getTokenSchema,
} from '@/lib/token-config'
import {
  getRegulatoryTokenFieldError,
  isRegulatoryTokenFieldRequired,
} from '@/lib/token-validation'
import type {
  TokenFieldGroup,
  TokenFieldSchema,
  TokenFieldValue,
} from '@/lib/types/token'

function fieldHint(field: TokenFieldSchema): string | undefined {
  const details = [field.description]
  if (!field.required && field.requirement) {
    details.push(`Conditional rule: ${field.requirement}`)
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
  const hint = fieldHint(field)
  const required =
    data.tokenType === 'OTHR'
      ? field.required
      : isRegulatoryTokenFieldRequired(
          data.tokenType,
          field,
          data.variantFields
        )
  const error = getRegulatoryTokenFieldError(field, value, data.variantFields)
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
          label={field.label.replace(/\s+#1$/, '')}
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
    case 'monetary':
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
            step={0.01}
            placeholder="Amount"
          />
          <SelectField
            label="Currency"
            fieldId={`${storageKey}__unit`}
            value={
              stringValue(data.variantFields[`${storageKey}__unit`]) || 'EUR'
            }
            onChange={(unit) => updateVariantField(`${storageKey}__unit`, unit)}
            options={getTokenOptionSet('CurrencyCode')}
          />
        </div>
      )
    case 'integer':
    case 'decimal':
    case 'percent':
    case 'energy':
    case 'ghgEmissions':
    case 'mass':
    case 'volume': {
      const units = {
        percent: '%',
        energy: 'kWh',
        ghgEmissions: 'tCO2e',
        mass: 'tonnes',
        volume: 'm³',
      } as const
      return (
        <NumberField
          label={field.label}
          fieldId={storageKey}
          value={numberValue(value)}
          onChange={update}
          required={required}
          hint={hint}
          error={error}
          isInteger={field.type === 'integer'}
          step={field.type === 'integer' ? 1 : 0.0001}
          unit={
            field.type in units
              ? units[field.type as keyof typeof units]
              : undefined
          }
        />
      )
    }
    default:
      return (
        <TextField
          label={field.label}
          fieldId={storageKey}
          value={stringValue(value)}
          onChange={update}
          required={required}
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
  const repeatable = group.repeatable
  if (!repeatable) return null

  const countKey = getRepeatableCountKey(repeatable.key)
  const storedCount = data.variantFields[countKey]
  const count =
    typeof storedCount === 'number'
      ? Math.max(repeatable.minimumItems, storedCount)
      : repeatable.initialItems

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
  }

  return (
    <Subsection title={group.title || repeatable.itemLabel}>
      <div className="space-y-4">
        {Array.from({ length: count }, (_, itemIndex) => (
          <div
            key={itemIndex}
            className="border-border bg-card rounded-lg border p-4 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-foreground text-sm font-medium">
                {repeatable.itemLabel} #{itemIndex + 1}
              </p>
              {count > repeatable.minimumItems && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(itemIndex)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Remove
                </Button>
              )}
            </div>
            <RegulatoryFieldGrid fields={group.fields} itemIndex={itemIndex} />
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => updateVariantField(countKey, count + 1)}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Add {repeatable.itemLabel.toLowerCase()}
        </Button>
      </div>
    </Subsection>
  )
}

export function RegulatoryTokenForm() {
  const { data } = useWhitepaper()
  const schema = getTokenSchema(data.tokenType)
  if (!schema) return null

  return schema.sections.map((section) => (
    <SectionWrapper key={section.id} sectionId={section.id}>
      {section.groups.map((group, index) => (
        <Fragment key={`${section.id}-${index}`}>
          {group.heading && (
            <h3 className="text-foreground text-base font-semibold">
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
}
