'use client'

import { useState } from 'react'

import { Check, ChevronDown, ChevronUp, Layers } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import type { RegulatoryTokenType, TokenFieldValue } from '@/lib/types/token'
import { cn } from '@/lib/utils'

import { LEIField, TextBlockField, TextField } from '../fields'
import { FieldGrid } from '../section-wrapper'

type AppliedState = 'idle' | 'applied'

interface CommonTarget {
  id: string
  label: string
}

interface RegulatoryCommonFieldsConfig {
  entity: {
    primary: CommonTarget & {
      issuerName: string
      legalEntityIdentifier: string
      alternateIdentifier: string
      tokenName: string
    }
    sustainability: CommonTarget & {
      issuerName: string
      relevantIdentifier: string
      tokenName: string
    }
  }
  legal: {
    targets: (CommonTarget & {
      applicableLaw: string
      competentCourt: string
    })[]
    preferredTargetId: string
  }
  technology: {
    targets: (CommonTarget & {
      consensusMechanism: string
      incentiveMechanisms: string
    })[]
    preferredTargetId: string
  }
}

interface CommonDraft {
  issuerName: string
  legalEntityIdentifier: string
  alternateIdentifier: string
  sustainabilityIdentifier: string
  tokenName: string
  applicableLaw: string
  competentCourt: string
  consensusMechanism: string
  incentiveMechanisms: string
}

const REGULATORY_COMMON_FIELDS = {
  ART: {
    entity: {
      primary: {
        id: 'primary',
        label: 'Parts A & B (Issuer and token)',
        issuerName: 'art.17',
        legalEntityIdentifier: 'art.29',
        alternateIdentifier: 'art.30',
        tokenName: 'art.64',
      },
      sustainability: {
        id: 'sustainability',
        label: 'Part H (Sustainability)',
        issuerName: 'art.213',
        relevantIdentifier: 'art.214',
        tokenName: 'art.215',
      },
    },
    legal: {
      targets: [
        {
          id: 'partC',
          label: 'Part C (Offer/Admission)',
          applicableLaw: 'art.139',
          competentCourt: 'art.140',
        },
        {
          id: 'partD',
          label: 'Part D (Rights)',
          applicableLaw: 'art.178',
          competentCourt: 'art.179',
        },
      ],
      preferredTargetId: 'partD',
    },
    technology: {
      targets: [
        {
          id: 'partE',
          label: 'Part E (Technology)',
          consensusMechanism: 'art.184',
          incentiveMechanisms: 'art.185',
        },
        {
          id: 'partH',
          label: 'Part H (Sustainability)',
          consensusMechanism: 'art.216',
          incentiveMechanisms: 'art.217',
        },
      ],
      preferredTargetId: 'partE',
    },
  },
  EMT: {
    entity: {
      primary: {
        id: 'primary',
        label: 'Parts A & B (Issuer and token)',
        issuerName: 'emt.18',
        legalEntityIdentifier: 'emt.30',
        alternateIdentifier: 'emt.31',
        tokenName: 'emt.64',
      },
      sustainability: {
        id: 'sustainability',
        label: 'Part G (Sustainability)',
        issuerName: 'emt.138',
        relevantIdentifier: 'emt.139',
        tokenName: 'emt.140',
      },
    },
    legal: {
      targets: [
        {
          id: 'partC',
          label: 'Part C (Offer/Admission)',
          applicableLaw: 'emt.99',
          competentCourt: 'emt.100',
        },
        {
          id: 'partD',
          label: 'Part D (Rights)',
          applicableLaw: 'emt.115',
          competentCourt: 'emt.116',
        },
      ],
      preferredTargetId: 'partD',
    },
    technology: {
      targets: [
        {
          id: 'partE',
          label: 'Part E (Technology)',
          consensusMechanism: 'emt.122',
          incentiveMechanisms: 'emt.123',
        },
        {
          id: 'partG',
          label: 'Part G (Sustainability)',
          consensusMechanism: 'emt.141',
          incentiveMechanisms: 'emt.142',
        },
      ],
      preferredTargetId: 'partE',
    },
  },
} satisfies Record<RegulatoryTokenType, RegulatoryCommonFieldsConfig>

function getTextValue(
  values: Record<string, TokenFieldValue>,
  ...fieldIds: string[]
): string {
  for (const fieldId of fieldIds) {
    const value = values[fieldId]
    if (typeof value === 'string' && value.trim()) return value
  }
  return ''
}

function readCommonDraft(
  config: RegulatoryCommonFieldsConfig,
  values: Record<string, TokenFieldValue>
): CommonDraft {
  const preferredLegal =
    config.legal.targets.find(
      (target) => target.id === config.legal.preferredTargetId
    ) ?? config.legal.targets[0]
  const otherLegal = config.legal.targets.filter(
    (target) => target.id !== preferredLegal.id
  )
  const preferredTechnology =
    config.technology.targets.find(
      (target) => target.id === config.technology.preferredTargetId
    ) ?? config.technology.targets[0]
  const otherTechnology = config.technology.targets.filter(
    (target) => target.id !== preferredTechnology.id
  )

  return {
    issuerName: getTextValue(
      values,
      config.entity.primary.issuerName,
      config.entity.sustainability.issuerName
    ),
    legalEntityIdentifier: getTextValue(
      values,
      config.entity.primary.legalEntityIdentifier
    ),
    alternateIdentifier: getTextValue(
      values,
      config.entity.primary.alternateIdentifier
    ),
    sustainabilityIdentifier: getTextValue(
      values,
      config.entity.sustainability.relevantIdentifier
    ),
    tokenName: getTextValue(
      values,
      config.entity.primary.tokenName,
      config.entity.sustainability.tokenName
    ),
    applicableLaw: getTextValue(
      values,
      preferredLegal.applicableLaw,
      ...otherLegal.map((target) => target.applicableLaw)
    ),
    competentCourt: getTextValue(
      values,
      preferredLegal.competentCourt,
      ...otherLegal.map((target) => target.competentCourt)
    ),
    consensusMechanism: getTextValue(
      values,
      preferredTechnology.consensusMechanism,
      ...otherTechnology.map((target) => target.consensusMechanism)
    ),
    incentiveMechanisms: getTextValue(
      values,
      preferredTechnology.incentiveMechanisms,
      ...otherTechnology.map((target) => target.incentiveMechanisms)
    ),
  }
}

function TargetCheckboxes({
  groupId,
  targets,
  selected,
  onChange,
}: {
  groupId: string
  targets: CommonTarget[]
  selected: Set<string>
  onChange: (id: string, checked: boolean) => void
}) {
  return (
    <div className="flex flex-wrap gap-4">
      {targets.map((target) => {
        const fieldId = `regulatory-target-${groupId}-${target.id}`
        return (
          <div key={target.id} className="flex items-center gap-2">
            <Checkbox
              id={fieldId}
              checked={selected.has(target.id)}
              onCheckedChange={(checked) =>
                onChange(target.id, checked === true)
              }
            />
            <Label
              htmlFor={fieldId}
              className="text-body-sm cursor-pointer font-normal"
            >
              {target.label}
            </Label>
          </div>
        )
      })}
    </div>
  )
}

interface RegulatoryCommonFieldsSectionProps {
  tokenType: RegulatoryTokenType
  expandTrigger?: number
}

type CommonTargets = {
  tokenType: RegulatoryTokenType
  entity: Set<string>
  legal: Set<string>
  technology: Set<string>
}

function getDefaultTargets(tokenType: RegulatoryTokenType): CommonTargets {
  const config = REGULATORY_COMMON_FIELDS[tokenType]
  return {
    tokenType,
    entity: new Set([
      config.entity.primary.id,
      config.entity.sustainability.id,
    ]),
    legal: new Set(config.legal.targets.map((target) => target.id)),
    technology: new Set(config.technology.targets.map((target) => target.id)),
  }
}

/**
 * An unapplied edit in the Common Fields form. It is shown only while the
 * draft value it was typed over is unchanged: when the underlying field
 * changes elsewhere (or another draft is loaded), the stored value wins,
 * exactly as before but without syncing state in an effect.
 */
interface CommonEdit {
  value: string
  base: string
}

type CommonEdits = Partial<Record<keyof CommonDraft, CommonEdit>>

export function RegulatoryCommonFieldsSection({
  tokenType,
  expandTrigger,
}: RegulatoryCommonFieldsSectionProps) {
  const { data, updateVariantFields } = useWhitepaper()
  const config = REGULATORY_COMMON_FIELDS[tokenType]
  const syncedDraft = readCommonDraft(config, data.variantFields)
  const draftKey = `${tokenType}|${data.createdAt}`
  const [isExpanded, setIsExpanded] = useState(false)
  const [seenExpandTrigger, setSeenExpandTrigger] = useState(expandTrigger)
  const [edits, setEdits] = useState<CommonEdits>({})
  const [storedTargets, setStoredTargets] = useState(() =>
    getDefaultTargets(tokenType)
  )
  const [entityApplied, setEntityApplied] = useState<AppliedState>('idle')
  const [legalApplied, setLegalApplied] = useState<AppliedState>('idle')
  const [technologyApplied, setTechnologyApplied] =
    useState<AppliedState>('idle')

  // Expand when the parent asks to (e.g. from the table of contents).
  if (expandTrigger !== seenExpandTrigger) {
    setSeenExpandTrigger(expandTrigger)
    if (expandTrigger) setIsExpanded(true)
  }

  const baseOf = (field: keyof CommonDraft) =>
    `${draftKey}|${syncedDraft[field]}`
  const draft = Object.fromEntries(
    (Object.keys(syncedDraft) as (keyof CommonDraft)[]).map((field) => {
      const edit = edits[field]
      return [
        field,
        edit && edit.base === baseOf(field) ? edit.value : syncedDraft[field],
      ]
    })
  ) as unknown as CommonDraft

  const targets =
    storedTargets.tokenType === tokenType
      ? storedTargets
      : getDefaultTargets(tokenType)
  const entityTargets = targets.entity
  const legalTargets = targets.legal
  const technologyTargets = targets.technology
  const setTargetGroup =
    (group: 'entity' | 'legal' | 'technology') => (next: Set<string>) =>
      setStoredTargets({ ...targets, [group]: next })
  const setEntityTargets = setTargetGroup('entity')
  const setLegalTargets = setTargetGroup('legal')
  const setTechnologyTargets = setTargetGroup('technology')

  const handleToggleTarget = (
    selected: Set<string>,
    setter: (next: Set<string>) => void,
    id: string,
    checked: boolean
  ) => {
    const next = new Set(selected)
    if (checked) next.add(id)
    else next.delete(id)
    setter(next)
  }

  const handleDraftChange = (
    field: keyof CommonDraft,
    value: string,
    setApplied: (value: AppliedState) => void
  ) => {
    setEdits((current) => ({
      ...current,
      [field]: { value, base: baseOf(field) },
    }))
    setApplied('idle')
  }

  const markApplied = (setApplied: (value: AppliedState) => void) => {
    setApplied('applied')
    setTimeout(() => setApplied('idle'), 2000)
  }

  const handleApplyEntity = () => {
    const values: Record<string, TokenFieldValue> = {}
    if (entityTargets.has(config.entity.primary.id)) {
      values[config.entity.primary.issuerName] = draft.issuerName
      values[config.entity.primary.legalEntityIdentifier] =
        draft.legalEntityIdentifier
      values[config.entity.primary.alternateIdentifier] =
        draft.alternateIdentifier
      values[config.entity.primary.tokenName] = draft.tokenName
    }
    if (entityTargets.has(config.entity.sustainability.id)) {
      values[config.entity.sustainability.issuerName] = draft.issuerName
      values[config.entity.sustainability.relevantIdentifier] =
        draft.legalEntityIdentifier.trim() ||
        draft.alternateIdentifier.trim() ||
        draft.sustainabilityIdentifier
      values[config.entity.sustainability.tokenName] = draft.tokenName
    }
    updateVariantFields(values)
    markApplied(setEntityApplied)
  }

  const handleApplyLegal = () => {
    const values: Record<string, TokenFieldValue> = {}
    for (const target of config.legal.targets) {
      if (!legalTargets.has(target.id)) continue
      values[target.applicableLaw] = draft.applicableLaw
      values[target.competentCourt] = draft.competentCourt
    }
    updateVariantFields(values)
    markApplied(setLegalApplied)
  }

  const handleApplyTechnology = () => {
    const values: Record<string, TokenFieldValue> = {}
    for (const target of config.technology.targets) {
      if (!technologyTargets.has(target.id)) continue
      values[target.consensusMechanism] = draft.consensusMechanism
      values[target.incentiveMechanisms] = draft.incentiveMechanisms
    }
    updateVariantFields(values)
    markApplied(setTechnologyApplied)
  }

  const hasEntityValues =
    draft.issuerName.trim() !== '' ||
    draft.legalEntityIdentifier.trim() !== '' ||
    draft.alternateIdentifier.trim() !== '' ||
    draft.tokenName.trim() !== ''
  const hasLegalValues =
    draft.applicableLaw.trim() !== '' || draft.competentCourt.trim() !== ''
  const hasTechnologyValues =
    draft.consensusMechanism.trim() !== '' ||
    draft.incentiveMechanisms.trim() !== ''

  return (
    <section
      id="section-commonFields"
      className="border-border bg-card scroll-mt-20 rounded-xl border"
    >
      <div
        className={cn(
          'hover:bg-tint-weak ease-site flex cursor-pointer items-center justify-between gap-4 rounded-t-xl p-4 transition-colors duration-(--site-duration-fast) md:px-6',
          isExpanded ? 'border-border border-b' : 'rounded-b-xl'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="min-w-0 flex-1">
          <h2 className="text-h5 text-card-foreground flex items-center gap-2">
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
          aria-label={
            isExpanded ? 'Collapse Common Fields' : 'Expand Common Fields'
          }
          aria-expanded={isExpanded}
          aria-controls="regulatory-common-fields-content"
        >
          {isExpanded ? (
            <ChevronUp aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </Button>
      </div>

      <div
        id="regulatory-common-fields-content"
        inert={!isExpanded}
        className={`ease-site grid transition-[grid-template-rows] duration-(--site-duration-slow) motion-reduce:transition-none ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="space-y-6 p-4 md:p-6">
            <div className="border-border bg-page space-y-4 rounded-lg border p-4">
              <h3 className="text-body text-foreground font-normal">
                Entity and token information
              </h3>

              <FieldGrid columns={2}>
                <TextField
                  label="Issuer statutory name"
                  fieldId={`${tokenType.toLowerCase()}-common-issuerName`}
                  value={draft.issuerName}
                  onChange={(value) =>
                    handleDraftChange('issuerName', value, setEntityApplied)
                  }
                  placeholder="Legal name of the issuer"
                />
                <TextField
                  label="Token name"
                  fieldId={`${tokenType.toLowerCase()}-common-tokenName`}
                  value={draft.tokenName}
                  onChange={(value) =>
                    handleDraftChange('tokenName', value, setEntityApplied)
                  }
                  placeholder="Name of the crypto-asset"
                />
              </FieldGrid>

              <FieldGrid columns={2}>
                <LEIField
                  label="Legal entity identifier"
                  fieldId={`${tokenType.toLowerCase()}-common-lei`}
                  value={draft.legalEntityIdentifier}
                  onChange={(value) =>
                    handleDraftChange(
                      'legalEntityIdentifier',
                      value,
                      setEntityApplied
                    )
                  }
                  hint="Used as the sustainability identifier when provided"
                />
                <TextField
                  label="National or other identifier"
                  fieldId={`${tokenType.toLowerCase()}-common-alternateIdentifier`}
                  value={draft.alternateIdentifier}
                  onChange={(value) =>
                    handleDraftChange(
                      'alternateIdentifier',
                      value,
                      setEntityApplied
                    )
                  }
                  hint="Used when the issuer has no LEI"
                  placeholder="Applicable national identifier"
                />
              </FieldGrid>

              <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
                <span className="text-body-sm text-muted-foreground">
                  Apply to:
                </span>
                <TargetCheckboxes
                  groupId={`${tokenType}-entity`}
                  targets={[
                    config.entity.primary,
                    config.entity.sustainability,
                  ]}
                  selected={entityTargets}
                  onChange={(id, checked) =>
                    handleToggleTarget(
                      entityTargets,
                      setEntityTargets,
                      id,
                      checked
                    )
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApplyEntity}
                  disabled={
                    !hasEntityValues ||
                    entityTargets.size === 0 ||
                    entityApplied === 'applied'
                  }
                >
                  {entityApplied === 'applied' ? (
                    <>
                      <Check aria-hidden="true" />
                      Applied
                    </>
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>
            </div>

            <div className="border-border bg-page space-y-4 rounded-lg border p-4">
              <h3 className="text-body text-foreground font-normal">Legal</h3>

              <TextBlockField
                label="Applicable law"
                fieldId={`${tokenType.toLowerCase()}-common-applicableLaw`}
                value={draft.applicableLaw}
                onChange={(value) =>
                  handleDraftChange('applicableLaw', value, setLegalApplied)
                }
                placeholder="Applicable law governing the token and offer..."
                rows={3}
              />

              <TextBlockField
                label="Competent court"
                fieldId={`${tokenType.toLowerCase()}-common-competentCourt`}
                value={draft.competentCourt}
                onChange={(value) =>
                  handleDraftChange('competentCourt', value, setLegalApplied)
                }
                placeholder="Competent court or tribunal..."
                rows={3}
              />

              <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
                <span className="text-body-sm text-muted-foreground">
                  Apply to:
                </span>
                <TargetCheckboxes
                  groupId={`${tokenType}-legal`}
                  targets={config.legal.targets}
                  selected={legalTargets}
                  onChange={(id, checked) =>
                    handleToggleTarget(
                      legalTargets,
                      setLegalTargets,
                      id,
                      checked
                    )
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApplyLegal}
                  disabled={
                    !hasLegalValues ||
                    legalTargets.size === 0 ||
                    legalApplied === 'applied'
                  }
                >
                  {legalApplied === 'applied' ? (
                    <>
                      <Check aria-hidden="true" />
                      Applied
                    </>
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>
            </div>

            <div className="border-border bg-page space-y-4 rounded-lg border p-4">
              <h3 className="text-body text-foreground font-normal">
                Technology
              </h3>

              <TextBlockField
                label="Consensus mechanism"
                fieldId={`${tokenType.toLowerCase()}-common-consensusMechanism`}
                value={draft.consensusMechanism}
                onChange={(value) =>
                  handleDraftChange(
                    'consensusMechanism',
                    value,
                    setTechnologyApplied
                  )
                }
                placeholder="e.g., Proof of Stake, Proof of Work"
                rows={3}
              />

              <TextBlockField
                label="Incentive mechanisms and applicable fees"
                fieldId={`${tokenType.toLowerCase()}-common-incentiveMechanisms`}
                value={draft.incentiveMechanisms}
                onChange={(value) =>
                  handleDraftChange(
                    'incentiveMechanisms',
                    value,
                    setTechnologyApplied
                  )
                }
                placeholder="Describe incentive mechanisms and fees"
                rows={3}
              />

              <div className="border-border flex flex-wrap items-center gap-4 border-t pt-4">
                <span className="text-body-sm text-muted-foreground">
                  Apply to:
                </span>
                <TargetCheckboxes
                  groupId={`${tokenType}-technology`}
                  targets={config.technology.targets}
                  selected={technologyTargets}
                  onChange={(id, checked) =>
                    handleToggleTarget(
                      technologyTargets,
                      setTechnologyTargets,
                      id,
                      checked
                    )
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApplyTechnology}
                  disabled={
                    !hasTechnologyValues ||
                    technologyTargets.size === 0 ||
                    technologyApplied === 'applied'
                  }
                >
                  {technologyApplied === 'applied' ? (
                    <>
                      <Check aria-hidden="true" />
                      Applied
                    </>
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
