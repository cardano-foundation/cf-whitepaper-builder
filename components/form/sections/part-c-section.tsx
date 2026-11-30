'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  appliesField,
  bindField,
  withRecommendation,
} from '@/lib/othr/form-binding'

import { DateField, LEIField, MarkdownField, TextField } from '../fields'
import { FieldGrid, SectionWrapper } from '../section-wrapper'
import {
  EntityAddressFields,
  ManagementBodyFields,
  PartNotUsedNotice,
} from './part-a-section'

export function PartCSection() {
  const {
    data,
    updateSection,
    getFieldState,
    addManagementMember,
    removeManagementMember,
    updateManagementMember,
  } = useWhitepaper()
  const { partC } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)

  if (!appliesField(getFieldState, 'partC.name')) {
    return (
      <SectionWrapper sectionId="partC">
        <PartNotUsedNotice>
          Part C is used only when the operator of a trading platform draws up
          the white paper. To use it, choose “Operator of a trading platform” in
          General information (02); Part A is then not reported. Data entered
          here earlier is kept in the draft but not exported.
        </PartNotUsedNotice>
      </SectionWrapper>
    )
  }

  const noLeiHint =
    'Required only when no LEI is given in C.6 (ESMA validation rule).'

  return (
    <SectionWrapper sectionId="partC">
      <div className="space-y-8">
        <FieldGrid columns={2}>
          <TextField
            {...field('partC.name')}
            value={partC.name}
            onChange={(value) => updateSection('partC', { name: value })}
            placeholder="Legal name of the trading platform operator"
          />
          <TextField
            {...field('partC.legalForm')}
            value={partC.legalForm}
            onChange={(value) => updateSection('partC', { legalForm: value })}
            placeholder="e.g. GmbH, B.V., S.A."
            hint={`ISO 20275 entity legal form. ${noLeiHint}`}
          />
        </FieldGrid>

        <EntityAddressFields
          part="partC"
          kind="registeredAddress"
          title="C.3 Registered address"
          address={partC.registeredAddress}
          onChange={(value) =>
            updateSection('partC', { registeredAddress: value })
          }
          getFieldState={getFieldState}
          noLeiHint={noLeiHint}
        />

        <EntityAddressFields
          part="partC"
          kind="headOffice"
          title="C.4 Head office"
          address={partC.headOffice}
          onChange={(value) => updateSection('partC', { headOffice: value })}
          getFieldState={getFieldState}
          noLeiHint={`Where different from the registered address. ${noLeiHint}`}
        />

        <FieldGrid columns={2}>
          <DateField
            {...field('partC.registrationDate')}
            value={partC.registrationDate}
            onChange={(value) =>
              updateSection('partC', { registrationDate: value })
            }
          />
          <LEIField
            {...field('partC.legalEntityIdentifier')}
            value={partC.legalEntityIdentifier}
            onChange={(value) =>
              updateSection('partC', { legalEntityIdentifier: value })
            }
            hint="ISO 17442 LEI of the operator. Provide the LEI or the national identifier (C.7)."
          />
        </FieldGrid>

        <FieldGrid columns={2}>
          <TextField
            {...field('partC.nationalIdentifier')}
            value={partC.nationalIdentifier}
            onChange={(value) =>
              updateSection('partC', { nationalIdentifier: value })
            }
            placeholder="e.g. company registration number"
            hint="Only when no LEI is given in C.6."
          />
          <TextField
            {...field('partC.parentCompany')}
            value={partC.parentCompany}
            onChange={(value) =>
              updateSection('partC', { parentCompany: value })
            }
            placeholder="Name of the parent company"
            hint={`Where applicable. ${noLeiHint}`}
          />
        </FieldGrid>

        <MarkdownField
          {...field('partC.reasonForPreparation')}
          value={partC.reasonForPreparation}
          onChange={(value) =>
            updateSection('partC', { reasonForPreparation: value })
          }
          hint="Why the operator of the trading platform drew up the white paper."
          placeholder="Explain why the operator prepared this white paper..."
          rows={4}
        />

        <ManagementBodyFields
          part="partC"
          code="C.10"
          members={partC.managementBodyMembers}
          getFieldState={getFieldState}
          onAdd={() => addManagementMember('partC')}
          onRemove={(index) => removeManagementMember('partC', index)}
          onUpdate={(index, payload) =>
            updateManagementMember('partC', index, payload)
          }
        />

        <MarkdownField
          {...field('partC.operatorBusinessActivity')}
          value={partC.operatorBusinessActivity}
          onChange={(value) =>
            updateSection('partC', { operatorBusinessActivity: value })
          }
          hint="Business or professional activity of the operator, including principal activities and principal markets."
          placeholder="Describe the operator's business activity..."
          rows={4}
        />

        <MarkdownField
          {...field('partC.parentCompanyBusinessActivity')}
          value={partC.parentCompanyBusinessActivity}
          onChange={(value) =>
            updateSection('partC', { parentCompanyBusinessActivity: value })
          }
          hint={withRecommendation(
            getFieldState,
            'partC.parentCompanyBusinessActivity',
            'Where applicable, including principal activities and principal markets.'
          )}
          placeholder="Business activity of the parent company..."
          rows={3}
        />

        <MarkdownField
          {...field('partC.otherPersonsDrawingWhitepaper')}
          value={partC.otherPersonsDrawingWhitepaper}
          onChange={(value) =>
            updateSection('partC', { otherPersonsDrawingWhitepaper: value })
          }
          hint="Article 6(1), second subparagraph, of Regulation (EU) 2023/1114: the identity of any other person drawing up the white paper, where different from the offeror, person seeking admission, issuer or operator."
          placeholder="Identity of other persons drawing up the white paper, if any..."
          rows={3}
        />

        {(partC.otherPersonsDrawingWhitepaper.trim() !== '' ||
          partC.reasonForOtherPersonsDrawing.trim() !== '') && (
          <MarkdownField
            {...field('partC.reasonForOtherPersonsDrawing')}
            value={partC.reasonForOtherPersonsDrawing}
            onChange={(value) =>
              updateSection('partC', { reasonForOtherPersonsDrawing: value })
            }
            hint="Required when C.13 names other persons: the reason why they drew up the white paper."
            placeholder="Reason why these persons drew up the white paper..."
            rows={3}
          />
        )}
      </div>
    </SectionWrapper>
  )
}
