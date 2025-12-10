'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  EU_COUNTRIES,
  SUBMISSION_TYPES,
  WHITEPAPER_TYPES,
} from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  SelectField,
  TextBlockField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartFSection() {
  const { data, updateSection } = useWhitepaper()
  const { partF } = data

  const handleUpdate = (field: keyof typeof partF, value: unknown) => {
    updateSection('partF', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partF">
      <div className="space-y-8">
        <TextField
          label="F.1 Crypto-asset type"
          fieldId="partF-type"
          value={partF.cryptoAssetType}
          onChange={(value) => handleUpdate('cryptoAssetType', value)}
          required
          placeholder="Type of crypto-asset"
        />

        <TextBlockField
          label="F.2 Other token functionality"
          fieldId="partF-functionality"
          value={partF.tokenFunctionality}
          onChange={(value) => handleUpdate('tokenFunctionality', value)}
          required
          placeholder="Describe the token's functionality..."
          rows={4}
        />

        <TextBlockField
          label="F.3 Planned application of functionalities"
          fieldId="partF-plannedFunctionalities"
          value={partF.plannedFunctionalities}
          onChange={(value) => handleUpdate('plannedFunctionalities', value)}
          placeholder="Describe planned applications of the token's functionalities..."
          rows={4}
        />

        {/* Classification data */}
        <Subsection title="Classification data for the register">
          <FieldGrid columns={2}>
            <SelectField
              label="F.4 Type of crypto-asset white paper"
              fieldId="partF-whitepaperType"
              value={partF.whitepaperType}
              onChange={(value) => handleUpdate('whitepaperType', value)}
              options={WHITEPAPER_TYPES}
              required
            />
            <SelectField
              label="F.5 Type of submission"
              fieldId="partF-submissionType"
              value={partF.submissionType}
              onChange={(value) => handleUpdate('submissionType', value)}
              options={SUBMISSION_TYPES}
              placeholder="Select submission type"
            />
          </FieldGrid>

          <TextBlockField
            label="F.6 Other token characteristics"
            fieldId="partF-characteristics"
            value={partF.tokenCharacteristics}
            onChange={(value) => handleUpdate('tokenCharacteristics', value)}
            required
            placeholder="Describe additional token characteristics..."
            rows={3}
          />

          <FieldGrid columns={2}>
            <TextField
              label="F.7 Commercial name or trading name"
              fieldId="partF-commercialName"
              value={partF.commercialName}
              onChange={(value) => handleUpdate('commercialName', value)}
              required
              placeholder="Commercial/trading name"
            />
            <TextField
              label="F.8 Website of the issuer"
              fieldId="partF-website"
              value={partF.issuerWebsite}
              onChange={(value) => handleUpdate('issuerWebsite', value)}
              required
              type="url"
              placeholder="https://..."
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <DateField
              label="F.9 Starting date of offer to the public or admission to trading"
              fieldId="partF-startDate"
              value={partF.startingDate}
              onChange={(value) => handleUpdate('startingDate', value)}
              required
            />
            <DateField
              label="F.10 Publication date"
              fieldId="partF-pubDate"
              value={partF.publicationDate}
              onChange={(value) => handleUpdate('publicationDate', value)}
              required
            />
          </FieldGrid>

          <TextBlockField
            label="F.11 Any other services provided by the issuer"
            fieldId="partF-otherServices"
            value={partF.otherServices}
            onChange={(value) => handleUpdate('otherServices', value)}
            placeholder="Describe other services..."
            rows={3}
          />

          <TextField
            label="F.12 Language or languages of white paper"
            fieldId="partF-languages"
            value={partF.whitepaperLanguages}
            onChange={(value) => handleUpdate('whitepaperLanguages', value)}
            required
            placeholder="e.g., English, German"
          />

          <FieldGrid columns={2}>
            <TextField
              label="F.13 Digital token identifier code"
              fieldId="partF-dti"
              value={partF.digitalTokenIdentifier}
              onChange={(value) =>
                handleUpdate('digitalTokenIdentifier', value)
              }
              placeholder="Token identifier"
            />
            <TextField
              label="F.14 Functionally fungible group digital token identifier"
              fieldId="partF-ffgDti"
              value={partF.fungibleGroupIdentifier}
              onChange={(value) =>
                handleUpdate('fungibleGroupIdentifier', value)
              }
              placeholder="Group identifier (if applicable)"
            />
          </FieldGrid>

          <FieldGrid columns={3}>
            <BooleanField
              label="F.15 Voluntary data flag"
              fieldId="partF-voluntaryData"
              value={partF.voluntaryDataFlag}
              onChange={(value) => handleUpdate('voluntaryDataFlag', value)}
            />
            <BooleanField
              label="F.16 Personal data flag"
              fieldId="partF-personalData"
              value={partF.personalDataFlag}
              onChange={(value) => handleUpdate('personalDataFlag', value)}
            />
            <BooleanField
              label="F.17 LEI eligibility"
              fieldId="partF-leiEligibility"
              value={partF.leiEligibility}
              onChange={(value) => handleUpdate('leiEligibility', value)}
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <SelectField
              label="F.18 Home member state"
              fieldId="partF-homeState"
              value={partF.homeMemberState}
              onChange={(value) => handleUpdate('homeMemberState', value)}
              options={EU_COUNTRIES}
              required
              placeholder="Select home member state"
            />
            <div>
              <SelectField
                label="F.19 Host member states"
                fieldId="partF-hostStates"
                value={partF.hostMemberStates[0] || ''}
                onChange={(value) => handleUpdate('hostMemberStates', [value])}
                options={EU_COUNTRIES}
                placeholder="Select host member states"
                hint="Select the host member state(s) where the white paper will be passported"
              />
            </div>
          </FieldGrid>
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
