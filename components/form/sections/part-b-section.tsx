'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { EU_COUNTRIES } from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  LEIField,
  SelectField,
  TextBlockField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartBSection() {
  const {
    data,
    updateSection,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partB } = data

  const handleUpdate = (field: keyof typeof partB, value: unknown) => {
    updateSection('partB', { [field]: value })
  }

  const handleAddressUpdate = (
    addressType: 'registeredAddress' | 'headOffice',
    field: string,
    value: string
  ) => {
    updateSection('partB', {
      [addressType]: {
        ...partB[addressType],
        [field]: value,
      },
    })
  }

  return (
    <SectionWrapper sectionId="partB">
      <div className="space-y-8">
        <BooleanField
          label="B.1 Issuer different from offeror or person seeking admission to trading"
          fieldId="partB-isDifferent"
          value={partB.isDifferentFromOfferor}
          onChange={(value) => handleUpdate('isDifferentFromOfferor', value)}
          required
          hint="Is the issuer a different entity from the offeror described in Part A?"
        />

        {partB.isDifferentFromOfferor === true && (
          <>
            {/* Basic information */}
            <FieldGrid columns={2}>
              <TextField
                label="B.2 Name"
                fieldId="partB-name"
                value={partB.name}
                onChange={(value) => handleUpdate('name', value)}
                required
                placeholder="Legal name of the issuer"
              />
              <TextField
                label="B.3 Legal form"
                fieldId="partB-legalForm"
                value={partB.legalForm}
                onChange={(value) => handleUpdate('legalForm', value)}
                required
                placeholder="e.g., GmbH, Ltd, S.A."
              />
            </FieldGrid>

            {/* Registered address */}
            <Subsection title="B.4 Registered address">
              <TextField
                label="Address"
                fieldId="partB-regAddress"
                value={partB.registeredAddress.address}
                onChange={(value) =>
                  handleAddressUpdate('registeredAddress', 'address', value)
                }
                required
                placeholder="Street address"
              />
              <FieldGrid columns={2}>
                <SelectField
                  label="Country"
                  fieldId="partB-regCountry"
                  value={partB.registeredAddress.country}
                  onChange={(value) =>
                    handleAddressUpdate('registeredAddress', 'country', value)
                  }
                  options={EU_COUNTRIES}
                  required
                  placeholder="Select country"
                />
                <TextField
                  label="Sub-division"
                  fieldId="partB-regSubdivision"
                  value={partB.registeredAddress.subdivision}
                  onChange={(value) =>
                    handleAddressUpdate(
                      'registeredAddress',
                      'subdivision',
                      value
                    )
                  }
                  placeholder="City, region, or state"
                />
              </FieldGrid>
            </Subsection>

            {/* Head office */}
            <Subsection title="B.5 Head office">
              <TextField
                label="Address"
                fieldId="partB-headAddress"
                value={partB.headOffice.address}
                onChange={(value) =>
                  handleAddressUpdate('headOffice', 'address', value)
                }
                placeholder="Street address (if different from registered)"
              />
              <FieldGrid columns={2}>
                <SelectField
                  label="Country"
                  fieldId="partB-headCountry"
                  value={partB.headOffice.country}
                  onChange={(value) =>
                    handleAddressUpdate('headOffice', 'country', value)
                  }
                  options={EU_COUNTRIES}
                  placeholder="Select country"
                />
                <TextField
                  label="Sub-division"
                  fieldId="partB-headSubdivision"
                  value={partB.headOffice.subdivision}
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
                label="B.6 Registration date"
                fieldId="partB-registrationDate"
                value={partB.registrationDate}
                onChange={(value) => handleUpdate('registrationDate', value)}
                required
              />
              <LEIField
                label="B.7 Legal entity identifier"
                fieldId="partB-lei"
                value={partB.legalEntityIdentifier}
                onChange={(value) =>
                  handleUpdate('legalEntityIdentifier', value)
                }
                required
              />
            </FieldGrid>

            <FieldGrid columns={2}>
              <TextField
                label="B.8 Another identifier required pursuant to applicable national law"
                fieldId="partB-nationalId"
                value={partB.nationalIdentifier}
                onChange={(value) => handleUpdate('nationalIdentifier', value)}
                placeholder="e.g., company registration number"
              />
              <TextField
                label="B.9 Parent company"
                fieldId="partB-parentCompany"
                value={partB.parentCompany}
                onChange={(value) => handleUpdate('parentCompany', value)}
                placeholder="Name of parent company (if applicable)"
              />
            </FieldGrid>

            {/* Management body members */}
            <Subsection title="B.10 Members of the management body">
              <div className="space-y-4">
                {partB.managementBodyMembers.map((member, index) => (
                  <div
                    key={member.id}
                    className="rounded-lg border border-zinc-700/50 bg-zinc-800/30 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-300">
                        Member #{index + 1}
                      </span>
                      {partB.managementBodyMembers.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeManagementMember('partB', index)}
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
                        fieldId={`partB-member-${member.id}-identity`}
                        value={member.identity}
                        onChange={(value) =>
                          updateManagementMember('partB', index, {
                            identity: value,
                          })
                        }
                        required
                        placeholder="Full name of member"
                      />
                      <TextField
                        label="Business address"
                        fieldId={`partB-member-${member.id}-address`}
                        value={member.businessAddress}
                        onChange={(value) =>
                          updateManagementMember('partB', index, {
                            businessAddress: value,
                          })
                        }
                        required
                        placeholder="Business address"
                      />
                      <TextField
                        label="Function"
                        fieldId={`partB-member-${member.id}-function`}
                        value={member.function}
                        onChange={(value) =>
                          updateManagementMember('partB', index, {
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
                  onClick={() => addManagementMember('partB')}
                  className="w-full border-dashed border-zinc-700 bg-transparent text-zinc-400 hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:text-cyan-400"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add management body member
                </Button>
              </div>
            </Subsection>

            {/* Business activity */}
            <TextBlockField
              label="B.11 Business activity"
              fieldId="partB-businessActivity"
              value={partB.businessActivity}
              onChange={(value) => handleUpdate('businessActivity', value)}
              required
              placeholder="Describe the issuer's main business activities..."
              rows={4}
            />

            <TextBlockField
              label="B.12 Parent company business activity"
              fieldId="partB-parentBusinessActivity"
              value={partB.parentCompanyBusinessActivity}
              onChange={(value) =>
                handleUpdate('parentCompanyBusinessActivity', value)
              }
              placeholder="If applicable, describe the parent company's business activities..."
              rows={3}
            />
          </>
        )}

        {partB.isDifferentFromOfferor === false && (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/30 p-6 text-center">
            <p className="text-zinc-400">
              Part B is not applicable because the issuer is the same as the
              offeror described in Part A.
            </p>
          </div>
        )}
      </div>
    </SectionWrapper>
  )
}
