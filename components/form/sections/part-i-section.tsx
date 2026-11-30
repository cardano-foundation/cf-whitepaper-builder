'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { bindField } from '@/lib/othr/form-binding'
import type { PartI } from '@/lib/types/whitepaper'

import { MarkdownField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

const RISK_FIELDS: { key: keyof PartI; hint: string; placeholder: string }[] = [
  {
    key: 'offerRelatedRisks',
    hint: 'Risks associated with the offer to the public or the admission to trading.',
    placeholder: 'Describe risks related to the offer...',
  },
  {
    key: 'issuerRelatedRisks',
    hint: 'Risks associated with the issuer, if different from the offeror or person seeking admission to trading.',
    placeholder: 'Describe risks related to the issuer...',
  },
  {
    key: 'tokenRelatedRisks',
    hint: 'Risks associated with the crypto-assets.',
    placeholder: 'Describe risks related to the crypto-assets...',
  },
  {
    key: 'projectImplementationRisks',
    hint: 'Risks associated with the implementation of the project.',
    placeholder: 'Describe risks related to project implementation...',
  },
  {
    key: 'technologyRelatedRisks',
    hint: 'Risks associated with the technology used.',
    placeholder: 'Describe risks related to the technology...',
  },
  {
    key: 'mitigationMeasures',
    hint: 'Mitigation measures for the technology risks, if any.',
    placeholder: 'Describe the mitigation measures...',
  },
]

export function PartISection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partI } = data

  return (
    <SectionWrapper sectionId="partI">
      <div className="space-y-6">
        {RISK_FIELDS.map(({ key, hint, placeholder }) => (
          <MarkdownField
            key={key}
            {...bindField(getFieldState, `partI.${key}`)}
            value={partI[key]}
            onChange={(value) => updateSection('partI', { [key]: value })}
            hint={hint}
            placeholder={placeholder}
            rows={5}
          />
        ))}
      </div>
    </SectionWrapper>
  )
}
