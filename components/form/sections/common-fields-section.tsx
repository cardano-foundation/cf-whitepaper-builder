'use client'

import { useId, useState } from 'react'

import { Check, ChevronDown, ChevronUp, Layers } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { ISO_COUNTRIES } from '@/lib/iso-countries'
import {
  type EntityPart,
  type PanelEdits,
  buildEntityPayload,
  hasEntityValues as entityHasValues,
  flattenEntity,
  getEntityTargets,
  readEntity,
  recordPanelEdit,
  resolvePanelValues,
  unflattenEntity,
} from '@/lib/othr/common-fields'
import type { Address } from '@/lib/types/whitepaper'

import {
  DateField,
  LEIField,
  MarkdownField,
  SelectField,
  TextField,
} from '../fields'
import { FieldGrid, Subsection } from '../section-wrapper'

function TargetCheckboxes({
  groupId,
  targets,
  selected,
  onChange,
}: {
  groupId: string
  targets: { id: string; label: string }[]
  selected: ReadonlySet<string>
  onChange: (id: string, checked: boolean) => void
}) {
  return (
    <div className="flex flex-wrap gap-4" role="group" aria-label="Apply to">
      {targets.map((target) => (
        <div key={target.id} className="flex items-center gap-2">
          <Checkbox
            id={`${groupId}-${target.id}`}
            checked={selected.has(target.id)}
            onCheckedChange={(checked) => onChange(target.id, checked === true)}
          />
          <Label
            htmlFor={`${groupId}-${target.id}`}
            className="text-body-sm cursor-pointer font-normal"
          >
            {target.label}
          </Label>
        </div>
      ))}
    </div>
  )
}

function ApplyButton({
  applied,
  disabled,
  onClick,
}: {
  applied: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button type="button" size="sm" onClick={onClick} disabled={disabled}>
      {applied ? (
        <>
          <Check aria-hidden="true" />
          Applied
        </>
      ) : (
        'Apply'
      )}
    </Button>
  )
}

const hasText = (value: string) => value.trim() !== ''

function toggle(set: ReadonlySet<string>, id: string, checked: boolean) {
  const next = new Set(set)
  if (checked) next.add(id)
  else next.delete(id)
  return next
}

/**
 * The panel's inputs show the live draft values (the filing part, E/G and
 * H/J), overlaid with what the user typed in the panel while the draft still
 * holds the value it was typed over (see PanelEdit). Editing a part directly
 * therefore updates the panel, and Apply never writes stale values back. The
 * parent remounts the panel (React key) whenever the whole draft is
 * replaced, e.g. after an import, which drops unapplied edits.
 */
function CommonFieldsPanel() {
  const { data, updateSection } = useWhitepaper()
  const groupId = useId()
  const { filingPart, targets } = getEntityTargets(data)

  const [edits, setEdits] = useState<{
    entity: PanelEdits
    legal: PanelEdits
    tech: PanelEdits
  }>({ entity: {}, legal: {}, tech: {} })

  const liveEntity = flattenEntity(readEntity(data[filingPart]))
  const entity = unflattenEntity(resolvePanelValues(liveEntity, edits.entity))
  const liveLegal = {
    applicableLaw: data.partG.applicableLaw || data.partE.applicableLaw,
    competentCourt: data.partG.competentCourt || data.partE.competentCourt,
  }
  const legal = resolvePanelValues(liveLegal, edits.legal)
  const liveTech = {
    consensusMechanism:
      data.partH.consensusMechanism || data.partJ.consensusMechanism,
    incentiveMechanisms:
      data.partH.incentiveMechanisms || data.partJ.incentiveMechanisms,
  }
  const tech = resolvePanelValues(liveTech, edits.tech)

  const editEntity = (field: string, value: string) =>
    setEdits((current) => ({
      ...current,
      entity: recordPanelEdit(current.entity, field, value, liveEntity),
    }))
  const editLegal = (field: keyof typeof liveLegal, value: string) =>
    setEdits((current) => ({
      ...current,
      legal: recordPanelEdit(current.legal, field, value, liveLegal),
    }))
  const editTech = (field: keyof typeof liveTech, value: string) =>
    setEdits((current) => ({
      ...current,
      tech: recordPanelEdit(current.tech, field, value, liveTech),
    }))

  const [entityTargets, setEntityTargets] = useState<ReadonlySet<string>>(
    () => new Set([filingPart])
  )
  const [legalTargets, setLegalTargets] = useState<ReadonlySet<string>>(
    () => new Set(['partE', 'partG'])
  )
  const [techTargets, setTechTargets] = useState<ReadonlySet<string>>(
    () => new Set(['partH', 'partJ'])
  )
  const [applied, setApplied] = useState<'entity' | 'legal' | 'tech' | null>(
    null
  )

  const flashApplied = (group: 'entity' | 'legal' | 'tech') => {
    setApplied(group)
    setTimeout(
      () => setApplied((current) => (current === group ? null : current)),
      2000
    )
  }

  const availableTargets = new Set(targets.map((target) => target.id))
  const selectedEntityTargets = [...entityTargets].filter(
    (id): id is EntityPart => availableTargets.has(id as EntityPart)
  )

  const handleApplyEntity = () => {
    for (const target of selectedEntityTargets) {
      const payload = buildEntityPayload(entity, target, data[target])
      if (Object.keys(payload).length > 0) updateSection(target, payload)
    }
    flashApplied('entity')
  }

  const handleApplyLegal = () => {
    const payload = Object.fromEntries(
      Object.entries(legal).filter(([, value]) => hasText(value))
    )
    if (legalTargets.has('partE')) updateSection('partE', payload)
    if (legalTargets.has('partG')) updateSection('partG', payload)
    flashApplied('legal')
  }

  const handleApplyTech = () => {
    const payload = Object.fromEntries(
      Object.entries(tech).filter(([, value]) => hasText(value))
    )
    if (techTargets.has('partH')) updateSection('partH', payload)
    if (techTargets.has('partJ')) updateSection('partJ', payload)
    flashApplied('tech')
  }

  const hasEntityValues = entityHasValues(entity)
  const setAddress = (
    kind: 'registeredAddress' | 'headOffice',
    value: Partial<Address>
  ) => {
    for (const [part, text] of Object.entries(value)) {
      editEntity(`${kind}.${part}`, text)
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <p className="text-body-sm text-muted-foreground">
        The fields show the current values of the parts. Apply copies the
        non-empty fields to the selected parts; empty fields never overwrite
        what is already there.
      </p>

      <div className="border-border bg-page space-y-4 rounded-lg border p-4">
        <h3 className="text-body text-foreground font-normal">
          Entity information
        </h3>

        <FieldGrid columns={2}>
          <TextField
            label="Name"
            fieldId={`${groupId}-name`}
            value={entity.name}
            onChange={(value) => editEntity('name', value)}
            placeholder="Legal name of the entity"
          />
          <TextField
            label="Legal form"
            fieldId={`${groupId}-legalForm`}
            value={entity.legalForm}
            onChange={(value) => editEntity('legalForm', value)}
            placeholder="e.g. GmbH, Ltd, S.A."
          />
        </FieldGrid>

        {(['registeredAddress', 'headOffice'] as const).map((kind) => (
          <Subsection
            key={kind}
            title={
              kind === 'registeredAddress'
                ? 'Registered address'
                : 'Head office'
            }
          >
            <TextField
              label="Address"
              fieldId={`${groupId}-${kind}-address`}
              value={entity[kind].address}
              onChange={(value) => setAddress(kind, { address: value })}
              placeholder="Street, number, postal code and city"
            />
            <FieldGrid columns={2}>
              <SelectField
                label="Country"
                fieldId={`${groupId}-${kind}-country`}
                value={entity[kind].country}
                onChange={(value) => setAddress(kind, { country: value })}
                options={ISO_COUNTRIES}
                placeholder="Select country"
                clearable
              />
              <TextField
                label="Sub-division"
                fieldId={`${groupId}-${kind}-subdivision`}
                value={entity[kind].subdivision}
                onChange={(value) => setAddress(kind, { subdivision: value })}
                placeholder="e.g. DE-BE"
              />
            </FieldGrid>
          </Subsection>
        ))}

        <FieldGrid columns={2}>
          <DateField
            label="Registration date"
            fieldId={`${groupId}-registrationDate`}
            value={entity.registrationDate}
            onChange={(value) => editEntity('registrationDate', value)}
          />
          <LEIField
            label="Legal entity identifier"
            fieldId={`${groupId}-lei`}
            value={entity.legalEntityIdentifier}
            onChange={(value) => editEntity('legalEntityIdentifier', value)}
          />
        </FieldGrid>

        <FieldGrid columns={2}>
          <TextField
            label="National identifier"
            fieldId={`${groupId}-nationalId`}
            value={entity.nationalIdentifier}
            onChange={(value) => editEntity('nationalIdentifier', value)}
            placeholder="e.g. company registration number"
          />
          <TextField
            label="Parent company"
            fieldId={`${groupId}-parentCompany`}
            value={entity.parentCompany}
            onChange={(value) => editEntity('parentCompany', value)}
            placeholder="Name of the parent company"
          />
        </FieldGrid>

        <MarkdownField
          label="Business activity"
          fieldId={`${groupId}-businessActivity`}
          value={entity.businessActivity}
          onChange={(value) => editEntity('businessActivity', value)}
          rows={3}
        />
        <MarkdownField
          label="Parent company business activity"
          fieldId={`${groupId}-parentBusinessActivity`}
          value={entity.parentCompanyBusinessActivity}
          onChange={(value) =>
            editEntity('parentCompanyBusinessActivity', value)
          }
          rows={3}
        />

        <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
          <span className="text-body-sm text-muted-foreground">Apply to:</span>
          <TargetCheckboxes
            groupId={`${groupId}-entity`}
            targets={targets}
            selected={entityTargets}
            onChange={(id, checked) =>
              setEntityTargets((set) => toggle(set, id, checked))
            }
          />
          <ApplyButton
            applied={applied === 'entity'}
            disabled={
              !hasEntityValues ||
              selectedEntityTargets.length === 0 ||
              applied === 'entity'
            }
            onClick={handleApplyEntity}
          />
        </div>
      </div>

      <div className="border-border bg-page space-y-4 rounded-lg border p-4">
        <h3 className="text-body text-foreground font-normal">
          Applicable law and competent court
        </h3>
        <MarkdownField
          label="Applicable law"
          fieldId={`${groupId}-applicableLaw`}
          value={legal.applicableLaw}
          onChange={(value) => editLegal('applicableLaw', value)}
          rows={3}
        />
        <MarkdownField
          label="Competent court"
          fieldId={`${groupId}-competentCourt`}
          value={legal.competentCourt}
          onChange={(value) => editLegal('competentCourt', value)}
          rows={3}
        />
        <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
          <span className="text-body-sm text-muted-foreground">Apply to:</span>
          <TargetCheckboxes
            groupId={`${groupId}-legal`}
            targets={[
              { id: 'partE', label: 'E.39 and E.40 (offer)' },
              { id: 'partG', label: 'G.18 and G.19 (crypto-asset)' },
            ]}
            selected={legalTargets}
            onChange={(id, checked) =>
              setLegalTargets((set) => toggle(set, id, checked))
            }
          />
          <ApplyButton
            applied={applied === 'legal'}
            disabled={
              !Object.values(legal).some(hasText) ||
              legalTargets.size === 0 ||
              applied === 'legal'
            }
            onClick={handleApplyLegal}
          />
        </div>
      </div>

      <div className="border-border bg-page space-y-4 rounded-lg border p-4">
        <h3 className="text-body text-foreground font-normal">
          Consensus and incentive mechanisms
        </h3>
        <MarkdownField
          label="Consensus mechanism"
          fieldId={`${groupId}-consensusMechanism`}
          value={tech.consensusMechanism}
          onChange={(value) => editTech('consensusMechanism', value)}
          rows={2}
        />
        <MarkdownField
          label="Incentive mechanisms and applicable fees"
          fieldId={`${groupId}-incentiveMechanisms`}
          value={tech.incentiveMechanisms}
          onChange={(value) => editTech('incentiveMechanisms', value)}
          rows={2}
        />
        <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
          <span className="text-body-sm text-muted-foreground">Apply to:</span>
          <TargetCheckboxes
            groupId={`${groupId}-tech`}
            targets={[
              { id: 'partH', label: 'H.4 and H.5 (technology)' },
              { id: 'partJ', label: 'S.4 and S.5 (sustainability)' },
            ]}
            selected={techTargets}
            onChange={(id, checked) =>
              setTechTargets((set) => toggle(set, id, checked))
            }
          />
          <ApplyButton
            applied={applied === 'tech'}
            disabled={
              !Object.values(tech).some(hasText) ||
              techTargets.size === 0 ||
              applied === 'tech'
            }
            onClick={handleApplyTech}
          />
        </div>
      </div>
    </div>
  )
}

interface CommonFieldsSectionProps {
  /** Increment to expand the panel (e.g. from the sidebar shortcut). */
  expandTrigger?: number
}

export function CommonFieldsSection({
  expandTrigger,
}: CommonFieldsSectionProps) {
  const { draftRevision } = useWhitepaper()
  const [isExpanded, setIsExpanded] = useState(false)
  const [seenTrigger, setSeenTrigger] = useState(expandTrigger)
  const contentId = useId()

  // Expand when the trigger changes (adjusting state during render instead of
  // in an effect, see https://react.dev/learn/you-might-not-need-an-effect).
  if (expandTrigger !== seenTrigger) {
    setSeenTrigger(expandTrigger)
    if (expandTrigger) setIsExpanded(true)
  }

  return (
    <section
      id="section-commonFields"
      aria-labelledby={`${contentId}-title`}
      className="border-border bg-card scroll-mt-20 rounded-xl border"
    >
      <div
        className={`hover:bg-tint-weak ease-site flex cursor-pointer items-center justify-between gap-4 rounded-t-xl p-4 transition-colors duration-(--site-duration-fast) md:px-6 ${isExpanded ? 'border-border border-b' : 'rounded-b-xl'}`}
        onClick={() => setIsExpanded((value) => !value)}
      >
        <div className="min-w-0 flex-1">
          <h2
            id={`${contentId}-title`}
            className="text-h5 text-card-foreground flex items-center gap-2"
          >
            <Layers
              className="text-accent-text size-5 shrink-0"
              aria-hidden="true"
            />
            Common Fields
          </h2>
          <p className="text-body-sm text-muted-foreground mt-0.5">
            Optional: fill in repeating fields once and apply them to selected
            sections
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground shrink-0"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          aria-label={
            isExpanded ? 'Collapse Common Fields' : 'Expand Common Fields'
          }
          onClick={(event) => {
            event.stopPropagation()
            setIsExpanded((value) => !value)
          }}
        >
          {isExpanded ? (
            <ChevronUp aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </Button>
      </div>

      <div
        id={contentId}
        className={`ease-site grid transition-[grid-template-rows] duration-(--site-duration-slow) motion-reduce:transition-none ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
        inert={!isExpanded}
        aria-hidden={!isExpanded}
      >
        <div className="overflow-hidden">
          <CommonFieldsPanel key={draftRevision} />
        </div>
      </div>
    </section>
  )
}
