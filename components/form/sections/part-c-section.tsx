'use client'

import { Plus, Trash2 } from 'lucide-react'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { EU_COUNTRIES } from '@/lib/types/whitepaper'
import { SectionWrapper, Subsection, FieldGrid } from '../section-wrapper'
import {
  BooleanField,
  TextField,
  MarkdownField,
  DateField,
  SelectField,
  LEIField,
} from '../fields'
import { Button } from '@/components/ui/button'

export function PartCSection() {
  const {
    data,
    updateSection,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partC } = data

  const handleUpdate = (field: keyof typeof partC, value: unknown) => {
    updateSection('partC', { [field]: value })
  }

  const handleAddressUpdate = (
    addressType: 'registeredAddress' | 'headOffice',
    field: string,
    value: string
  ) => {
    updateSection('partC', {
      [addressType]: {
        ...partC[addressType],
        [field]: value,
      },
    })
  }

  return (
    <SectionWrapper sectionId="partC">
      <div className="space-y-8">
        <BooleanField
          label="Is the white paper drawn up by the operator of a trading platform or other persons pursuant to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114?"
          fieldId="partC-isApplicable"
          value={partC.isApplicable}
          onChange={(value) => handleUpdate('isApplicable', value)}
          required
          hint="Yes = Part C applicable; No = Part C not applicable"
        />

        {partC.isApplicable === false && (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/30 p-6 text-center">
            <p className="text-zinc-400">
              Part C is not applicable because the white paper is not drawn up by
              a trading platform operator or other persons pursuant to Article 6(1).
            </p>
          </div>
        )}

        {partC.isApplicable !== false && (
          <>
        {/* Basic information */}
        <FieldGrid columns={2}>
          <TextField
            label="C.1 Name"
            fieldId="partC-name"
            value={partC.name}
            onChange={(value) => handleUpdate('name', value)}
            placeholder="Legal name of the operator"
          />
          <TextField
            label="C.2 Legal form"
            fieldId="partC-legalForm"
            value={partC.legalForm}
            onChange={(value) => handleUpdate('legalForm', value)}
            placeholder="e.g., GmbH, Ltd, S.A."
          />
        </FieldGrid>

        {/* Registered address */}
        <Subsection title="C.3 Registered address">
          <TextField
            label="Address"
            fieldId="partC-regAddress"
            value={partC.registeredAddress.address}
            onChange={(value) => handleAddressUpdate('registeredAddress', 'address', value)}
            placeholder="Street address"
          />
          <FieldGrid columns={2}>
            <SelectField
              label="Country"
              fieldId="partC-regCountry"
              value={partC.registeredAddress.country}
              onChange={(value) => handleAddressUpdate('registeredAddress', 'country', value)}
              options={EU_COUNTRIES}
              placeholder="Select country"
            />
            <TextField
              label="Sub-division"
              fieldId="partC-regSubdivision"
              value={partC.registeredAddress.subdivision}
              onChange={(value) =>
                handleAddressUpdate('registeredAddress', 'subdivision', value)
              }
              placeholder="City, region, or state"
            />
          </FieldGrid>
        </Subsection>

        {/* Head office */}
        <Subsection title="C.4 Head office">
          <TextField
            label="Address"
            fieldId="partC-headAddress"
            value={partC.headOffice.address}
            onChange={(value) => handleAddressUpdate('headOffice', 'address', value)}
            placeholder="Street address (if different from registered)"
          />
          <FieldGrid columns={2}>
            <SelectField
              label="Country"
              fieldId="partC-headCountry"
              value={partC.headOffice.country}
              onChange={(value) => handleAddressUpdate('headOffice', 'country', value)}
              options={EU_COUNTRIES}
              placeholder="Select country"
            />
            <TextField
              label="Sub-division"
              fieldId="partC-headSubdivision"
              value={partC.headOffice.subdivision}
              onChange={(value) => handleAddressUpdate('headOffice', 'subdivision', value)}
              placeholder="City, region, or state"
            />
          </FieldGrid>
        </Subsection>

        {/* Registration and identifiers */}
        <FieldGrid columns={2}>
          <DateField
            label="C.5 Registration date"
            fieldId="partC-registrationDate"
            value={partC.registrationDate}
            onChange={(value) => handleUpdate('registrationDate', value)}
          />
          <LEIField
            label="C.6 Legal entity identifier"
            fieldId="partC-lei"
            value={partC.legalEntityIdentifier}
            onChange={(value) => handleUpdate('legalEntityIdentifier', value)}
          />
        </FieldGrid>

        <FieldGrid columns={2}>
          <TextField
            label="C.7 Another identifier required pursuant to applicable national law"
            fieldId="partC-nationalId"
            value={partC.nationalIdentifier}
            onChange={(value) => handleUpdate('nationalIdentifier', value)}
            placeholder="e.g., company registration number"
          />
          <TextField
            label="C.8 Parent company"
            fieldId="partC-parentCompany"
            value={partC.parentCompany}
            onChange={(value) => handleUpdate('parentCompany', value)}
            placeholder="Name of parent company (if applicable)"
          />
        </FieldGrid>

        <MarkdownField
          label="C.9 Reason for crypto-asset white paper preparation"
          fieldId="partC-reason"
          value={partC.reasonForPreparation}
          onChange={(value) => handleUpdate('reasonForPreparation', value)}
          placeholder="Explain why the trading platform operator is preparing the white paper..."
          rows={4}
        />

        {/* Management body members */}
        <Subsection title="C.10 Members of the management body">
          <div className="space-y-4">
            {partC.managementBodyMembers.map((member, index) => (
              <div
                key={member.id}
                className="border-border bg-background rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-foreground text-sm font-medium">
                    Member #{index + 1}
                  </span>
                  {partC.managementBodyMembers.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeManagementMember('partC', index)}
                      className="text-destructive hover:bg-destructive/10 h-8"
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
                <FieldGrid columns={1}>
                  <TextField
                    label="Identity"
                    fieldId={`partC-member-${member.id}-identity`}
                    value={member.identity}
                    onChange={(value) =>
                      updateManagementMember('partC', index, { identity: value })
                    }
                    placeholder="Full name of member"
                  />
                  <TextField
                    label="Business address"
                    fieldId={`partC-member-${member.id}-address`}
                    value={member.businessAddress}
                    onChange={(value) =>
                      updateManagementMember('partC', index, { businessAddress: value })
                    }
                    placeholder="Business address"
                  />
                  <TextField
                    label="Function"
                    fieldId={`partC-member-${member.id}-function`}
                    value={member.function}
                    onChange={(value) =>
                      updateManagementMember('partC', index, { function: value })
                    }
                    placeholder="e.g., CEO, CFO, Legal Director"
                  />
                </FieldGrid>
              </div>
            ))}
            <Button
              variant="outline"
              onClick={() => addManagementMember('partC')}
              className="text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary w-full border-dashed"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add management body member
            </Button>
          </div>
        </Subsection>

        {/* Business activity */}
        <MarkdownField
          label="C.11 Operator business activity"
          fieldId="partC-operatorActivity"
          value={partC.operatorBusinessActivity}
          onChange={(value) => handleUpdate('operatorBusinessActivity', value)}
          placeholder="Describe the operator's main business activities..."
          rows={4}
        />

        <MarkdownField
          label="C.12 Parent company business activity"
          fieldId="partC-parentActivity"
          value={partC.parentCompanyBusinessActivity}
          onChange={(value) => handleUpdate('parentCompanyBusinessActivity', value)}
          placeholder="If applicable, describe the parent company's business activities..."
          rows={3}
        />

        <MarkdownField
          label="C.13 Other persons drawing up the crypto-asset white paper according to Article 6(1)"
          fieldId="partC-otherPersons"
          value={partC.otherPersonsDrawingWhitepaper}
          onChange={(value) => handleUpdate('otherPersonsDrawingWhitepaper', value)}
          placeholder="Identify other persons drawing up the white paper..."
          rows={3}
        />

        <MarkdownField
          label="C.14 Reason for drawing the white paper by persons referred to in Article 6(1)"
          fieldId="partC-otherPersonsReason"
          value={partC.reasonForOtherPersonsDrawing}
          onChange={(value) => handleUpdate('reasonForOtherPersonsDrawing', value)}
          placeholder="Explain the reason..."
          rows={3}
        />
          </>
        )}
      </div>
    </SectionWrapper>
  )
}

