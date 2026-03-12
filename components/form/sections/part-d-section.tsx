'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { EU_COUNTRIES, PERSON_TYPES } from '@/lib/types/whitepaper'

import { BooleanField, MarkdownField, SelectField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartDSection() {
  const {
    data,
    updateSection,
    addProjectPerson,
    removeProjectPerson,
    updateProjectPerson,
  } = useWhitepaper()
  const { partD } = data

  const handleUpdate = (field: keyof typeof partD, value: unknown) => {
    updateSection('partD', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partD">
      <div className="space-y-8">
        {/* Project identification */}
        <FieldGrid columns={2}>
          <TextField
            label="D.1 Crypto-asset project name"
            fieldId="partD-projectName"
            value={partD.projectName}
            onChange={(value) => handleUpdate('projectName', value)}
            required
            placeholder="Name of the crypto-asset project"
          />
          <TextField
            label="D.2 Crypto-asset name"
            fieldId="partD-cryptoAssetName"
            value={partD.cryptoAssetName}
            onChange={(value) => handleUpdate('cryptoAssetName', value)}
            required
            placeholder="Name of the crypto-asset"
          />
        </FieldGrid>

        <TextField
          label="D.3 Abbreviation"
          fieldId="partD-abbreviation"
          value={partD.abbreviation}
          onChange={(value) => handleUpdate('abbreviation', value)}
          required
          placeholder="e.g., BTC, ETH"
          maxLength={10}
        />

        <MarkdownField
          label="D.4 Crypto-asset project description"
          fieldId="partD-projectDescription"
          value={partD.projectDescription}
          onChange={(value) => handleUpdate('projectDescription', value)}
          required
          placeholder="Provide a detailed description of the crypto-asset project..."
          rows={6}
        />

        {/* Persons involved */}
        <Subsection title="D.5 Details of all natural or legal persons involved in implementation of crypto-asset project">
          <div className="space-y-4">
            {partD.personsInvolved.map((person, index) => (
              <div
                key={person.id}
                className="border-border bg-background rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-foreground text-sm font-medium">
                    Person #{index + 1}
                  </span>
                  {partD.personsInvolved.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProjectPerson(index)}
                      className="text-destructive hover:bg-destructive/10 h-8"
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
                <FieldGrid columns={2}>
                  <SelectField
                    label="Type of person"
                    fieldId={`partD-person-${person.id}-type`}
                    value={person.type}
                    onChange={(value) =>
                      updateProjectPerson(index, { type: value })
                    }
                    options={PERSON_TYPES}
                    required
                    placeholder="Select type"
                  />
                  <TextField
                    label="Name of person"
                    fieldId={`partD-person-${person.id}-name`}
                    value={person.name}
                    onChange={(value) =>
                      updateProjectPerson(index, { name: value })
                    }
                    required
                    placeholder="Full name"
                  />
                  <TextField
                    label="Business address of person"
                    fieldId={`partD-person-${person.id}-address`}
                    value={person.businessAddress}
                    onChange={(value) =>
                      updateProjectPerson(index, { businessAddress: value })
                    }
                    required
                    placeholder="Business address"
                  />
                  <SelectField
                    label="Domicile of company"
                    fieldId={`partD-person-${person.id}-domicile`}
                    value={person.domicile}
                    onChange={(value) =>
                      updateProjectPerson(index, { domicile: value })
                    }
                    options={EU_COUNTRIES}
                    placeholder="Select country"
                  />
                </FieldGrid>
              </div>
            ))}
            <Button
              variant="outline"
              onClick={addProjectPerson}
              className="text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary w-full border-dashed"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add person involved in project
            </Button>
          </div>
        </Subsection>

        {/* Utility token */}
        <BooleanField
          label="D.6 Utility token classification"
          fieldId="partD-utilityTokenClassification"
          value={partD.utilityTokenClassification}
          onChange={(value) =>
            handleUpdate('utilityTokenClassification', value)
          }
          hint="Is this crypto-asset classified as a utility token?"
        />

        {partD.utilityTokenClassification === true && (
          <MarkdownField
            label="D.7 Key features of goods or services for utility token projects"
            fieldId="partD-keyFeatures"
            value={partD.keyFeaturesForUtility}
            onChange={(value) => handleUpdate('keyFeaturesForUtility', value)}
            placeholder="Describe the key features of goods or services..."
            rows={4}
          />
        )}

        {/* Plans for the token */}
        <Subsection title="D.8 Plans for the token">
          <MarkdownField
            label="Description of past milestones"
            fieldId="partD-pastMilestones"
            value={partD.pastMilestones}
            onChange={(value) => handleUpdate('pastMilestones', value)}
            required
            placeholder="Describe milestones already achieved..."
            rows={4}
          />
          <MarkdownField
            label="Description of future milestones"
            fieldId="partD-futureMilestones"
            value={partD.futureMilestones}
            onChange={(value) => handleUpdate('futureMilestones', value)}
            required
            placeholder="Describe planned future milestones and roadmap..."
            rows={4}
          />
        </Subsection>

        <MarkdownField
          label="D.9 Resource allocation"
          fieldId="partD-resourceAllocation"
          value={partD.resourceAllocation}
          onChange={(value) => handleUpdate('resourceAllocation', value)}
          required
          placeholder="Describe how resources are allocated to the project..."
          rows={4}
        />

        <MarkdownField
          label="D.10 Planned use of collected funds or other tokens"
          fieldId="partD-plannedUse"
          value={partD.plannedUseOfFunds}
          onChange={(value) => handleUpdate('plannedUseOfFunds', value)}
          required
          placeholder="Describe the planned use of funds raised..."
          rows={4}
        />
      </div>
    </SectionWrapper>
  )
}
