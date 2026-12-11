'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { sortMemberStates } from '@/lib/othr/enums'
import { bindField } from '@/lib/othr/form-binding'
import {
  MEMBER_STATES,
  type MemberStateCode,
  SUBMISSION_TYPES,
  type SubmissionType,
} from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  FormField,
  MarkdownField,
  MultiSelectField,
  SelectField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

const MEMBER_STATE_CODES: ReadonlySet<string> = new Set(
  MEMBER_STATES.map((state) => state.code)
)

function toMemberStates(values: readonly string[]): MemberStateCode[] {
  return sortMemberStates(
    values.filter((value): value is MemberStateCode =>
      MEMBER_STATE_CODES.has(value)
    )
  )
}

export function PartFSection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partF } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const noDtiHint =
    'Required when no Digital Token Identifier is given in F.13.'

  return (
    <SectionWrapper sectionId="partF">
      <div className="space-y-8">
        <TextField
          {...field('partF.cryptoAssetType')}
          value={partF.cryptoAssetType}
          onChange={(value) =>
            updateSection('partF', { cryptoAssetType: value })
          }
          placeholder="e.g. Utility token, payment token"
          hint="The type of crypto-asset offered or for which admission to trading is sought."
        />

        <MarkdownField
          {...field('partF.tokenFunctionality')}
          value={partF.tokenFunctionality}
          onChange={(value) =>
            updateSection('partF', { tokenFunctionality: value })
          }
          placeholder="Describe what the crypto-asset can be used for..."
          rows={4}
        />

        <MarkdownField
          {...field('partF.plannedFunctionalities')}
          value={partF.plannedFunctionalities}
          onChange={(value) =>
            updateSection('partF', { plannedFunctionalities: value })
          }
          hint="When the functionalities are planned to apply."
          placeholder="Describe when the functionalities will apply..."
          rows={3}
        />

        <Subsection title="Data for the ESMA register (F.4 to F.19)">
          <FieldGrid columns={2}>
            <FormField
              label="F.4 Type of crypto-asset white paper"
              fieldId="partF-whitepaperType"
              isFilled
              labelMode="group"
              hint="Fixed for this template."
            >
              {(control) => (
                <div
                  {...control}
                  className="border-border bg-tint-weak text-foreground flex min-h-10 items-center rounded-md border px-3 py-2 text-base font-normal"
                >
                  Other crypto-asset white paper (OTHR)
                </div>
              )}
            </FormField>
            <SelectField
              {...field('partF.submissionType')}
              value={partF.submissionType}
              onChange={(value) =>
                updateSection('partF', {
                  submissionType: value as SubmissionType | '',
                })
              }
              options={SUBMISSION_TYPES}
              placeholder="Select type of submission"
              hint="New for a first notification; Modify for a modified white paper (Article 12 of Regulation (EU) 2023/1114); Error or Correction for corrections of a notification."
            />
          </FieldGrid>

          <MarkdownField
            {...field('partF.tokenCharacteristics')}
            value={partF.tokenCharacteristics}
            onChange={(value) =>
              updateSection('partF', { tokenCharacteristics: value })
            }
            placeholder="Describe the characteristics of the crypto-asset..."
            rows={4}
          />

          <FieldGrid columns={2}>
            <TextField
              {...field('partF.commercialName')}
              value={partF.commercialName}
              onChange={(value) =>
                updateSection('partF', { commercialName: value })
              }
              placeholder="Commercial or trading name of the issuer"
              hint={noDtiHint}
            />
            <TextField
              {...field('partF.issuerWebsite')}
              type="url"
              value={partF.issuerWebsite}
              onChange={(value) =>
                updateSection('partF', { issuerWebsite: value })
              }
              placeholder="https://example.com"
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <DateField
              {...field('partF.startingDate')}
              value={partF.startingDate}
              onChange={(value) =>
                updateSection('partF', { startingDate: value })
              }
              hint="The starting date or, if not known at notification, the intended starting date."
            />
            <DateField
              {...field('partF.publicationDate')}
              value={partF.publicationDate}
              onChange={(value) =>
                updateSection('partF', { publicationDate: value })
              }
              hint="Effective or intended publication date of the white paper or of the modified white paper."
            />
          </FieldGrid>

          <MarkdownField
            {...field('partF.otherServices')}
            value={partF.otherServices}
            onChange={(value) =>
              updateSection('partF', { otherServices: value })
            }
            hint="Services of the issuer not covered by Regulation (EU) 2023/1114, with a reference to the Union or national law regulating them. If there are none, say so."
            placeholder="Describe any other services provided by the issuer..."
            rows={3}
          />

          <TextField
            {...field('partF.whitepaperLanguages')}
            value={partF.whitepaperLanguages}
            onChange={(value) =>
              updateSection('partF', { whitepaperLanguages: value })
            }
            placeholder="English"
            hint="The language in which this white paper is drafted. The export is in English only, so enter English; a white paper in another language needs its own file."
          />

          <FieldGrid columns={2}>
            <TextField
              {...field('partF.digitalTokenIdentifier')}
              value={partF.digitalTokenIdentifier}
              onChange={(value) =>
                updateSection('partF', { digitalTokenIdentifier: value })
              }
              placeholder="9-character DTI"
              hint="ISO 24165 DTI of the crypto-asset, where available. Without it, D.2, D.3, F.7 and H.1 are required. Do not enter a ticker here."
            />
            <TextField
              {...field('partF.fungibleGroupIdentifier')}
              value={partF.fungibleGroupIdentifier}
              onChange={(value) =>
                updateSection('partF', { fungibleGroupIdentifier: value })
              }
              placeholder="9-character DTI"
              hint="ISO 24165 DTI of type 3 (functionally fungible group), where available."
            />
          </FieldGrid>

          <BooleanField
            {...field('partF.voluntaryDataFlag')}
            value={partF.voluntaryDataFlag}
            onChange={(value) =>
              updateSection('partF', { voluntaryDataFlag: value })
            }
            yesLabel="Voluntary"
            noLabel="Mandatory"
            hint="Whether this white paper is drawn up voluntarily under Article 4(8) of Regulation (EU) 2023/1114 (Voluntary) or because the regulation requires it (Mandatory)."
          />
          <BooleanField
            {...field('partF.personalDataFlag')}
            value={partF.personalDataFlag}
            onChange={(value) =>
              updateSection('partF', { personalDataFlag: value })
            }
            hint="Whether the white paper contains personal data, for example the names of members of a management body."
          />
          <BooleanField
            {...field('partF.leiEligibility')}
            value={partF.leiEligibility}
            onChange={(value) =>
              updateSection('partF', { leiEligibility: value })
            }
            yesLabel="Eligible"
            noLabel="Not eligible"
            hint="Whether the issuer is eligible for a Legal Entity Identifier."
          />

          <FieldGrid columns={2}>
            <SelectField
              {...field('partF.homeMemberState')}
              value={partF.homeMemberState}
              onChange={(value) =>
                updateSection('partF', {
                  homeMemberState: toMemberStates([value])[0] ?? '',
                })
              }
              options={MEMBER_STATES}
              placeholder="Select Member State"
              hint="Home Member State as defined in Article 3(1), point (33), of Regulation (EU) 2023/1114."
            />
            <MultiSelectField
              {...field('partF.hostMemberStates')}
              value={partF.hostMemberStates}
              onChange={(values) =>
                updateSection('partF', {
                  hostMemberStates: toMemberStates(values),
                })
              }
              options={MEMBER_STATES}
              hint="Host Member States (Article 3(1), point (34)): every Member State where the crypto-asset is offered or admitted to trading other than the home Member State."
            />
          </FieldGrid>
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
