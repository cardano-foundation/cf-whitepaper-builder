'use client'

import { useEffect, useState } from 'react'

import { Check, ChevronDown, ChevronUp, Layers } from 'lucide-react'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import type { Address, CountryCode } from '@/lib/types/whitepaper'
import { EU_COUNTRIES } from '@/lib/types/whitepaper'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

import {
  BooleanField,
  DateField,
  LEIField,
  MarkdownField,
  SelectField,
  TextBlockField,
  TextField,
} from '../fields'
import { FieldGrid, Subsection } from '../section-wrapper'

type AppliedState = 'idle' | 'applied'

function TargetCheckboxes({
  targets,
  selected,
  onChange,
}: {
  targets: { id: string; label: string }[]
  selected: Set<string>
  onChange: (id: string, checked: boolean) => void
}) {
  return (
    <div className="flex flex-wrap gap-4">
      {targets.map((t) => (
        <div key={t.id} className="flex items-center gap-2">
          <Checkbox
            id={`target-${t.id}`}
            checked={selected.has(t.id)}
            onCheckedChange={(checked) => onChange(t.id, checked === true)}
          />
          <Label
            htmlFor={`target-${t.id}`}
            className="cursor-pointer text-sm font-normal"
          >
            {t.label}
          </Label>
        </div>
      ))}
    </div>
  )
}

const EMPTY_ADDRESS: Address = { address: '', country: '' as CountryCode | '', subdivision: '' }

interface CommonFieldsSectionProps {
  expandTrigger?: number
}

export function CommonFieldsSection({ expandTrigger }: CommonFieldsSectionProps) {
  const { data, updateSection } = useWhitepaper()

  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    if (expandTrigger) setIsExpanded(true)
  }, [expandTrigger])

  // --- Entity fields ---
  const [name, setName] = useState('')
  const [legalForm, setLegalForm] = useState('')
  const [registeredAddress, setRegisteredAddress] =
    useState<Address>(EMPTY_ADDRESS)
  const [headOffice, setHeadOffice] = useState<Address>(EMPTY_ADDRESS)
  const [registrationDate, setRegistrationDate] = useState('')
  const [legalEntityIdentifier, setLegalEntityIdentifier] = useState('')
  const [nationalIdentifier, setNationalIdentifier] = useState('')
  const [parentCompany, setParentCompany] = useState('')
  const [businessActivity, setBusinessActivity] = useState('')
  const [parentCompanyBusinessActivity, setParentCompanyBusinessActivity] =
    useState('')
  const [entityTargets, setEntityTargets] = useState(
    new Set(['partA', 'partB', 'partC'])
  )
  const [entityApplied, setEntityApplied] = useState<AppliedState>('idle')

  // --- Legal fields ---
  const [applicableLaw, setApplicableLaw] = useState('')
  const [competentCourt, setCompetentCourt] = useState('')
  const [legalTargets, setLegalTargets] = useState(
    new Set(['partE', 'partG'])
  )
  const [legalApplied, setLegalApplied] = useState<AppliedState>('idle')

  // --- Technology fields ---
  const [consensusMechanism, setConsensusMechanism] = useState('')
  const [incentiveMechanisms, setIncentiveMechanisms] = useState('')
  const [techTargets, setTechTargets] = useState(
    new Set(['partH', 'partJ'])
  )
  const [techApplied, setTechApplied] = useState<AppliedState>('idle')

  // Initialize from existing data on mount
  useEffect(() => {
    // Entity — read from Part A
    setName(data.partA.name || '')
    setLegalForm(data.partA.legalForm || '')
    setRegisteredAddress(data.partA.registeredAddress)
    setHeadOffice(data.partA.headOffice)
    setRegistrationDate(data.partA.registrationDate || '')
    setLegalEntityIdentifier(data.partA.legalEntityIdentifier || '')
    setNationalIdentifier(data.partA.nationalIdentifier || '')
    setParentCompany(data.partA.parentCompany || '')
    setBusinessActivity(data.partA.businessActivity || '')
    setParentCompanyBusinessActivity(
      data.partA.parentCompanyBusinessActivity || ''
    )
    // Legal — read from Part E
    setApplicableLaw(data.partE.applicableLaw || '')
    setCompetentCourt(data.partE.competentCourt || '')
    // Technology — read from Part H
    setConsensusMechanism(data.partH.consensusMechanism || '')
    setIncentiveMechanisms(data.partH.incentiveMechanisms || '')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // --- Handlers ---

  const handleToggleTarget = (
    set: Set<string>,
    setter: (s: Set<string>) => void,
    id: string,
    checked: boolean
  ) => {
    const next = new Set(set)
    if (checked) next.add(id)
    else next.delete(id)
    setter(next)
  }

  const handleApplyEntity = () => {
    const fields = {
      name,
      legalForm,
      registeredAddress,
      headOffice,
      registrationDate,
      legalEntityIdentifier,
      nationalIdentifier,
      parentCompany,
      parentCompanyBusinessActivity,
    }
    if (entityTargets.has('partA')) {
      updateSection('partA', { ...fields, businessActivity })
    }
    if (entityTargets.has('partB')) {
      updateSection('partB', { ...fields, businessActivity })
    }
    if (entityTargets.has('partC')) {
      updateSection('partC', {
        ...fields,
        operatorBusinessActivity: businessActivity,
      })
    }
    setEntityApplied('applied')
    setTimeout(() => setEntityApplied('idle'), 2000)
  }

  const handleApplyLegal = () => {
    const fields = { applicableLaw, competentCourt }
    if (legalTargets.has('partE')) updateSection('partE', fields)
    if (legalTargets.has('partG')) updateSection('partG', fields)
    setLegalApplied('applied')
    setTimeout(() => setLegalApplied('idle'), 2000)
  }

  const handleApplyTech = () => {
    const fields = { consensusMechanism, incentiveMechanisms }
    if (techTargets.has('partH')) updateSection('partH', fields)
    if (techTargets.has('partJ')) updateSection('partJ', fields)
    setTechApplied('applied')
    setTimeout(() => setTechApplied('idle'), 2000)
  }

  const hasEntityValues =
    name.trim() !== '' || legalForm.trim() !== '' || legalEntityIdentifier.trim() !== ''
  const hasLegalValues =
    applicableLaw.trim() !== '' || competentCourt.trim() !== ''
  const hasTechValues =
    consensusMechanism.trim() !== '' || incentiveMechanisms.trim() !== ''

  return (
    <section id="section-commonFields" className="scroll-mt-20 rounded-xl border border-primary/20 bg-card shadow-sm">
      {/* Header */}
      <div
        className={`flex cursor-pointer items-center justify-between p-4 hover:bg-muted/50${isExpanded ? ' border-b border-primary/20' : ''}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-card-foreground">
            <Layers className="mr-2 inline-block h-4 w-4 text-primary" />
            Common Fields
          </h2>
          <p className="text-sm text-muted-foreground">
            Optional — fill repeating fields once and apply them to selected sections
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground"
        >
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Content */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
        <div className="space-y-6 p-4 md:p-6">
          {/* Entity information group */}
          <div className="space-y-4 rounded-lg border border-border bg-muted/5 p-4 dark:bg-muted/20">
            <h3 className="text-sm font-medium text-foreground">
              Entity information
            </h3>

            <FieldGrid columns={2}>
              <TextField
                label="Name"
                fieldId="common-name"
                value={name}
                onChange={setName}
                required
                placeholder="Legal name of the entity"
              />
              <TextField
                label="Legal form"
                fieldId="common-legalForm"
                value={legalForm}
                onChange={setLegalForm}
                required
                placeholder="e.g., GmbH, Ltd, S.A."
              />
            </FieldGrid>

            <Subsection title="Registered address">
              <TextField
                label="Address"
                fieldId="common-regAddress"
                value={registeredAddress.address}
                onChange={(v) =>
                  setRegisteredAddress((a) => ({ ...a, address: v }))
                }
                required
                placeholder="Street address"
              />
              <FieldGrid columns={2}>
                <SelectField
                  label="Country"
                  fieldId="common-regCountry"
                  value={registeredAddress.country}
                  onChange={(v) =>
                    setRegisteredAddress((a) => ({ ...a, country: v as CountryCode }))
                  }
                  options={EU_COUNTRIES}
                  required
                  placeholder="Select country"
                />
                <TextField
                  label="Sub-division"
                  fieldId="common-regSubdivision"
                  value={registeredAddress.subdivision}
                  onChange={(v) =>
                    setRegisteredAddress((a) => ({ ...a, subdivision: v }))
                  }
                  placeholder="City, region, or state"
                />
              </FieldGrid>
            </Subsection>

            <Subsection title="Head office">
              <TextField
                label="Address"
                fieldId="common-headAddress"
                value={headOffice.address}
                onChange={(v) =>
                  setHeadOffice((a) => ({ ...a, address: v }))
                }
                placeholder="Street address (if different from registered)"
              />
              <FieldGrid columns={2}>
                <SelectField
                  label="Country"
                  fieldId="common-headCountry"
                  value={headOffice.country}
                  onChange={(v) =>
                    setHeadOffice((a) => ({ ...a, country: v as CountryCode }))
                  }
                  options={EU_COUNTRIES}
                  placeholder="Select country"
                />
                <TextField
                  label="Sub-division"
                  fieldId="common-headSubdivision"
                  value={headOffice.subdivision}
                  onChange={(v) =>
                    setHeadOffice((a) => ({ ...a, subdivision: v }))
                  }
                  placeholder="City, region, or state"
                />
              </FieldGrid>
            </Subsection>

            <FieldGrid columns={2}>
              <DateField
                label="Registration date"
                fieldId="common-registrationDate"
                value={registrationDate}
                onChange={setRegistrationDate}
                required
              />
              <LEIField
                label="Legal entity identifier"
                fieldId="common-lei"
                value={legalEntityIdentifier}
                onChange={setLegalEntityIdentifier}
                required
              />
            </FieldGrid>

            <FieldGrid columns={2}>
              <TextField
                label="National identifier"
                fieldId="common-nationalId"
                value={nationalIdentifier}
                onChange={setNationalIdentifier}
                placeholder="e.g., company registration number"
              />
              <TextField
                label="Parent company"
                fieldId="common-parentCompany"
                value={parentCompany}
                onChange={setParentCompany}
                placeholder="Name of parent company (if applicable)"
              />
            </FieldGrid>

            <MarkdownField
              label="Business activity"
              fieldId="common-businessActivity"
              value={businessActivity}
              onChange={setBusinessActivity}
              required
              placeholder="Describe the entity's main business activities..."
              rows={3}
            />

            <MarkdownField
              label="Parent company business activity"
              fieldId="common-parentBusinessActivity"
              value={parentCompanyBusinessActivity}
              onChange={setParentCompanyBusinessActivity}
              placeholder="If applicable, describe the parent company's business activities..."
              rows={3}
            />

            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Apply to:</span>
              <TargetCheckboxes
                targets={[
                  { id: 'partA', label: 'Part A (Offeror)' },
                  { id: 'partB', label: 'Part B (Issuer)' },
                  { id: 'partC', label: 'Part C (Operator)' },
                ]}
                selected={entityTargets}
                onChange={(id, checked) =>
                  handleToggleTarget(entityTargets, setEntityTargets, id, checked)
                }
              />
              <Button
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
                    <Check className="mr-2 h-4 w-4" />
                    Applied
                  </>
                ) : (
                  'Apply'
                )}
              </Button>
            </div>
          </div>

          {/* Legal fields group */}
          <div className="space-y-4 rounded-lg border border-border bg-muted/5 p-4 dark:bg-muted/20">
            <h3 className="text-sm font-medium text-foreground">Legal</h3>

            <TextBlockField
              label="Applicable law"
              fieldId="common-applicableLaw"
              value={applicableLaw}
              onChange={setApplicableLaw}
              required
              placeholder="Applicable law governing the offer..."
              rows={3}
            />

            <TextBlockField
              label="Competent court"
              fieldId="common-competentCourt"
              value={competentCourt}
              onChange={setCompetentCourt}
              required
              placeholder="Competent court or tribunal..."
              rows={3}
            />

            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Apply to:</span>
              <TargetCheckboxes
                targets={[
                  { id: 'partE', label: 'Part E (Offer/Admission)' },
                  { id: 'partG', label: 'Part G (Rights)' },
                ]}
                selected={legalTargets}
                onChange={(id, checked) =>
                  handleToggleTarget(legalTargets, setLegalTargets, id, checked)
                }
              />
              <Button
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
                    <Check className="mr-2 h-4 w-4" />
                    Applied
                  </>
                ) : (
                  'Apply'
                )}
              </Button>
            </div>
          </div>

          {/* Technology fields group */}
          <div className="space-y-4 rounded-lg border border-border bg-muted/5 p-4 dark:bg-muted/20">
            <h3 className="text-sm font-medium text-foreground">Technology</h3>

            <TextField
              label="Consensus mechanism"
              fieldId="common-consensusMechanism"
              value={consensusMechanism}
              onChange={setConsensusMechanism}
              required
              placeholder="e.g., Proof of Stake, Proof of Work"
            />

            <TextField
              label="Incentive mechanisms and applicable fees"
              fieldId="common-incentiveMechanisms"
              value={incentiveMechanisms}
              onChange={setIncentiveMechanisms}
              required
              placeholder="Describe incentive mechanisms and fees"
            />

            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Apply to:</span>
              <TargetCheckboxes
                targets={[
                  { id: 'partH', label: 'Part H (Technology)' },
                  { id: 'partJ', label: 'Part J (Sustainability)' },
                ]}
                selected={techTargets}
                onChange={(id, checked) =>
                  handleToggleTarget(techTargets, setTechTargets, id, checked)
                }
              />
              <Button
                size="sm"
                onClick={handleApplyTech}
                disabled={
                  !hasTechValues ||
                  techTargets.size === 0 ||
                  techApplied === 'applied'
                }
              >
                {techApplied === 'applied' ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Applied
                  </>
                ) : (
                  'Apply'
                )}
              </Button>
            </div>
          </div>

          {/* Part C applicability */}
          <div className="space-y-4 rounded-lg border border-border bg-muted/5 p-4 dark:bg-muted/20">
            <h3 className="text-sm font-medium text-foreground">Part C applicability</h3>

            <BooleanField
              label="Is the white paper drawn up by the operator of a trading platform or other persons pursuant to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114?"
              fieldId="common-partC-isApplicable"
              value={data.partC.isApplicable}
              onChange={(value) => updateSection('partC', { isApplicable: value })}
              required
              hint="Yes = Part C applicable; No = Part C not applicable"
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}
