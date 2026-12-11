'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { CURRENCY_OPTIONS } from '@/lib/othr/currencies'
import {
  type FieldStateReader,
  appliesField,
  bindField,
  withRecommendation,
} from '@/lib/othr/form-binding'
import { STATEMENT_E15 } from '@/lib/othr/statements'
import {
  PLACEMENT_FORMS,
  PUBLIC_OFFERING_TYPES,
  type PartE,
  type PlacementForm,
  type PublicOfferingType,
  TARGETED_HOLDERS,
  type TargetedHolders,
} from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  LEIField,
  MarkdownField,
  NumberField,
  SelectField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'
import { PartNotUsedNotice } from './part-a-section'

type NumberKey = {
  [K in keyof PartE]: PartE[K] extends number | null ? K : never
}[keyof PartE]
type StringKey = {
  [K in keyof PartE]: PartE[K] extends string ? K : never
}[keyof PartE]

/** E.3, E.4, E.5, E.10: amount in currency, or amount in units with a DTI. */
function AmountGroup({
  title,
  hint,
  partE,
  keys,
  getFieldState,
  onChange,
}: {
  title: string
  hint: string
  partE: PartE
  keys: {
    amount: NumberKey
    currency: StringKey
    units: NumberKey
    dti: StringKey
  }
  getFieldState: FieldStateReader
  onChange: (payload: Partial<PartE>) => void
}) {
  const amount = bindField(
    getFieldState,
    `partE.${keys.amount}`,
    'Amount in an official currency'
  )
  return (
    <Subsection title={title}>
      <p className="text-body-sm text-muted-foreground">{hint}</p>
      <FieldGrid columns={2}>
        <NumberField
          {...amount}
          value={partE[keys.amount]}
          onChange={(value) => onChange({ [keys.amount]: value })}
          hint={withRecommendation(getFieldState, `partE.${keys.amount}`)}
          maxFractionDigits={3}
          placeholder="Amount"
        />
        <SelectField
          label="Currency"
          fieldId={`partE-${keys.currency}`}
          value={partE[keys.currency]}
          onChange={(value) => onChange({ [keys.currency]: value })}
          options={CURRENCY_OPTIONS}
          required={partE[keys.amount] !== null}
          placeholder="Select currency"
          clearable
        />
      </FieldGrid>
      <FieldGrid columns={2}>
        <NumberField
          {...bindField(
            getFieldState,
            `partE.${keys.units}`,
            'Amount in units of another crypto-asset'
          )}
          value={partE[keys.units]}
          onChange={(value) => onChange({ [keys.units]: value })}
          placeholder="Number of units"
        />
        <TextField
          {...bindField(
            getFieldState,
            `partE.${keys.dti}`,
            'Digital token identifier of that crypto-asset'
          )}
          value={partE[keys.dti]}
          onChange={(value) => onChange({ [keys.dti]: value })}
          placeholder="9-character DTI"
          hint="ISO 24165 DTI. Units and DTI are reported together."
        />
      </FieldGrid>
    </Subsection>
  )
}

export function PartESection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partE } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const update = (payload: Partial<PartE>) => updateSection('partE', payload)
  const recommended = (key: string, hint?: string) =>
    withRecommendation(getFieldState, key, hint)

  const isOffer = appliesField(getFieldState, 'partE.issuePrice')
  const hasType = partE.publicOfferingType !== ''

  return (
    <SectionWrapper sectionId="partE">
      <div className="space-y-8">
        <SelectField
          {...field('partE.publicOfferingType')}
          value={partE.publicOfferingType}
          onChange={(value) =>
            update({ publicOfferingType: value as PublicOfferingType | '' })
          }
          options={PUBLIC_OFFERING_TYPES}
          placeholder="Select offer to the public or admission to trading"
          hint="The ITS allows one value. For an offer to the public that also seeks admission to trading, choose 'Offer to the public', answer G.9 with 'sought' and describe the trading platform in E.33 to E.36."
        />

        <MarkdownField
          {...field('partE.reasonsForOffer')}
          value={partE.reasonsForOffer}
          onChange={(value) => update({ reasonsForOffer: value })}
          hint="Including the planned use of the funds or other crypto-assets collected."
          placeholder="Explain the reasons for the offer or for seeking admission to trading..."
          rows={4}
        />

        {!hasType && (
          <PartNotUsedNotice>
            Choose E.1 to show the fields for an offer to the public or for an
            admission to trading.
          </PartNotUsedNotice>
        )}

        {isOffer && (
          <>
            <AmountGroup
              title="E.3 Fundraising target"
              hint={
                recommended(
                  'partE.fundraisingTargetCurrency',
                  'Where applicable, the amount the offer intends to raise.'
                ) ?? ''
              }
              partE={partE}
              keys={{
                amount: 'fundraisingTargetCurrency',
                currency: 'fundraisingTargetCurrencyCode',
                units: 'fundraisingTargetUnits',
                dti: 'fundraisingTargetTokenId',
              }}
              getFieldState={getFieldState}
              onChange={update}
            />
            <AmountGroup
              title="E.4 Minimum subscription goals"
              hint="Where applicable, the minimum target subscription goal."
              partE={partE}
              keys={{
                amount: 'minSubscriptionCurrency',
                currency: 'minSubscriptionCurrencyCode',
                units: 'minSubscriptionUnits',
                dti: 'minSubscriptionTokenId',
              }}
              getFieldState={getFieldState}
              onChange={update}
            />
            <AmountGroup
              title="E.5 Maximum subscription goals"
              hint="Where applicable, any maximum target subscription goal."
              partE={partE}
              keys={{
                amount: 'maxSubscriptionCurrency',
                currency: 'maxSubscriptionCurrencyCode',
                units: 'maxSubscriptionUnits',
                dti: 'maxSubscriptionTokenId',
              }}
              getFieldState={getFieldState}
              onChange={update}
            />

            <BooleanField
              {...field('partE.oversubscriptionAcceptance')}
              value={partE.oversubscriptionAcceptance}
              onChange={(value) =>
                update({ oversubscriptionAcceptance: value })
              }
              hint={recommended(
                'partE.oversubscriptionAcceptance',
                'Whether oversubscriptions are accepted.'
              )}
            />
            {appliesField(
              getFieldState,
              'partE.oversubscriptionAllocation'
            ) && (
              <MarkdownField
                {...field('partE.oversubscriptionAllocation')}
                value={partE.oversubscriptionAllocation}
                onChange={(value) =>
                  update({ oversubscriptionAllocation: value })
                }
                placeholder="Describe how oversubscriptions are allocated..."
                rows={3}
              />
            )}

            <Subsection title="E.8 and E.9 Issue price">
              <FieldGrid columns={3}>
                <NumberField
                  {...field('partE.issuePrice')}
                  value={partE.issuePrice}
                  onChange={(value) => update({ issuePrice: value })}
                  maxFractionDigits={3}
                  placeholder="Price"
                />
                <SelectField
                  {...field(
                    'partE.issuePriceCurrency',
                    'E.9 Official currency'
                  )}
                  value={partE.issuePriceCurrency}
                  onChange={(value) => update({ issuePriceCurrency: value })}
                  options={CURRENCY_OPTIONS}
                  placeholder="Select currency"
                  clearable
                />
                <TextField
                  {...field(
                    'partE.issuePriceOtherToken',
                    'E.9 or other crypto-asset (DTI)'
                  )}
                  value={partE.issuePriceOtherToken}
                  onChange={(value) => update({ issuePriceOtherToken: value })}
                  placeholder="9-character DTI"
                  hint="When the price is set in another crypto-asset instead of a currency."
                />
              </FieldGrid>
            </Subsection>

            <AmountGroup
              title="E.10 Subscription fee"
              hint={
                recommended(
                  'partE.subscriptionFeeCurrency',
                  'Any applicable subscription fee.'
                ) ?? ''
              }
              partE={partE}
              keys={{
                amount: 'subscriptionFeeCurrency',
                currency: 'subscriptionFeeCurrencyCode',
                units: 'subscriptionFeeUnits',
                dti: 'subscriptionFeeTokenId',
              }}
              getFieldState={getFieldState}
              onChange={update}
            />

            <MarkdownField
              {...field('partE.priceMethod')}
              value={partE.priceMethod}
              onChange={(value) => update({ priceMethod: value })}
              placeholder="Explain how the offer price is determined..."
              rows={3}
            />
          </>
        )}

        <NumberField
          {...field('partE.totalOfferedTokens')}
          value={partE.totalOfferedTokens}
          onChange={(value) => update({ totalOfferedTokens: value })}
          integer
          hint="Where applicable, the total number of crypto-assets to be offered or admitted to trading."
          placeholder="Number of crypto-assets"
        />

        <FieldGrid columns={2}>
          <SelectField
            {...field('partE.targetedHolders')}
            value={partE.targetedHolders}
            onChange={(value) =>
              update({ targetedHolders: value as TargetedHolders | '' })
            }
            options={TARGETED_HOLDERS}
            placeholder="Select targeted holders"
            clearable
          />
          <MarkdownField
            {...field('partE.holderRestrictions')}
            value={partE.holderRestrictions}
            onChange={(value) => update({ holderRestrictions: value })}
            hint="Any restriction on the type of holders."
            placeholder="Describe restrictions on holders..."
            rows={3}
          />
        </FieldGrid>

        {isOffer && (
          <>
            <BooleanField
              label="E.15 Reimbursement notice"
              fieldId="partE-reimbursementNotice"
              value
              onChange={() => {}}
              required
              fixedText={STATEMENT_E15}
              hint="Prescribed text, included for every offer to the public."
            />

            <FieldGrid columns={2}>
              <MarkdownField
                {...field('partE.refundMechanism')}
                value={partE.refundMechanism}
                onChange={(value) => update({ refundMechanism: value })}
                placeholder="Describe the refund mechanism..."
                rows={3}
              />
              <MarkdownField
                {...field('partE.refundTimeline')}
                value={partE.refundTimeline}
                onChange={(value) => update({ refundTimeline: value })}
                hint="When the refunds are expected to be completed."
                placeholder="Expected refund timeline..."
                rows={3}
              />
            </FieldGrid>

            <MarkdownField
              {...field('partE.offerPhases')}
              value={partE.offerPhases}
              onChange={(value) => update({ offerPhases: value })}
              hint={recommended('partE.offerPhases')}
              placeholder="Describe the phases of the offer..."
              rows={3}
            />

            <MarkdownField
              {...field('partE.earlyPurchaseDiscount')}
              value={partE.earlyPurchaseDiscount}
              onChange={(value) => update({ earlyPurchaseDiscount: value })}
              hint={recommended(
                'partE.earlyPurchaseDiscount',
                'Discounted prices for early purchasers, why prices differ and the impact on other investors.'
              )}
              placeholder="Describe any early purchase discounts..."
              rows={3}
            />

            <BooleanField
              {...field('partE.timeLimitedOffer')}
              value={partE.timeLimitedOffer}
              onChange={(value) => update({ timeLimitedOffer: value })}
              hint={recommended(
                'partE.timeLimitedOffer',
                'Whether the offer is time-limited.'
              )}
            />
            {appliesField(getFieldState, 'partE.subscriptionPeriodStart') && (
              <FieldGrid columns={2}>
                <DateField
                  {...field('partE.subscriptionPeriodStart')}
                  value={partE.subscriptionPeriodStart}
                  onChange={(value) =>
                    update({ subscriptionPeriodStart: value })
                  }
                  hint={recommended('partE.subscriptionPeriodStart')}
                />
                <DateField
                  {...field('partE.subscriptionPeriodEnd')}
                  value={partE.subscriptionPeriodEnd}
                  onChange={(value) => update({ subscriptionPeriodEnd: value })}
                  min={partE.subscriptionPeriodStart || undefined}
                  hint={recommended(
                    'partE.subscriptionPeriodEnd',
                    'Must be after the beginning (E.21).'
                  )}
                />
              </FieldGrid>
            )}

            <MarkdownField
              {...field('partE.safeguardingArrangements')}
              value={partE.safeguardingArrangements}
              onChange={(value) => update({ safeguardingArrangements: value })}
              hint={recommended(
                'partE.safeguardingArrangements',
                'Arrangements to safeguard funds or crypto-assets (Article 10 of Regulation (EU) 2023/1114) during a time-limited offer or the withdrawal period.'
              )}
              placeholder="Describe the safeguarding arrangements..."
              rows={3}
            />

            <FieldGrid columns={2}>
              <MarkdownField
                {...field('partE.paymentMethods')}
                value={partE.paymentMethods}
                onChange={(value) => update({ paymentMethods: value })}
                placeholder="Accepted payment methods..."
                rows={3}
              />
              <MarkdownField
                {...field('partE.reimbursementMethods')}
                value={partE.reimbursementMethods}
                onChange={(value) => update({ reimbursementMethods: value })}
                hint="How value is transferred to purchasers entitled to reimbursement."
                placeholder="Reimbursement methods..."
                rows={3}
              />
            </FieldGrid>

            <MarkdownField
              {...field('partE.rightOfWithdrawal')}
              value={partE.rightOfWithdrawal}
              onChange={(value) => update({ rightOfWithdrawal: value })}
              hint={recommended(
                'partE.rightOfWithdrawal',
                'The right of withdrawal under Article 13 of Regulation (EU) 2023/1114.'
              )}
              placeholder="Describe the right of withdrawal..."
              rows={3}
            />

            <FieldGrid columns={2}>
              <MarkdownField
                {...field('partE.transferOfTokens')}
                value={partE.transferOfTokens}
                onChange={(value) => update({ transferOfTokens: value })}
                placeholder="How purchased crypto-assets are transferred to holders..."
                rows={3}
              />
              <TextField
                {...field('partE.transferSchedule')}
                value={partE.transferSchedule}
                onChange={(value) => update({ transferSchedule: value })}
                placeholder="e.g. 2027-03-31"
                hint="The ITS asks for a date (YYYY-MM-DD); the taxonomy accepts text, so you may describe the schedule."
              />
            </FieldGrid>

            <MarkdownField
              {...field('partE.purchaserRequirements')}
              value={partE.purchaserRequirements}
              onChange={(value) => update({ purchaserRequirements: value })}
              placeholder="Technical requirements for purchasers to hold the crypto-assets..."
              rows={3}
            />

            <Subsection title="Crypto-asset service provider placing the crypto-assets">
              <FieldGrid columns={2}>
                <TextField
                  {...field('partE.caspName')}
                  value={partE.caspName}
                  onChange={(value) => update({ caspName: value })}
                  placeholder="Name of the CASP"
                />
                <LEIField
                  {...field('partE.caspIdentifier')}
                  value={partE.caspIdentifier}
                  onChange={(value) => update({ caspIdentifier: value })}
                  hint="LEI of the CASP in charge of placing the crypto-assets."
                />
              </FieldGrid>
              <SelectField
                {...field('partE.placementForm')}
                value={partE.placementForm}
                onChange={(value) =>
                  update({ placementForm: value as PlacementForm | '' })
                }
                options={PLACEMENT_FORMS}
                placeholder="Select placement form"
                clearable
              />
            </Subsection>
          </>
        )}

        {hasType && (
          <Subsection title="Trading platforms">
            <p className="text-body-sm text-muted-foreground">
              Required for an admission to trading; optional for an offer to the
              public that also seeks admission to trading.
            </p>
            <FieldGrid columns={2}>
              <TextField
                {...field('partE.tradingPlatformName')}
                value={partE.tradingPlatformName}
                onChange={(value) => update({ tradingPlatformName: value })}
                placeholder="Trading platform name"
              />
              <TextField
                {...field('partE.tradingPlatformMIC')}
                value={partE.tradingPlatformMIC}
                onChange={(value) => update({ tradingPlatformMIC: value })}
                placeholder="e.g. XEXA"
                hint="Segment MIC (ISO 10383), 4 letters or digits."
              />
            </FieldGrid>
            <MarkdownField
              {...field('partE.tradingPlatformAccess')}
              value={partE.tradingPlatformAccess}
              onChange={(value) => update({ tradingPlatformAccess: value })}
              hint={recommended(
                'partE.tradingPlatformAccess',
                'How investors can access the trading platforms.'
              )}
              placeholder="How investors can access the platform..."
              rows={3}
            />
            <MarkdownField
              {...field('partE.involvedCosts')}
              value={partE.involvedCosts}
              onChange={(value) => update({ involvedCosts: value })}
              hint={recommended(
                'partE.involvedCosts',
                'Costs for investors to access the trading platforms.'
              )}
              placeholder="Costs involved in accessing the platform..."
              rows={3}
            />
          </Subsection>
        )}

        <MarkdownField
          {...field('partE.offerExpenses')}
          value={partE.offerExpenses}
          onChange={(value) => update({ offerExpenses: value })}
          hint="Expenses related to the offer, in an official currency or other crypto-assets; use a table for several types."
          placeholder="Describe the offer expenses..."
          rows={3}
        />

        <MarkdownField
          {...field('partE.conflictsOfInterest')}
          value={partE.conflictsOfInterest}
          onChange={(value) => update({ conflictsOfInterest: value })}
          hint="Potential conflicts of interest of the persons involved in the offer or admission to trading."
          placeholder="Describe potential conflicts of interest..."
          rows={3}
        />

        <FieldGrid columns={2}>
          <MarkdownField
            {...field('partE.applicableLaw')}
            value={partE.applicableLaw}
            onChange={(value) => update({ applicableLaw: value })}
            hint="The law applicable to the offer to the public."
            placeholder="Applicable law..."
            rows={3}
          />
          <MarkdownField
            {...field('partE.competentCourt')}
            value={partE.competentCourt}
            onChange={(value) => update({ competentCourt: value })}
            placeholder="Competent court..."
            rows={3}
          />
        </FieldGrid>
      </div>
    </SectionWrapper>
  )
}
