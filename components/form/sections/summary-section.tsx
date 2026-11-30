'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { bindField } from '@/lib/othr/form-binding'
import { STATEMENT_07 } from '@/lib/othr/statements'

import { BooleanField, MarkdownField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

export function SummarySection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { summary } = data
  const isUtility = data.partD.utilityTokenClassification === true

  return (
    <SectionWrapper sectionId="summary">
      <div className="space-y-6">
        <BooleanField
          label="07 Warning in accordance with Article 6(7), second subparagraph"
          fieldId="summary-warningStatement"
          value
          onChange={() => {}}
          required
          fixedText={STATEMENT_07}
          hint="Prescribed text, reproduced exactly as in Implementing Regulation (EU) 2024/2984."
        />

        <MarkdownField
          {...bindField(getFieldState, 'summary.cryptoAssetCharacteristics')}
          value={summary.cryptoAssetCharacteristics}
          onChange={(value) =>
            updateSection('summary', { cryptoAssetCharacteristics: value })
          }
          hint="A brief, clear and non-technical description of the crypto-asset, including the rights and obligations of the purchaser and how they can be exercised or modified."
          placeholder="Describe the key characteristics of the crypto-asset..."
          rows={5}
        />

        <MarkdownField
          {...bindField(getFieldState, 'summary.utilityTokenInfo')}
          value={summary.utilityTokenInfo}
          onChange={(value) =>
            updateSection('summary', { utilityTokenInfo: value })
          }
          hint={
            isUtility
              ? 'Quality and quantity of the goods or services the utility tokens give access to, and restrictions on transferability.'
              : 'The ITS limits this field to utility tokens (D.6). ESMA’s validation nevertheless expects it in every white paper; if you leave it empty, the export lists a warning.'
          }
          placeholder="Information about the goods or services the utility tokens give access to..."
          rows={4}
        />

        <MarkdownField
          {...bindField(getFieldState, 'summary.keyOfferInfo')}
          value={summary.keyOfferInfo}
          onChange={(value) =>
            updateSection('summary', { keyOfferInfo: value })
          }
          hint="A brief, non-technical description of the offer or the admission to trading: amount, subscription goals, issue price, fees, number of crypto-assets, prospective holders, phases, the CASP placing the crypto-assets and the trading platform, where applicable."
          placeholder="Summarise the key information about the offer or admission to trading..."
          rows={4}
        />
      </div>
    </SectionWrapper>
  )
}
