'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'

import { TextBlockField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

export function PartISection() {
  const { data, updateSection } = useWhitepaper()
  const { partI } = data

  const handleUpdate = (field: keyof typeof partI, value: unknown) => {
    updateSection('partI', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partI">
      <div className="space-y-6">
        <TextBlockField
          label="I.1 Offer-related risks"
          fieldId="partI-offerRisks"
          value={partI.offerRelatedRisks}
          onChange={(value) => handleUpdate('offerRelatedRisks', value)}
          required
          placeholder="Describe risks related to the offer..."
          rows={5}
        />

        <TextBlockField
          label="I.2 Issuer-related risks"
          fieldId="partI-issuerRisks"
          value={partI.issuerRelatedRisks}
          onChange={(value) => handleUpdate('issuerRelatedRisks', value)}
          required
          placeholder="Describe risks related to the issuer..."
          rows={5}
        />

        <TextBlockField
          label="I.3 Other tokens-related risks"
          fieldId="partI-tokenRisks"
          value={partI.tokenRelatedRisks}
          onChange={(value) => handleUpdate('tokenRelatedRisks', value)}
          required
          placeholder="Describe risks related to the token itself..."
          rows={5}
        />

        <TextBlockField
          label="I.4 Project implementation-related risks"
          fieldId="partI-projectRisks"
          value={partI.projectImplementationRisks}
          onChange={(value) =>
            handleUpdate('projectImplementationRisks', value)
          }
          required
          placeholder="Describe risks related to project implementation..."
          rows={5}
        />

        <TextBlockField
          label="I.5 Technology-related risks"
          fieldId="partI-techRisks"
          value={partI.technologyRelatedRisks}
          onChange={(value) => handleUpdate('technologyRelatedRisks', value)}
          required
          placeholder="Describe technology-related risks..."
          rows={5}
        />

        <TextBlockField
          label="I.6 Mitigation measures"
          fieldId="partI-mitigation"
          value={partI.mitigationMeasures}
          onChange={(value) => handleUpdate('mitigationMeasures', value)}
          required
          placeholder="Describe measures to mitigate the risks described above..."
          rows={5}
        />
      </div>
    </SectionWrapper>
  )
}
