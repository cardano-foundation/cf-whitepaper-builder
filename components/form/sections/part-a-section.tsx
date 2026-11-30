'use client'

import type { ReactNode } from 'react'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { ISO_COUNTRIES } from '@/lib/iso-countries'
import {
  type FieldStateReader,
  appliesField,
  bindField,
  bindRowField,
  withRecommendation,
} from '@/lib/othr/form-binding'
import type { RowList } from '@/lib/othr/mapping'
import type { Address, ManagementBodyMember } from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  EmailField,
  LEIField,
  MarkdownField,
  NumberField,
  PhoneField,
  SelectField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'
import {
  ROW_HEADING_ATTRIBUTE,
  ROW_HEADING_CLASS,
  useRowRemovalFocus,
} from './use-row-removal-focus'

type EntityPart = 'partA' | 'partB' | 'partC'

/** Registered address or head office of an entity (A.3/A.4, B.4/B.5, C.3/C.4). */
export function EntityAddressFields({
  part,
  kind,
  title,
  address,
  onChange,
  getFieldState,
  noLeiHint,
}: {
  part: EntityPart
  kind: 'registeredAddress' | 'headOffice'
  title: string
  address: Address
  onChange: (address: Address) => void
  getFieldState: FieldStateReader
  noLeiHint: string
}) {
  const key = `${part}.${kind}`
  return (
    <Subsection title={title}>
      <p className="text-muted-foreground text-sm">{noLeiHint}</p>
      <TextField
        {...bindField(getFieldState, `${key}.address`, 'Address')}
        value={address.address}
        onChange={(value) => onChange({ ...address, address: value })}
        placeholder="Street, number, postal code and city"
      />
      <FieldGrid columns={2}>
        <SelectField
          {...bindField(getFieldState, `${key}.country`, 'Country')}
          value={address.country}
          onChange={(value) => onChange({ ...address, country: value })}
          options={ISO_COUNTRIES}
          placeholder="Select country"
          clearable
        />
        <TextField
          {...bindField(getFieldState, `${key}.subdivision`, 'Sub-division')}
          value={address.subdivision}
          onChange={(value) => onChange({ ...address, subdivision: value })}
          placeholder="e.g. DE-BE or the region name"
          hint="ISO 3166-2 sub-division code where possible, e.g. DE-BE for Berlin."
        />
      </FieldGrid>
    </Subsection>
  )
}

/** Members of the management body (A.12, B.10, C.10). */
export function ManagementBodyFields({
  part,
  code,
  members,
  getFieldState,
  onAdd,
  onRemove,
  onUpdate,
}: {
  part: EntityPart
  code: string
  members: readonly ManagementBodyMember[]
  getFieldState: FieldStateReader
  onAdd: () => void
  onRemove: (index: number) => void
  onUpdate: (index: number, payload: Partial<ManagementBodyMember>) => void
}) {
  const list = `${part}.managementBodyMembers` as RowList
  const { listRef, addRef, focusAfterRemoval } = useRowRemovalFocus()
  return (
    <Subsection title={`${code} Members of the management body`}>
      <p className="text-muted-foreground text-sm">
        Identity, business address and function of each member of the management
        body (Article 3(1), point (27), of Regulation (EU) 2023/1114).
      </p>
      <div ref={listRef} className="space-y-4">
        {members.map((member, index) => (
          <fieldset
            key={member.id}
            className="border-border bg-background rounded-lg border p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <legend
                {...{ [ROW_HEADING_ATTRIBUTE]: '' }}
                tabIndex={-1}
                className={`text-foreground text-sm font-medium ${ROW_HEADING_CLASS}`}
              >
                Member #{index + 1}
              </legend>
              {members.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onRemove(index)
                    focusAfterRemoval(index)
                  }}
                  className="text-destructive hover:bg-destructive/10 h-8"
                  aria-label={`Remove member #${index + 1}`}
                >
                  <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
            <FieldGrid columns={1}>
              <TextField
                {...bindRowField(
                  getFieldState,
                  list,
                  index,
                  member.id,
                  'identity',
                  'Identity'
                )}
                value={member.identity}
                onChange={(value) => onUpdate(index, { identity: value })}
                placeholder="Full name of the member"
              />
              <TextField
                {...bindRowField(
                  getFieldState,
                  list,
                  index,
                  member.id,
                  'businessAddress',
                  'Business address'
                )}
                value={member.businessAddress}
                onChange={(value) =>
                  onUpdate(index, { businessAddress: value })
                }
                placeholder="Business address"
              />
              <TextField
                {...bindRowField(
                  getFieldState,
                  list,
                  index,
                  member.id,
                  'function',
                  'Function'
                )}
                value={member.function}
                onChange={(value) => onUpdate(index, { function: value })}
                placeholder="e.g. Managing director, CFO"
              />
            </FieldGrid>
          </fieldset>
        ))}
        <Button
          ref={addRef}
          type="button"
          variant="outline"
          onClick={onAdd}
          className="text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary w-full border-dashed"
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          Add management body member
        </Button>
      </div>
    </Subsection>
  )
}

/** Notice shown instead of a part that the filing role excludes. */
export function PartNotUsedNotice({ children }: { children: ReactNode }) {
  return (
    <div
      className="border-border bg-muted/5 dark:bg-muted/20 text-muted-foreground rounded-lg border border-dashed p-4 text-sm"
      role="note"
    >
      {children}
    </div>
  )
}

export function PartASection() {
  const {
    data,
    updateSection,
    getFieldState,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partA } = data
  const role = data.generalInfo.responsiblePersonRole
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)

  if (!appliesField(getFieldState, 'partA.name')) {
    return (
      <SectionWrapper sectionId="partA">
        <PartNotUsedNotice>
          Part A is not used because the operator of a trading platform draws up
          this white paper (General information, 02). Fill in Part C instead.
          Data entered here earlier is kept in the draft but not exported.
        </PartNotUsedNotice>
      </SectionWrapper>
    )
  }

  const noLeiHint =
    'Required only when no LEI is given in A.6 (ESMA validation rule).'

  return (
    <SectionWrapper sectionId="partA">
      <div className="space-y-8">
        {role === '' && (
          <PartNotUsedNotice>
            Choose who draws up the white paper in General information (02).
            Part A is for the offeror or the person seeking admission to
            trading; an operator of a trading platform uses Part C instead.
          </PartNotUsedNotice>
        )}

        <FieldGrid columns={2}>
          <TextField
            {...field('partA.name')}
            value={partA.name}
            onChange={(value) => updateSection('partA', { name: value })}
            placeholder="Legal name of the offeror"
          />
          <TextField
            {...field('partA.legalForm')}
            value={partA.legalForm}
            onChange={(value) => updateSection('partA', { legalForm: value })}
            placeholder="e.g. GmbH, Ltd, S.A."
            hint={`ISO 20275 entity legal form. ${noLeiHint}`}
          />
        </FieldGrid>

        <EntityAddressFields
          part="partA"
          kind="registeredAddress"
          title="A.3 Registered address"
          address={partA.registeredAddress}
          onChange={(value) =>
            updateSection('partA', { registeredAddress: value })
          }
          getFieldState={getFieldState}
          noLeiHint={noLeiHint}
        />

        <EntityAddressFields
          part="partA"
          kind="headOffice"
          title="A.4 Head office"
          address={partA.headOffice}
          onChange={(value) => updateSection('partA', { headOffice: value })}
          getFieldState={getFieldState}
          noLeiHint={`Where different from the registered address. ${noLeiHint}`}
        />

        <FieldGrid columns={2}>
          <DateField
            {...field('partA.registrationDate')}
            value={partA.registrationDate}
            onChange={(value) =>
              updateSection('partA', { registrationDate: value })
            }
          />
          <LEIField
            {...field('partA.legalEntityIdentifier')}
            value={partA.legalEntityIdentifier}
            onChange={(value) =>
              updateSection('partA', { legalEntityIdentifier: value })
            }
            hint="ISO 17442 LEI, when available. Provide the LEI or the national identifier (A.7)."
          />
        </FieldGrid>

        <TextField
          {...field('partA.nationalIdentifier')}
          value={partA.nationalIdentifier}
          onChange={(value) =>
            updateSection('partA', { nationalIdentifier: value })
          }
          placeholder="e.g. company registration number"
          hint="Only when no LEI is given in A.6: the identifier required by the applicable national law."
        />

        <FieldGrid columns={2}>
          <PhoneField
            {...field('partA.contactPhone')}
            value={partA.contactPhone}
            onChange={(value) =>
              updateSection('partA', { contactPhone: value })
            }
            hint={withRecommendation(getFieldState, 'partA.contactPhone')}
          />
          <EmailField
            {...field('partA.emailAddress')}
            value={partA.emailAddress}
            onChange={(value) =>
              updateSection('partA', { emailAddress: value })
            }
            hint={withRecommendation(getFieldState, 'partA.emailAddress')}
          />
        </FieldGrid>

        <FieldGrid columns={2}>
          <NumberField
            {...field('partA.responseTimeDays')}
            value={partA.responseTimeDays}
            onChange={(value) =>
              updateSection('partA', { responseTimeDays: value })
            }
            integer
            min={0}
            max={999}
            placeholder="e.g. 14"
            unit="days"
            hint="Days within which an investor receives an answer by telephone or e-mail (0 to 999)."
          />
          <TextField
            {...field('partA.parentCompany')}
            value={partA.parentCompany}
            onChange={(value) =>
              updateSection('partA', { parentCompany: value })
            }
            placeholder="Name of the parent company"
            hint={`Where applicable. ${noLeiHint}`}
          />
        </FieldGrid>

        <ManagementBodyFields
          part="partA"
          code="A.12"
          members={partA.managementBodyMembers}
          getFieldState={getFieldState}
          onAdd={() => addManagementMember('partA')}
          onRemove={(index) => removeManagementMember('partA', index)}
          onUpdate={(index, payload) =>
            updateManagementMember('partA', index, payload)
          }
        />

        <MarkdownField
          {...field('partA.businessActivity')}
          value={partA.businessActivity}
          onChange={(value) =>
            updateSection('partA', { businessActivity: value })
          }
          placeholder="Describe the business or professional activity of the offeror..."
          rows={4}
        />

        <MarkdownField
          {...field('partA.parentCompanyBusinessActivity')}
          value={partA.parentCompanyBusinessActivity}
          onChange={(value) =>
            updateSection('partA', { parentCompanyBusinessActivity: value })
          }
          hint={withRecommendation(
            getFieldState,
            'partA.parentCompanyBusinessActivity',
            'Where applicable, including principal activities and principal markets.'
          )}
          placeholder="Business activity of the parent company..."
          rows={3}
        />

        <BooleanField
          {...field(
            'partA.establishedPastThreeYears',
            'A.15 Has the offeror been established for the past three years?'
          )}
          value={partA.establishedPastThreeYears}
          onChange={(value) =>
            updateSection('partA', { establishedPastThreeYears: value })
          }
          yesLabel="Yes, for three years or more"
          noLabel="No, for less than three years"
          hint="ITS field 'Newly established': Yes means the offeror or person seeking admission to trading has been established for the past three years (then describe A.16); No means it has not (then describe A.17)."
        />

        {appliesField(getFieldState, 'partA.financialConditionThreeYears') && (
          <MarkdownField
            {...field('partA.financialConditionThreeYears')}
            value={partA.financialConditionThreeYears}
            onChange={(value) =>
              updateSection('partA', { financialConditionThreeYears: value })
            }
            hint="A fair, balanced and comprehensive review of the development, performance and position of the business over the past three years, including the causes of material changes."
            placeholder="Describe the financial condition for the past three years..."
            rows={4}
          />
        )}

        {appliesField(
          getFieldState,
          'partA.financialConditionSinceRegistration'
        ) && (
          <MarkdownField
            {...field('partA.financialConditionSinceRegistration')}
            value={partA.financialConditionSinceRegistration}
            onChange={(value) =>
              updateSection('partA', {
                financialConditionSinceRegistration: value,
              })
            }
            hint="The financial condition since the date of registration, based on a fair review of the development, performance and position of the business."
            placeholder="Describe the financial condition since registration..."
            rows={4}
          />
        )}
      </div>
    </SectionWrapper>
  )
}
