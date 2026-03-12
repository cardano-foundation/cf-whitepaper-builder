'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  CURRENCIES,
  PLACEMENT_FORMS,
  PUBLIC_OFFERING_TYPES,
  TARGETED_HOLDERS,
} from '@/lib/types/whitepaper'

import {
  BooleanField,
  DateField,
  LEIField,
  MarkdownField,
  NumberField,
  SelectField,
  TextBlockField,
  TextField,
} from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartESection() {
  const { data, updateSection } = useWhitepaper()
  const { partE } = data

  const handleUpdate = (field: keyof typeof partE, value: unknown) => {
    updateSection('partE', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partE">
      <div className="space-y-8">
        <SelectField
          label="E.1 Public offering or admission to trading"
          fieldId="partE-offeringType"
          value={partE.publicOfferingType}
          onChange={(value) => handleUpdate('publicOfferingType', value)}
          options={PUBLIC_OFFERING_TYPES}
          required
          placeholder="Select type"
        />

        <MarkdownField
          label="E.2 Reasons for public offer or admission to trading"
          fieldId="partE-reasons"
          value={partE.reasonsForOffer}
          onChange={(value) => handleUpdate('reasonsForOffer', value)}
          required
          placeholder="Explain the reasons for the public offer or seeking admission to trading..."
          rows={4}
        />

        {/* Fundraising target */}
        <Subsection title="E.3 Fundraising target">
          <FieldGrid columns={2}>
            <NumberField
              label="Target expressed in currency"
              fieldId="partE-targetCurrency"
              value={partE.fundraisingTargetCurrency}
              onChange={(value) =>
                handleUpdate('fundraisingTargetCurrency', value)
              }
              placeholder="Amount"
            />
            <SelectField
              label="Currency"
              fieldId="partE-targetCurrencyCode"
              value={partE.fundraisingTargetCurrencyCode}
              onChange={(value) =>
                handleUpdate('fundraisingTargetCurrencyCode', value)
              }
              options={CURRENCIES}
            />
          </FieldGrid>
          <FieldGrid columns={2}>
            <NumberField
              label="Target expressed in units"
              fieldId="partE-targetUnits"
              value={partE.fundraisingTargetUnits}
              onChange={(value) =>
                handleUpdate('fundraisingTargetUnits', value)
              }
              placeholder="Number of units"
            />
            <TextField
              label="Target expressed in digital token identifier"
              fieldId="partE-targetTokenId"
              value={partE.fundraisingTargetTokenId}
              onChange={(value) =>
                handleUpdate('fundraisingTargetTokenId', value)
              }
              placeholder="Token identifier"
            />
          </FieldGrid>
        </Subsection>

        {/* Minimum subscription */}
        <Subsection title="E.4 Minimum subscription goals">
          <FieldGrid columns={2}>
            <NumberField
              label="Goals expressed in currency"
              fieldId="partE-minCurrency"
              value={partE.minSubscriptionCurrency}
              onChange={(value) =>
                handleUpdate('minSubscriptionCurrency', value)
              }
              placeholder="Amount"
            />
            <SelectField
              label="Currency"
              fieldId="partE-minCurrencyCode"
              value={partE.minSubscriptionCurrencyCode}
              onChange={(value) =>
                handleUpdate('minSubscriptionCurrencyCode', value)
              }
              options={CURRENCIES}
            />
          </FieldGrid>
          <FieldGrid columns={2}>
            <NumberField
              label="Goals expressed in units"
              fieldId="partE-minUnits"
              value={partE.minSubscriptionUnits}
              onChange={(value) => handleUpdate('minSubscriptionUnits', value)}
              placeholder="Number of units"
            />
            <TextField
              label="Goals expressed in digital token identifier"
              fieldId="partE-minTokenId"
              value={partE.minSubscriptionTokenId}
              onChange={(value) =>
                handleUpdate('minSubscriptionTokenId', value)
              }
              placeholder="Token identifier"
            />
          </FieldGrid>
        </Subsection>

        {/* Maximum subscription */}
        <Subsection title="E.5 Maximum subscription goals">
          <FieldGrid columns={2}>
            <NumberField
              label="Goals expressed in currency"
              fieldId="partE-maxCurrency"
              value={partE.maxSubscriptionCurrency}
              onChange={(value) =>
                handleUpdate('maxSubscriptionCurrency', value)
              }
              placeholder="Amount"
            />
            <SelectField
              label="Currency"
              fieldId="partE-maxCurrencyCode"
              value={partE.maxSubscriptionCurrencyCode}
              onChange={(value) =>
                handleUpdate('maxSubscriptionCurrencyCode', value)
              }
              options={CURRENCIES}
            />
          </FieldGrid>
          <FieldGrid columns={2}>
            <NumberField
              label="Goals expressed in units"
              fieldId="partE-maxUnits"
              value={partE.maxSubscriptionUnits}
              onChange={(value) => handleUpdate('maxSubscriptionUnits', value)}
              placeholder="Number of units"
            />
            <TextField
              label="Goals expressed in digital token identifier"
              fieldId="partE-maxTokenId"
              value={partE.maxSubscriptionTokenId}
              onChange={(value) =>
                handleUpdate('maxSubscriptionTokenId', value)
              }
              placeholder="Token identifier"
            />
          </FieldGrid>
        </Subsection>

        {/* Oversubscription */}
        <FieldGrid columns={2}>
          <BooleanField
            label="E.6 Oversubscription acceptance"
            fieldId="partE-oversubscription"
            value={partE.oversubscriptionAcceptance}
            onChange={(value) =>
              handleUpdate('oversubscriptionAcceptance', value)
            }
            hint="Will oversubscription be accepted?"
          />
          <TextField
            label="E.7 Oversubscription allocation"
            fieldId="partE-oversubscriptionAllocation"
            value={partE.oversubscriptionAllocation}
            onChange={(value) =>
              handleUpdate('oversubscriptionAllocation', value)
            }
            placeholder="Describe allocation method"
          />
        </FieldGrid>

        {/* Issue price */}
        <Subsection title="Issue price details">
          <FieldGrid columns={3}>
            <NumberField
              label="E.8 Issue price"
              fieldId="partE-issuePrice"
              value={partE.issuePrice}
              onChange={(value) => handleUpdate('issuePrice', value)}
              required
              placeholder="Price"
            />
            <SelectField
              label="E.9 Currency"
              fieldId="partE-issuePriceCurrency"
              value={partE.issuePriceCurrency}
              onChange={(value) => handleUpdate('issuePriceCurrency', value)}
              options={CURRENCIES}
              required
            />
            <TextField
              label="E.9 Other tokens"
              fieldId="partE-issuePriceToken"
              value={partE.issuePriceOtherToken}
              onChange={(value) => handleUpdate('issuePriceOtherToken', value)}
              placeholder="Token identifier"
            />
          </FieldGrid>
        </Subsection>

        {/* Subscription fee */}
        <Subsection title="E.10 Subscription fee">
          <FieldGrid columns={2}>
            <NumberField
              label="Fee expressed in currency"
              fieldId="partE-feeCurrency"
              value={partE.subscriptionFeeCurrency}
              onChange={(value) =>
                handleUpdate('subscriptionFeeCurrency', value)
              }
              placeholder="Amount"
            />
            <SelectField
              label="Currency"
              fieldId="partE-feeCurrencyCode"
              value={partE.subscriptionFeeCurrencyCode}
              onChange={(value) =>
                handleUpdate('subscriptionFeeCurrencyCode', value)
              }
              options={CURRENCIES}
            />
          </FieldGrid>
          <FieldGrid columns={2}>
            <NumberField
              label="Fee expressed in units"
              fieldId="partE-feeUnits"
              value={partE.subscriptionFeeUnits}
              onChange={(value) => handleUpdate('subscriptionFeeUnits', value)}
              placeholder="Number of units"
            />
            <TextField
              label="Fee expressed in digital token identifier"
              fieldId="partE-feeTokenId"
              value={partE.subscriptionFeeTokenId}
              onChange={(value) =>
                handleUpdate('subscriptionFeeTokenId', value)
              }
              placeholder="Token identifier"
            />
          </FieldGrid>
        </Subsection>

        <MarkdownField
          label="E.11 Offer price determination method"
          fieldId="partE-priceMethod"
          value={partE.priceMethod}
          onChange={(value) => handleUpdate('priceMethod', value)}
          required
          placeholder="Describe how the offer price is determined"
          rows={4}
        />

        <NumberField
          label="E.12 Total number of offered or traded other tokens"
          fieldId="partE-totalTokens"
          value={partE.totalOfferedTokens}
          onChange={(value) => handleUpdate('totalOfferedTokens', value)}
          required
          isInteger
          placeholder="Total number of tokens"
        />

        <FieldGrid columns={2}>
          <SelectField
            label="E.13 Targeted holders"
            fieldId="partE-targetedHolders"
            value={partE.targetedHolders}
            onChange={(value) => handleUpdate('targetedHolders', value)}
            options={TARGETED_HOLDERS}
            required
            placeholder="Select target audience"
          />
          <TextField
            label="E.14 Holder restrictions"
            fieldId="partE-holderRestrictions"
            value={partE.holderRestrictions}
            onChange={(value) => handleUpdate('holderRestrictions', value)}
            placeholder="Any restrictions on holders"
          />
        </FieldGrid>

        <BooleanField
          label="E.15 Reimbursement notice"
          fieldId="partE-reimbursementNotice"
          value={partE.reimbursementNotice}
          onChange={(value) => handleUpdate('reimbursementNotice', value)}
          required
        />

        <FieldGrid columns={2}>
          <TextBlockField
            label="E.16 Refund mechanism"
            fieldId="partE-refundMechanism"
            value={partE.refundMechanism}
            onChange={(value) => handleUpdate('refundMechanism', value)}
            placeholder="Describe the refund mechanism..."
            rows={3}
          />
          <TextField
            label="E.17 Refund timeline"
            fieldId="partE-refundTimeline"
            value={partE.refundTimeline}
            onChange={(value) => handleUpdate('refundTimeline', value)}
            placeholder="Timeline for refunds"
          />
        </FieldGrid>

        <MarkdownField
          label="E.18 Offer phases"
          fieldId="partE-offerPhases"
          value={partE.offerPhases}
          onChange={(value) => handleUpdate('offerPhases', value)}
          placeholder="Describe the phases of the offer..."
          rows={3}
        />

        <MarkdownField
          label="E.19 Early purchase discount"
          fieldId="partE-earlyDiscount"
          value={partE.earlyPurchaseDiscount}
          onChange={(value) => handleUpdate('earlyPurchaseDiscount', value)}
          placeholder="Describe any early purchase discounts..."
          rows={2}
        />

        <BooleanField
          label="E.20 Time-limited offer"
          fieldId="partE-timeLimited"
          value={partE.timeLimitedOffer}
          onChange={(value) => handleUpdate('timeLimitedOffer', value)}
          required
          hint="Is the offer time-limited?"
        />

        {partE.timeLimitedOffer && (
          <FieldGrid columns={2}>
            <DateField
              label="E.21 Subscription period beginning"
              fieldId="partE-subStart"
              value={partE.subscriptionPeriodStart}
              onChange={(value) =>
                handleUpdate('subscriptionPeriodStart', value)
              }
              required
            />
            <DateField
              label="E.22 Subscription period end"
              fieldId="partE-subEnd"
              value={partE.subscriptionPeriodEnd}
              onChange={(value) => handleUpdate('subscriptionPeriodEnd', value)}
              required
            />
          </FieldGrid>
        )}

        <MarkdownField
          label="E.23 Safeguarding arrangements for offered funds or other tokens"
          fieldId="partE-safeguarding"
          value={partE.safeguardingArrangements}
          onChange={(value) => handleUpdate('safeguardingArrangements', value)}
          required
          placeholder="Describe safeguarding arrangements..."
          rows={3}
        />

        <MarkdownField
          label="E.24 Payment methods for other token purchase"
          fieldId="partE-paymentMethods"
          value={partE.paymentMethods}
          onChange={(value) => handleUpdate('paymentMethods', value)}
          required
          placeholder="Describe accepted payment methods..."
          rows={3}
        />

        <MarkdownField
          label="E.25 Value transfer methods for reimbursement"
          fieldId="partE-reimbursementMethods"
          value={partE.reimbursementMethods}
          onChange={(value) => handleUpdate('reimbursementMethods', value)}
          placeholder="Describe value transfer methods..."
          rows={3}
        />

        <MarkdownField
          label="E.26 Right of withdrawal"
          fieldId="partE-withdrawal"
          value={partE.rightOfWithdrawal}
          onChange={(value) => handleUpdate('rightOfWithdrawal', value)}
          required
          placeholder="Describe the right of withdrawal..."
          rows={3}
        />

        <FieldGrid columns={2}>
          <TextBlockField
            label="E.27 Transfer of purchased other tokens"
            fieldId="partE-transfer"
            value={partE.transferOfTokens}
            onChange={(value) => handleUpdate('transferOfTokens', value)}
            required
            placeholder="Describe the token transfer process..."
            rows={3}
          />
          <TextField
            label="E.28 Transfer time schedule"
            fieldId="partE-transferSchedule"
            value={partE.transferSchedule}
            onChange={(value) => handleUpdate('transferSchedule', value)}
            placeholder="Timeline for token transfer"
          />
        </FieldGrid>

        <TextBlockField
          label="E.29 Purchaser's technical requirements"
          fieldId="partE-techRequirements"
          value={partE.purchaserRequirements}
          onChange={(value) => handleUpdate('purchaserRequirements', value)}
          placeholder="Describe technical requirements for purchasers..."
          rows={3}
        />

        {/* CASP details */}
        <Subsection title="Other token services provider characteristics">
          <FieldGrid columns={2}>
            <TextField
              label="E.30 Other token service provider (CASP) name"
              fieldId="partE-caspName"
              value={partE.caspName}
              onChange={(value) => handleUpdate('caspName', value)}
              placeholder="Name of the CASP"
            />
            <LEIField
              label="E.31 CASP identifier"
              fieldId="partE-caspId"
              value={partE.caspIdentifier}
              onChange={(value) => handleUpdate('caspIdentifier', value)}
            />
          </FieldGrid>
          <SelectField
            label="E.32 Placement form"
            fieldId="partE-placementForm"
            value={partE.placementForm}
            onChange={(value) => handleUpdate('placementForm', value)}
            options={PLACEMENT_FORMS}
            placeholder="Select placement form"
          />
        </Subsection>

        {/* Trading platform */}
        <Subsection title="Trading platforms characteristics">
          <FieldGrid columns={2}>
            <TextField
              label="E.33 Trading platforms name"
              fieldId="partE-platformName"
              value={partE.tradingPlatformName}
              onChange={(value) => handleUpdate('tradingPlatformName', value)}
              placeholder="Name of trading platform"
            />
            <TextField
              label="E.34 Trading platforms market identifier code (MIC)"
              fieldId="partE-platformMIC"
              value={partE.tradingPlatformMIC}
              onChange={(value) => handleUpdate('tradingPlatformMIC', value)}
              placeholder="4-letter MIC code"
              maxLength={4}
            />
          </FieldGrid>
          <TextField
            label="E.35 Trading platforms access"
            fieldId="partE-platformAccess"
            value={partE.tradingPlatformAccess}
            onChange={(value) => handleUpdate('tradingPlatformAccess', value)}
            placeholder="Describe how to access the trading platform"
          />
        </Subsection>

        <MarkdownField
          label="E.36 Involved costs"
          fieldId="partE-costs"
          value={partE.involvedCosts}
          onChange={(value) => handleUpdate('involvedCosts', value)}
          required
          placeholder="Describe all costs involved..."
          rows={3}
        />

        <MarkdownField
          label="E.37 Offer expenses"
          fieldId="partE-expenses"
          value={partE.offerExpenses}
          onChange={(value) => handleUpdate('offerExpenses', value)}
          placeholder="Describe offer-related expenses..."
          rows={3}
        />

        <MarkdownField
          label="E.38 Conflicts of interest"
          fieldId="partE-conflicts"
          value={partE.conflictsOfInterest}
          onChange={(value) => handleUpdate('conflictsOfInterest', value)}
          required
          placeholder="Disclose any conflicts of interest..."
          rows={3}
        />

        <FieldGrid columns={2}>
          <TextBlockField
            label="E.39 Applicable law"
            fieldId="partE-law"
            value={partE.applicableLaw}
            onChange={(value) => handleUpdate('applicableLaw', value)}
            required
            placeholder="Applicable law governing the offer"
            rows={2}
          />
          <TextBlockField
            label="E.40 Competent court"
            fieldId="partE-court"
            value={partE.competentCourt}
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
