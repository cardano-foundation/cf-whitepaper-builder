'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { EU_COUNTRIES } from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  LEIField,
  NumberField,
  SelectField,
  TextBlockField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartASection() {
  const {
    data,
    updateSection,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partA } = data

  const handleUpdate = (field: keyof typeof partA, value: unknown) => {
    updateSection('partA', { [field]: value })
  }

  const handleAddressUpdate = (
    addressType: 'registeredAddress' | 'headOffice',
    field: string,
    value: string
  ) => {
    updateSection('partA', {
      [addressType]: {
        ...partA[addressType],
        [field]: value,
      },
    })
  }

  return (
    <SectionWrapper sectionId="partA">
      <div className="space-y-8">
        {/* Basic information */}
        <FieldGrid columns={2}>
          <TextField
            label="A.1 Name"
            fieldId="partA-name"
            value={partA.name}
            onChange={(value) => handleUpdate('name', value)}
            required
            placeholder="Legal name of the offeror"
          />
          <TextField
            label="A.2 Legal form"
            fieldId="partA-legalForm"
            value={partA.legalForm}
            onChange={(value) => handleUpdate('legalForm', value)}
            required
            placeholder="e.g., GmbH, Ltd, S.A."
          />
        </FieldGrid>

        {/* Registered address */}
        <Subsection title="A.3 Registered address">
          <TextField
            label="Address"
            fieldId="partA-regAddress"
            value={partA.registeredAddress.address}
            onChange={(value) =>
              handleAddressUpdate('registeredAddress', 'address', value)
            }
            required
            placeholder="Street address"
          />
          <FieldGrid columns={2}>
            <SelectField
              label="Country"
              fieldId="partA-regCountry"
              value={partA.registeredAddress.country}
              onChange={(value) =>
                handleAddressUpdate('registeredAddress', 'country', value)
              }
              options={EU_COUNTRIES}
              required
              placeholder="Select country"
            />
            <TextField
              label="Sub-division"
              fieldId="partA-regSubdivision"
              value={partA.registeredAddress.subdivision}
              onChange={(value) =>
                handleAddressUpdate('registeredAddress', 'subdivision', value)
              }
              placeholder="City, region, or state"
            />
          </FieldGrid>
        </Subsection>

        {/* Head office */}
        <Subsection title="A.4 Head office">
          <TextField
            label="Address"
            fieldId="partA-headAddress"
            value={partA.headOffice.address}
            onChange={(value) =>
              handleAddressUpdate('headOffice', 'address', value)
            }
            placeholder="Street address (if different from registered)"
          />
          <FieldGrid columns={2}>
            <SelectField
              label="Country"
              fieldId="partA-headCountry"
              value={partA.headOffice.country}
              onChange={(value) =>
                handleAddressUpdate('headOffice', 'country', value)
              }
              options={EU_COUNTRIES}
              placeholder="Select country"
            />
            <TextField
              label="Sub-division"
              fieldId="partA-headSubdivision"
              value={partA.headOffice.subdivision}
              onChange={(value) =>
                handleAddressUpdate('headOffice', 'subdivision', value)
              }
              placeholder="City, region, or state"
            />
          </FieldGrid>
        </Subsection>

        {/* Registration and identifiers */}
        <FieldGrid columns={2}>
          <DateField
            label="A.5 Registration date"
            fieldId="partA-registrationDate"
            value={partA.registrationDate}
            onChange={(value) => handleUpdate('registrationDate', value)}
            required
          />
          <LEIField
            label="A.6 Legal entity identifier"
            fieldId="partA-lei"
            value={partA.legalEntityIdentifier}
            onChange={(value) => handleUpdate('legalEntityIdentifier', value)}
            required
          />
        </FieldGrid>

        <TextField
          label="A.7 Another identifier required pursuant to applicable national law"
          fieldId="partA-nationalId"
          value={partA.nationalIdentifier}
          onChange={(value) => handleUpdate('nationalIdentifier', value)}
          placeholder="e.g., company registration number"
        />

        {/* Contact information */}
        <FieldGrid columns={2}>
          <TextField
            label="A.8 Contact telephone number"
            fieldId="partA-phone"
            value={partA.contactPhone}
            onChange={(value) => handleUpdate('contactPhone', value)}
            type="tel"
            required
            placeholder="+1 234 567 8900"
          />
          <TextField
            label="A.9 E-mail address"
            fieldId="partA-email"
            value={partA.emailAddress}
            onChange={(value) => handleUpdate('emailAddress', value)}
            type="email"
            required
            placeholder="contact@company.com"
          />
        </FieldGrid>

        <FieldGrid columns={2}>
          <NumberField
            label="A.10 Response time (days)"
            fieldId="partA-responseTime"
            value={partA.responseTimeDays}
            onChange={(value) => handleUpdate('responseTimeDays', value)}
            isInteger
            min={1}
            placeholder="e.g., 14"
            unit="days"
          />
          <TextField
            label="A.11 Parent company"
            fieldId="partA-parentCompany"
            value={partA.parentCompany}
            onChange={(value) => handleUpdate('parentCompany', value)}
            placeholder="Name of parent company (if applicable)"
          />
        </FieldGrid>

        {/* Management body members */}
        <Subsection title="A.12 Members of the management body">
          <div className="space-y-4">
            {partA.managementBodyMembers.map((member, index) => (
              <div
                key={member.id}
                className="rounded-lg border border-zinc-700/50 bg-zinc-800/30 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-300">
                    Member #{index + 1}
                  </span>
                  {partA.managementBodyMembers.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeManagementMember('partA', index)}
                      className="h-8 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
                <FieldGrid columns={1}>
                  <TextField
                    label="Identity"
                    fieldId={`partA-member-${member.id}-identity`}
                    value={member.identity}
                    onChange={(value) =>
                      updateManagementMember('partA', index, {
                        identity: value,
                      })
                    }
                    required
                    placeholder="Full name of member"
                  />
                  <TextField
                    label="Business address"
                    fieldId={`partA-member-${member.id}-address`}
                    value={member.businessAddress}
                    onChange={(value) =>
                      updateManagementMember('partA', index, {
                        businessAddress: value,
                      })
                    }
                    required
                    placeholder="Business address"
                  />
                  <TextField
                    label="Function"
                    fieldId={`partA-member-${member.id}-function`}
                    value={member.function}
                    onChange={(value) =>
                      updateManagementMember('partA', index, {
                        function: value,
                      })
                    }
                    required
                    placeholder="e.g., CEO, CFO, Legal Director"
                  />
                </FieldGrid>
              </div>
            ))}
            <Button
              variant="outline"
              onClick={() => addManagementMember('partA')}
              className="w-full border-dashed border-zinc-700 bg-transparent text-zinc-400 hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:text-cyan-400"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add management body member
            </Button>
          </div>
        </Subsection>

        {/* Business activity */}
        <TextBlockField
          label="A.13 Business activity"
          fieldId="partA-businessActivity"
          value={partA.businessActivity}
          onChange={(value) => handleUpdate('businessActivity', value)}
          required
          placeholder="Describe the offeror's main business activities..."
          rows={4}
        />

        <TextBlockField
          label="A.14 Parent company business activity"
          fieldId="partA-parentBusinessActivity"
          value={partA.parentCompanyBusinessActivity}
          onChange={(value) =>
            handleUpdate('parentCompanyBusinessActivity', value)
          }
          placeholder="If applicable, describe the parent company's business activities..."
          rows={3}
        />

        {/* Financial information */}
        <BooleanField
          label="A.15 Newly established"
          fieldId="partA-newlyEstablished"
          value={partA.newlyEstablished}
          onChange={(value) => handleUpdate('newlyEstablished', value)}
          hint="Is the offeror newly established (less than 3 years)?"
        />

        {partA.newlyEstablished === false && (
          <TextBlockField
            label="A.16 Financial condition for the past three years"
            fieldId="partA-financialCondition3y"
            value={partA.financialConditionThreeYears}
            onChange={(value) =>
              handleUpdate('financialConditionThreeYears', value)
            }
            placeholder="Describe the financial condition for the past three years..."
            rows={4}
          />
        )}

        {partA.newlyEstablished === true && (
          <TextBlockField
            label="A.17 Financial condition since registration"
            fieldId="partA-financialConditionSince"
            value={partA.financialConditionSinceRegistration}
            onChange={(value) =>
              handleUpdate('financialConditionSinceRegistration', value)
            }
            placeholder="Describe the financial condition since registration..."
            rows={4}
          />
        )}
      </div>
    </SectionWrapper>
  )
}
