'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'

import { BooleanField, MarkdownField, NumberField, TextBlockField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartGSection() {
  const { data, updateSection } = useWhitepaper()
  const { partG } = data

  const handleUpdate = (field: keyof typeof partG, value: unknown) => {
    updateSection('partG', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partG">
      <div className="space-y-8">
        <MarkdownField
          label="G.1 Purchaser rights and obligations"
          fieldId="partG-rights"
          value={partG.purchaserRightsObligations}
          onChange={(value) =>
            handleUpdate('purchaserRightsObligations', value)
          }
          required
          placeholder="Describe the rights and obligations of token purchasers..."
          rows={5}
        />

        <MarkdownField
          label="G.2 Exercise of rights and obligations"
          fieldId="partG-exercise"
          value={partG.exerciseOfRights}
          onChange={(value) => handleUpdate('exerciseOfRights', value)}
          required
          placeholder="Describe how rights and obligations are exercised..."
          rows={4}
        />

        <MarkdownField
          label="G.3 Conditions for modifications of rights and obligations"
          fieldId="partG-modifications"
          value={partG.modificationConditions}
          onChange={(value) => handleUpdate('modificationConditions', value)}
          required
          placeholder="Describe conditions under which rights and obligations may be modified..."
          rows={4}
        />

        <MarkdownField
          label="G.4 Future public offers"
          fieldId="partG-futureOffers"
          value={partG.futurePublicOffers}
          onChange={(value) => handleUpdate('futurePublicOffers', value)}
          placeholder="Describe any planned future public offers..."
          rows={3}
        />

        <NumberField
          label="G.5 Issuer retained other token"
          fieldId="partG-retainedTokens"
          value={partG.issuerRetainedTokens}
          onChange={(value) => handleUpdate('issuerRetainedTokens', value)}
          isInteger
          placeholder="Number of tokens retained by issuer"
        />

        <BooleanField
          label="G.6 Utility token classification"
          fieldId="partG-utilityClassification"
          value={partG.utilityTokenClassification}
          onChange={(value) =>
            handleUpdate('utilityTokenClassification', value)
          }
          hint="Is this token classified as a utility token?"
        />

        {partG.utilityTokenClassification === true && (
          <>
            <MarkdownField
              label="G.7 Key features of goods or services utility tokens"
              fieldId="partG-keyFeatures"
              value={partG.keyFeaturesUtility}
              onChange={(value) => handleUpdate('keyFeaturesUtility', value)}
              placeholder="Key features of goods/services for utility tokens"
              rows={4}
            />
            <TextField
              label="G.8 Utility tokens redemption"
              fieldId="partG-redemption"
              value={partG.utilityTokenRedemption}
              onChange={(value) =>
                handleUpdate('utilityTokenRedemption', value)
              }
              placeholder="Describe how utility tokens can be redeemed"
            />
          </>
        )}

        <BooleanField
          label="G.9 Non-trading request"
          fieldId="partG-nonTrading"
          value={partG.nonTradingRequest}
          onChange={(value) => handleUpdate('nonTradingRequest', value)}
          hint="Has a non-trading request been made?"
        />

        <MarkdownField
          label="G.10 Other tokens purchase or sale modalities"
          fieldId="partG-modalities"
          value={partG.purchaseSaleModalities}
          onChange={(value) => handleUpdate('purchaseSaleModalities', value)}
          placeholder="Describe purchase/sale modalities"
          rows={4}
        />

        <MarkdownField
          label="G.11 Other tokens transfer restrictions"
          fieldId="partG-transferRestrictions"
          value={partG.transferRestrictions}
          onChange={(value) => handleUpdate('transferRestrictions', value)}
          placeholder="Describe any transfer restrictions"
          rows={4}
        />

        <BooleanField
          label="G.12 Supply adjustment protocols"
          fieldId="partG-supplyProtocols"
          value={partG.supplyAdjustmentProtocols}
          onChange={(value) => handleUpdate('supplyAdjustmentProtocols', value)}
          required
          hint="Are there supply adjustment protocols?"
        />

        {partG.supplyAdjustmentProtocols === true && (
          <MarkdownField
            label="G.13 Supply adjustment mechanisms"
            fieldId="partG-supplyMechanisms"
            value={partG.supplyAdjustmentMechanisms}
            onChange={(value) =>
              handleUpdate('supplyAdjustmentMechanisms', value)
            }
            required
            placeholder="Describe supply adjustment mechanisms"
            rows={4}
          />
        )}

        {/* Schemes */}
        <Subsection title="Other token schemes details">
          <BooleanField
            label="G.14 Token value protection schemes"
            fieldId="partG-valueProtection"
            value={partG.tokenValueProtection}
            onChange={(value) => handleUpdate('tokenValueProtection', value)}
            required
            hint="Are there token value protection schemes?"
          />

          {partG.tokenValueProtection === true && (
            <MarkdownField
              label="G.15 Token value protection schemes description"
              fieldId="partG-valueProtectionDesc"
              value={partG.tokenValueProtectionDescription}
              onChange={(value) =>
                handleUpdate('tokenValueProtectionDescription', value)
              }
              required
              placeholder="Describe the value protection schemes..."
              rows={3}
            />
          )}

          <BooleanField
            label="G.16 Compensation schemes"
            fieldId="partG-compensation"
            value={partG.compensationSchemes}
            onChange={(value) => handleUpdate('compensationSchemes', value)}
            required
            hint="Are there compensation schemes?"
          />

          {partG.compensationSchemes === true && (
            <MarkdownField
              label="G.17 Compensation schemes description"
              fieldId="partG-compensationDesc"
              value={partG.compensationSchemesDescription}
              onChange={(value) =>
                handleUpdate('compensationSchemesDescription', value)
              }
              required
              placeholder="Describe the compensation schemes..."
              rows={3}
            />
          )}
        </Subsection>

        <FieldGrid columns={2}>
          <TextBlockField
            label="G.18 Applicable law"
            fieldId="partG-law"
            value={partG.applicableLaw}
            onChange={(value) => handleUpdate('applicableLaw', value)}
            required
            placeholder="Applicable law governing rights and obligations"
            rows={2}
          />
          <TextBlockField
            label="G.19 Competent court"
            fieldId="partG-court"
            value={partG.competentCourt}
            onChange={(value) => handleUpdate('competentCourt', value)}
            required
            placeholder="Competent court for disputes"
            rows={2}
          />
        </FieldGrid>
      </div>
    </SectionWrapper>
  )
}
