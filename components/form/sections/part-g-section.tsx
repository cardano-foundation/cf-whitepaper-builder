'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { appliesField, bindField } from '@/lib/othr/form-binding'

import { BooleanField, MarkdownField, NumberField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartGSection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partG } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const d6 = data.partD.utilityTokenClassification
  const mismatch =
    d6 !== null &&
    partG.utilityTokenClassification !== null &&
    d6 !== partG.utilityTokenClassification

  return (
    <SectionWrapper sectionId="partG">
      <div className="space-y-8">
        <MarkdownField
          {...field('partG.purchaserRightsObligations')}
          value={partG.purchaserRightsObligations}
          onChange={(value) =>
            updateSection('partG', { purchaserRightsObligations: value })
          }
          placeholder="Describe the rights and obligations of purchasers..."
          rows={4}
        />

        <MarkdownField
          {...field('partG.exerciseOfRights')}
          value={partG.exerciseOfRights}
          onChange={(value) =>
            updateSection('partG', { exerciseOfRights: value })
          }
          hint="Procedure and conditions for the exercise of rights."
          placeholder="Explain how rights and obligations are exercised..."
          rows={4}
        />

        <MarkdownField
          {...field('partG.modificationConditions')}
          value={partG.modificationConditions}
          onChange={(value) =>
            updateSection('partG', { modificationConditions: value })
          }
          placeholder="Conditions under which rights and obligations may be modified..."
          rows={4}
        />

        <MarkdownField
          {...field('partG.futurePublicOffers')}
          value={partG.futurePublicOffers}
          onChange={(value) =>
            updateSection('partG', { futurePublicOffers: value })
          }
          hint="Where applicable, future offers to the public of crypto-assets by the issuer. If none are planned, say so."
          placeholder="Information about future public offers..."
          rows={3}
        />

        <NumberField
          {...field('partG.issuerRetainedTokens')}
          value={partG.issuerRetainedTokens}
          onChange={(value) =>
            updateSection('partG', { issuerRetainedTokens: value })
          }
          integer
          hint="Where applicable, the number of crypto-assets retained by the issuer."
          placeholder="Number of crypto-assets"
        />

        <Subsection title="Utility tokens">
          <BooleanField
            {...field('partG.utilityTokenClassification')}
            value={partG.utilityTokenClassification}
            onChange={(value) =>
              updateSection('partG', { utilityTokenClassification: value })
            }
            hint={
              mismatch
                ? 'Check this answer: it differs from D.6 Utility token classification in Part D.'
                : 'Whether the offer to the public or the admission to trading concerns utility tokens. Normally the same answer as D.6.'
            }
          />
          {appliesField(getFieldState, 'partG.keyFeaturesUtility') && (
            <>
              <MarkdownField
                {...field('partG.keyFeaturesUtility')}
                value={partG.keyFeaturesUtility}
                onChange={(value) =>
                  updateSection('partG', { keyFeaturesUtility: value })
                }
                hint="Quality and quantity of the goods or services the utility tokens give access to."
                placeholder="Key features of the goods or services..."
                rows={3}
              />
              <MarkdownField
                {...field('partG.utilityTokenRedemption')}
                value={partG.utilityTokenRedemption}
                onChange={(value) =>
                  updateSection('partG', { utilityTokenRedemption: value })
                }
                hint="How the utility tokens can be redeemed for the goods or services."
                placeholder="How utility tokens can be redeemed..."
                rows={3}
              />
            </>
          )}
        </Subsection>

        <Subsection title="Trading">
          <BooleanField
            {...field(
              'partG.nonTradingRequest',
              'G.9 Non-trading request: is admission to trading sought?'
            )}
            value={partG.nonTradingRequest}
            onChange={(value) =>
              updateSection('partG', { nonTradingRequest: value })
            }
            yesLabel="Sought"
            noLabel="Not sought"
            hint="ITS: whether an admission to trading is sought (true = sought, false = not sought). If not sought, describe in G.10 how and where the crypto-assets can be bought or sold after the offer."
          />
          {appliesField(getFieldState, 'partG.purchaseSaleModalities') && (
            <MarkdownField
              {...field('partG.purchaseSaleModalities')}
              value={partG.purchaseSaleModalities}
              onChange={(value) =>
                updateSection('partG', { purchaseSaleModalities: value })
              }
              placeholder="How and where the crypto-assets can be purchased or sold..."
              rows={3}
            />
          )}
          <MarkdownField
            {...field('partG.transferRestrictions')}
            value={partG.transferRestrictions}
            onChange={(value) =>
              updateSection('partG', { transferRestrictions: value })
            }
            hint="Restrictions on the transferability of the crypto-assets. If there are none, say so."
            placeholder="Describe any transfer restrictions..."
            rows={3}
          />
        </Subsection>

        <Subsection title="Supply adjustment">
          <BooleanField
            {...field('partG.supplyAdjustmentProtocols')}
            value={partG.supplyAdjustmentProtocols}
            onChange={(value) =>
              updateSection('partG', { supplyAdjustmentProtocols: value })
            }
            hint="Whether the crypto-asset has protocols that increase or decrease its supply in response to changes in demand."
          />
          <MarkdownField
            {...field('partG.supplyAdjustmentMechanisms')}
            value={partG.supplyAdjustmentMechanisms}
            onChange={(value) =>
              updateSection('partG', { supplyAdjustmentMechanisms: value })
            }
            hint={
              partG.supplyAdjustmentProtocols === true
                ? 'How the supply adjustment protocols work.'
                : 'The ITS asks for this only when G.12 is Yes. ESMA’s validation nevertheless expects it in every white paper; if you leave it empty, the export lists a warning.'
            }
            placeholder="Describe how supply adjustment works..."
            rows={3}
          />
        </Subsection>

        <Subsection title="Protection and compensation schemes">
          <FieldGrid columns={2}>
            <BooleanField
              {...field('partG.tokenValueProtection')}
              value={partG.tokenValueProtection}
              onChange={(value) =>
                updateSection('partG', { tokenValueProtection: value })
              }
              hint="Whether a scheme protects the value of the crypto-asset."
            />
            <BooleanField
              {...field('partG.compensationSchemes')}
              value={partG.compensationSchemes}
              onChange={(value) =>
                updateSection('partG', { compensationSchemes: value })
              }
              hint="Whether the crypto-asset has a compensation scheme."
            />
          </FieldGrid>
          {appliesField(
            getFieldState,
            'partG.tokenValueProtectionDescription'
          ) && (
            <MarkdownField
              {...field('partG.tokenValueProtectionDescription')}
              value={partG.tokenValueProtectionDescription}
              onChange={(value) =>
                updateSection('partG', {
                  tokenValueProtectionDescription: value,
                })
              }
              placeholder="Describe the value protection schemes..."
              rows={3}
            />
          )}
          {appliesField(
            getFieldState,
            'partG.compensationSchemesDescription'
          ) && (
            <MarkdownField
              {...field('partG.compensationSchemesDescription')}
              value={partG.compensationSchemesDescription}
              onChange={(value) =>
                updateSection('partG', {
                  compensationSchemesDescription: value,
                })
              }
              placeholder="Describe the compensation schemes..."
              rows={3}
            />
          )}
        </Subsection>

        <FieldGrid columns={2}>
          <MarkdownField
            {...field('partG.applicableLaw')}
            value={partG.applicableLaw}
            onChange={(value) =>
              updateSection('partG', { applicableLaw: value })
            }
            hint="The law applicable to the crypto-assets."
            placeholder="Applicable law..."
            rows={3}
          />
          <MarkdownField
            {...field('partG.competentCourt')}
            value={partG.competentCourt}
            onChange={(value) =>
              updateSection('partG', { competentCourt: value })
            }
            placeholder="Competent court..."
            rows={3}
          />
        </FieldGrid>
      </div>
    </SectionWrapper>
  )
}
