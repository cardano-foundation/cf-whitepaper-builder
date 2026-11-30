'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { bindField, withRecommendation } from '@/lib/othr/form-binding'

import {
  BooleanField,
  DateField,
  LEIField,
  MarkdownField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper } from '../section-wrapper'
import { EntityAddressFields, ManagementBodyFields } from './part-a-section'

export function PartBSection() {
  const {
    data,
    updateSection,
    getFieldState,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partB } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const noLeiHint =
    'Required only when no LEI is given in B.7 (ESMA validation rule).'

  return (
    <SectionWrapper sectionId="partB">
      <div className="space-y-8">
        <BooleanField
          {...field('partB.isDifferentFromOfferor')}
          value={partB.isDifferentFromOfferor}
          onChange={(value) =>
            updateSection('partB', { isDifferentFromOfferor: value })
          }
          hint="Yes when the issuer of the crypto-asset is a different entity from the offeror or person seeking admission to trading (Part A), or from the operator drawing up the white paper. The rest of Part B is reported only for Yes."
        />

        {partB.isDifferentFromOfferor === true && (
          <>
            <FieldGrid columns={2}>
              <TextField
                {...field('partB.name')}
                value={partB.name}
                onChange={(value) => updateSection('partB', { name: value })}
                placeholder="Legal name of the issuer"
              />
              <TextField
                {...field('partB.legalForm')}
                value={partB.legalForm}
                onChange={(value) =>
                  updateSection('partB', { legalForm: value })
                }
                placeholder="e.g. GmbH, Ltd, Foundation"
                hint={`ISO 20275 entity legal form. ${noLeiHint}`}
              />
            </FieldGrid>

            <EntityAddressFields
              part="partB"
              kind="registeredAddress"
              title="B.4 Registered address"
              address={partB.registeredAddress}
              onChange={(value) =>
                updateSection('partB', { registeredAddress: value })
              }
              getFieldState={getFieldState}
              noLeiHint={noLeiHint}
            />

            <EntityAddressFields
              part="partB"
              kind="headOffice"
              title="B.5 Head office"
              address={partB.headOffice}
              onChange={(value) =>
                updateSection('partB', { headOffice: value })
              }
              getFieldState={getFieldState}
              noLeiHint={`Where different from the registered address. ${noLeiHint}`}
            />

            <FieldGrid columns={2}>
              <DateField
                {...field('partB.registrationDate')}
                value={partB.registrationDate}
                onChange={(value) =>
                  updateSection('partB', { registrationDate: value })
                }
                hint={withRecommendation(
                  getFieldState,
                  'partB.registrationDate'
                )}
              />
              <LEIField
                {...field('partB.legalEntityIdentifier')}
                value={partB.legalEntityIdentifier}
                onChange={(value) =>
                  updateSection('partB', { legalEntityIdentifier: value })
                }
                hint="ISO 17442 LEI of the issuer, where available. Provide the LEI or the national identifier (B.8)."
              />
            </FieldGrid>

            <FieldGrid columns={2}>
              <TextField
                {...field('partB.nationalIdentifier')}
                value={partB.nationalIdentifier}
                onChange={(value) =>
                  updateSection('partB', { nationalIdentifier: value })
                }
                placeholder="e.g. company registration number"
                hint="Only when no LEI is given in B.7."
              />
              <TextField
                {...field('partB.parentCompany')}
                value={partB.parentCompany}
                onChange={(value) =>
                  updateSection('partB', { parentCompany: value })
                }
                placeholder="Name of the parent company"
                hint={`Where applicable. ${noLeiHint}`}
              />
            </FieldGrid>

            <ManagementBodyFields
              part="partB"
              code="B.10"
              members={partB.managementBodyMembers}
              getFieldState={getFieldState}
              onAdd={() => addManagementMember('partB')}
              onRemove={(index) => removeManagementMember('partB', index)}
              onUpdate={(index, payload) =>
                updateManagementMember('partB', index, payload)
              }
            />

            <MarkdownField
              {...field('partB.businessActivity')}
              value={partB.businessActivity}
              onChange={(value) =>
                updateSection('partB', { businessActivity: value })
              }
              hint={noLeiHint}
              placeholder="Describe the business or professional activity of the issuer..."
              rows={4}
            />

            <MarkdownField
              {...field('partB.parentCompanyBusinessActivity')}
              value={partB.parentCompanyBusinessActivity}
              onChange={(value) =>
                updateSection('partB', { parentCompanyBusinessActivity: value })
              }
              hint={withRecommendation(
                getFieldState,
                'partB.parentCompanyBusinessActivity',
                'Where applicable.'
              )}
              placeholder="Business activity of the parent company..."
              rows={3}
            />
          </>
        )}
      </div>
    </SectionWrapper>
  )
}
