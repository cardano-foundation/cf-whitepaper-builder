'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'

import { BooleanField, TextBlockField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

const WARNING_STATEMENT = `Warning

This summary should be read as an introduction to the crypto-asset white paper.

The prospective holder should base any decision to purchase this crypto-asset on the content of the crypto-asset white paper as a whole and not on the summary alone.

The offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.

This crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.`

export function SummarySection() {
  const { data, updateSection } = useWhitepaper()
  const { summary } = data

  const handleUpdate = (field: keyof typeof summary, value: unknown) => {
    updateSection('summary', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="summary">
      <div className="space-y-6">
        <BooleanField
          label="07 Warning (Article 6(7))"
          fieldId="warningStatement"
          value={summary.warningStatement}
          onChange={(value) => handleUpdate('warningStatement', value)}
          required
          fixedText={WARNING_STATEMENT}
        />

        <TextBlockField
          label="08 Characteristics of the crypto-asset"
          fieldId="cryptoAssetCharacteristics"
          value={summary.cryptoAssetCharacteristics}
          onChange={(value) =>
            handleUpdate('cryptoAssetCharacteristics', value)
          }
          required
          placeholder="Describe the key characteristics of the crypto-asset..."
          rows={5}
        />

        <TextBlockField
          label="09 Further information about utility tokens"
          fieldId="utilityTokenInfo"
          value={summary.utilityTokenInfo}
          onChange={(value) => handleUpdate('utilityTokenInfo', value)}
          placeholder="If applicable, provide further information about utility token features..."
          rows={4}
        />

        <TextBlockField
          label="10 Key information about the offer to the public or admission to trading"
          fieldId="keyOfferInfo"
          value={summary.keyOfferInfo}
          onChange={(value) => handleUpdate('keyOfferInfo', value)}
          required
          placeholder="Summarize key information about the public offer or admission to trading..."
          rows={4}
        />
      </div>
    </SectionWrapper>
  )
}
