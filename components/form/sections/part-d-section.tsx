'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { ISO_COUNTRIES } from '@/lib/iso-countries'
import {
  appliesField,
  bindField,
  bindRowField,
  withRecommendation,
} from '@/lib/othr/form-binding'
import { PERSON_TYPES, type PersonType } from '@/lib/types/whitepaper'

import { BooleanField, MarkdownField, SelectField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'
import {
  ROW_HEADING_ATTRIBUTE,
  ROW_HEADING_CLASS,
  useRowRemovalFocus,
} from './use-row-removal-focus'

const PERSONS = 'partD.personsInvolved' as const

export function PartDSection() {
  const {
    data,
    updateSection,
    getFieldState,
    addProjectPerson,
    removeProjectPerson,
    updateProjectPerson,
  } = useWhitepaper()
  const { partD } = data
  const { listRef, addRef, focusAfterRemoval } = useRowRemovalFocus()
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const noDtiHint =
    'Required when no Digital Token Identifier is given in F.13.'

  return (
    <SectionWrapper sectionId="partD">
      <div className="space-y-8">
        <TextField
          {...field('partD.projectName')}
          value={partD.projectName}
          onChange={(value) => updateSection('partD', { projectName: value })}
          placeholder="Name of the crypto-asset project"
          hint="If different from the name of the offeror or person seeking admission to trading."
        />

        <FieldGrid columns={2}>
          <TextField
            {...field('partD.cryptoAssetName')}
            value={partD.cryptoAssetName}
            onChange={(value) =>
              updateSection('partD', { cryptoAssetName: value })
            }
            placeholder="Name of the crypto-asset"
            hint={noDtiHint}
          />
          <TextField
            {...field('partD.abbreviation')}
            value={partD.abbreviation}
            onChange={(value) =>
              updateSection('partD', { abbreviation: value })
            }
            placeholder="e.g. EXT"
            hint={`Abbreviation or ticker. ${noDtiHint}`}
          />
        </FieldGrid>

        <MarkdownField
          {...field('partD.projectDescription')}
          value={partD.projectDescription}
          onChange={(value) =>
            updateSection('partD', { projectDescription: value })
          }
          placeholder="Provide a brief description of the crypto-asset project..."
          rows={6}
        />

        <Subsection title="D.5 Persons involved in the implementation of the project">
          <p className="text-muted-foreground text-sm">
            Advisors, development team, crypto-asset service providers and other
            persons involved in implementing the project, with their business
            address and the domicile of the company.
          </p>
          <div ref={listRef} className="space-y-4">
            {partD.personsInvolved.map((person, index) => (
              <fieldset
                key={person.id}
                className="border-border bg-background rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <legend
                    {...{ [ROW_HEADING_ATTRIBUTE]: '' }}
                    tabIndex={-1}
                    className={`text-foreground text-sm font-medium ${ROW_HEADING_CLASS}`}
                  >
                    Person #{index + 1}
                  </legend>
                  {partD.personsInvolved.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        removeProjectPerson(index)
                        focusAfterRemoval(index)
                      }}
                      className="text-destructive hover:bg-destructive/10 h-8"
                      aria-label={`Remove person #${index + 1}`}
                    >
                      <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  )}
                </div>
                <FieldGrid columns={2}>
                  <SelectField
                    {...bindRowField(
                      getFieldState,
                      PERSONS,
                      index,
                      person.id,
                      'type',
                      'Type of person'
                    )}
                    value={person.type}
                    onChange={(value) =>
                      updateProjectPerson(index, {
                        type: value as PersonType | '',
                      })
                    }
                    options={PERSON_TYPES}
                    placeholder="Select type"
                  />
                  <TextField
                    {...bindRowField(
                      getFieldState,
                      PERSONS,
                      index,
                      person.id,
                      'name',
                      'Name of person'
                    )}
                    value={person.name}
                    onChange={(value) =>
                      updateProjectPerson(index, { name: value })
                    }
                    placeholder="Name of the person or company"
                  />
                  <TextField
                    {...bindRowField(
                      getFieldState,
                      PERSONS,
                      index,
                      person.id,
                      'businessAddress',
                      'Business address of person'
                    )}
                    value={person.businessAddress}
                    onChange={(value) =>
                      updateProjectPerson(index, { businessAddress: value })
                    }
                    placeholder="Business address"
                  />
                  <SelectField
                    {...bindRowField(
                      getFieldState,
                      PERSONS,
                      index,
                      person.id,
                      'domicile',
                      'Domicile of company'
                    )}
                    value={person.domicile}
                    onChange={(value) =>
                      updateProjectPerson(index, { domicile: value })
                    }
                    options={ISO_COUNTRIES}
                    placeholder="Select country"
                  />
                </FieldGrid>
              </fieldset>
            ))}
            <Button
              ref={addRef}
              type="button"
              variant="outline"
              onClick={addProjectPerson}
              className="text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary w-full border-dashed"
            >
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              Add person involved in the project
            </Button>
          </div>
        </Subsection>

        <BooleanField
          {...field('partD.utilityTokenClassification')}
          value={partD.utilityTokenClassification}
          onChange={(value) =>
            updateSection('partD', { utilityTokenClassification: value })
          }
          hint="Whether the crypto-asset project concerns utility tokens. Your answer also decides statement 05 and field 09."
        />

        {appliesField(getFieldState, 'partD.keyFeaturesForUtility') && (
          <MarkdownField
            {...field('partD.keyFeaturesForUtility')}
            value={partD.keyFeaturesForUtility}
            onChange={(value) =>
              updateSection('partD', { keyFeaturesForUtility: value })
            }
            placeholder="Key features of the goods or services to be developed..."
            rows={4}
          />
        )}

        <Subsection title="D.8 Plans for the token">
          <MarkdownField
            {...field('partD.pastMilestones', 'Description of past milestones')}
            value={partD.pastMilestones}
            onChange={(value) =>
              updateSection('partD', { pastMilestones: value })
            }
            hint={withRecommendation(getFieldState, 'partD.pastMilestones')}
            placeholder="Describe milestones already achieved..."
            rows={4}
          />
          <MarkdownField
            {...field(
              'partD.futureMilestones',
              'Description of future milestones'
            )}
            value={partD.futureMilestones}
            onChange={(value) =>
              updateSection('partD', { futureMilestones: value })
            }
            hint={withRecommendation(getFieldState, 'partD.futureMilestones')}
            placeholder="Describe planned future milestones..."
            rows={4}
          />
        </Subsection>

        <MarkdownField
          {...field('partD.resourceAllocation')}
          value={partD.resourceAllocation}
          onChange={(value) =>
            updateSection('partD', { resourceAllocation: value })
          }
          hint="Where applicable, resources (including financial resources) already allocated to the project."
          placeholder="Describe the resources allocated to the project..."
          rows={4}
        />

        <MarkdownField
          {...field('partD.plannedUseOfFunds')}
          value={partD.plannedUseOfFunds}
          onChange={(value) =>
            updateSection('partD', { plannedUseOfFunds: value })
          }
          hint="Where applicable, the planned use of any funds or other crypto-assets collected."
          placeholder="Describe how collected funds or crypto-assets will be used..."
          rows={4}
        />
      </div>
    </SectionWrapper>
  )
}
