'use client'

import { AlertTriangle } from 'lucide-react'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { bindField } from '@/lib/othr/form-binding'
import { ENERGY_THRESHOLD_KWH, exceedsEnergyThreshold } from '@/lib/othr/rules'
import type { PartJ } from '@/lib/types/whitepaper'

import { DateField, MarkdownField, NumberField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

type NumberKey = {
  [K in keyof PartJ]: PartJ[K] extends number | null ? K : never
}[keyof PartJ]
type TextKey = {
  [K in keyof PartJ]: PartJ[K] extends string ? K : never
}[keyof PartJ]

type JField =
  | { kind: 'number'; key: NumberKey; unit: string; hint?: string }
  | { kind: 'text'; key: TextKey; hint?: string }

const SUPPLEMENTARY: JField[] = [
  {
    kind: 'number',
    key: 'renewableEnergyConsumption',
    unit: '%',
    hint: 'Share of energy from renewable sources, as a percentage of the total energy used per calendar year.',
  },
  {
    kind: 'number',
    key: 'energyIntensity',
    unit: 'kWh',
    hint: 'Average energy used per validated transaction.',
  },
  {
    kind: 'number',
    key: 'scope1GHGEmissions',
    unit: 'tCO2e',
    hint: 'Scope 1 GHG emissions per calendar year.',
  },
  {
    kind: 'number',
    key: 'scope2GHGEmissions',
    unit: 'tCO2e',
    hint: 'Scope 2 GHG emissions per calendar year.',
  },
  {
    kind: 'number',
    key: 'ghgIntensity',
    unit: 'kgCO2e',
    hint: 'Average scope 1 and scope 2 GHG emissions per validated transaction.',
  },
  {
    kind: 'text',
    key: 'keyEnergyMethodology',
    hint: 'Sources and methodologies for S.10 and S.11.',
  },
  {
    kind: 'text',
    key: 'keyGHGMethodology',
    hint: 'Sources and methodologies for S.12 to S.14.',
  },
]

// Table 4 of the Annex to Delegated Regulation (EU) 2025/422, in field order.
const OPTIONAL: JField[] = [
  {
    kind: 'number',
    key: 'energyMix',
    unit: '%',
    hint: 'Relative contribution of each primary energy source, as percentages.',
  },
  {
    kind: 'number',
    key: 'energyUseReductionAbsolute',
    unit: 'kWh',
    hint: 'Report S.18 either as an absolute reduction or as a percentage.',
  },
  { kind: 'number', key: 'energyUseReductionPercent', unit: '%' },
  {
    kind: 'number',
    key: 'carbonIntensity',
    unit: 'kgCO2e/kWh',
    hint: 'Carbon intensity of the energy used.',
  },
  { kind: 'number', key: 'scope3GHGEmissions', unit: 'tCO2e' },
  { kind: 'text', key: 'ghgReductionTargets' },
  { kind: 'number', key: 'weeeGeneration', unit: 't' },
  { kind: 'number', key: 'nonRecycledWEEERatio', unit: '%' },
  { kind: 'number', key: 'hazardousWaste', unit: 't' },
  { kind: 'number', key: 'wasteAllTypes', unit: 't' },
  { kind: 'number', key: 'nonRecycledWasteRatio', unit: '%' },
  { kind: 'number', key: 'wasteIntensity', unit: 'g per transaction' },
  { kind: 'text', key: 'wasteReductionTargets' },
  { kind: 'text', key: 'naturalResourcesImpact' },
  { kind: 'text', key: 'naturalResourcesReductionTargets' },
  { kind: 'number', key: 'waterUse', unit: 'm³' },
  { kind: 'number', key: 'nonRecycledWaterRatio', unit: '%' },
  {
    kind: 'text',
    key: 'otherEnergyMethodology',
    hint: 'Required when S.17 or S.18 is reported.',
  },
  {
    kind: 'text',
    key: 'otherGHGMethodology',
    hint: 'Required when S.19, S.20 or S.21 is reported.',
  },
  {
    kind: 'text',
    key: 'wasteMethodology',
    hint: 'Required when any of S.22 to S.28 is reported.',
  },
  {
    kind: 'text',
    key: 'naturalResourcesMethodology',
    hint: 'Required when any of S.29 to S.32 is reported.',
  },
]

const THRESHOLD = ENERGY_THRESHOLD_KWH.toLocaleString('en')

export function PartJSection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partJ } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)
  const aboveThreshold = exceedsEnergyThreshold(data)

  const renderField = (item: JField) =>
    item.kind === 'number' ? (
      <NumberField
        key={item.key}
        {...field(`partJ.${item.key}`)}
        value={partJ[item.key]}
        onChange={(value) => updateSection('partJ', { [item.key]: value })}
        unit={item.unit}
        max={item.unit === '%' ? 100 : undefined}
        hint={item.hint}
      />
    ) : (
      <MarkdownField
        key={item.key}
        {...field(`partJ.${item.key}`)}
        value={partJ[item.key]}
        onChange={(value) => updateSection('partJ', { [item.key]: value })}
        hint={item.hint}
        rows={3}
      />
    )

  return (
    <SectionWrapper sectionId="partJ">
      <div className="space-y-8">
        <MarkdownField
          {...field('partJ.adverseImpacts')}
          value={partJ.adverseImpacts}
          onChange={(value) =>
            updateSection('partJ', { adverseImpacts: value })
          }
          hint="Optional introduction. The sustainability indicators below (Delegated Regulation (EU) 2025/422) are reported as their own fields."
          rows={3}
        />

        <Subsection title="Mandatory information on principal adverse impacts (S.1 to S.9)">
          <FieldGrid columns={2}>
            <TextField
              {...field('partJ.sustainabilityName')}
              value={partJ.sustainabilityName}
              onChange={(value) =>
                updateSection('partJ', { sustainabilityName: value })
              }
              hint="The name reported in A.1, B.2 or C.1."
            />
            <TextField
              {...field('partJ.sustainabilityLEI')}
              value={partJ.sustainabilityLEI}
              onChange={(value) =>
                updateSection('partJ', { sustainabilityLEI: value })
              }
              hint="The identifier reported in A.6 or A.7, B.7 or B.8, or C.6 or C.7."
            />
          </FieldGrid>
          <TextField
            {...field('partJ.cryptoAssetNameSustainability')}
            value={partJ.cryptoAssetNameSustainability}
            onChange={(value) =>
              updateSection('partJ', { cryptoAssetNameSustainability: value })
            }
            hint="The name of the crypto-asset as reported in D.2, where relevant."
          />
          <MarkdownField
            {...field('partJ.consensusMechanism')}
            value={partJ.consensusMechanism}
            onChange={(value) =>
              updateSection('partJ', { consensusMechanism: value })
            }
            hint="The consensus mechanism as reported in H.4, including the features used to validate transactions and maintain the integrity of the ledger."
            rows={3}
          />
          <MarkdownField
            {...field('partJ.incentiveMechanisms')}
            value={partJ.incentiveMechanisms}
            onChange={(value) =>
              updateSection('partJ', { incentiveMechanisms: value })
            }
            hint="As reported in H.5; a cross-reference to H.5 is allowed."
            rows={3}
          />
          <FieldGrid columns={2}>
            <DateField
              {...field('partJ.periodStart')}
              value={partJ.periodStart}
              onChange={(value) =>
                updateSection('partJ', { periodStart: value })
              }
            />
            <DateField
              {...field('partJ.periodEnd')}
              value={partJ.periodEnd}
              onChange={(value) => updateSection('partJ', { periodEnd: value })}
              min={partJ.periodStart || undefined}
            />
          </FieldGrid>
          <NumberField
            {...field('partJ.energyConsumption')}
            value={partJ.energyConsumption}
            onChange={(value) =>
              updateSection('partJ', { energyConsumption: value })
            }
            unit="kWh"
            maxFractionDigits={5}
            hint={`Total energy used per calendar year for validating transactions and maintaining the ledger. Above ${THRESHOLD} kWh, the supplementary indicators S.10 to S.16 become mandatory (Article 4(2) of Delegated Regulation (EU) 2025/422).`}
          />
          <MarkdownField
            {...field('partJ.energyConsumptionMethodology')}
            value={partJ.energyConsumptionMethodology}
            onChange={(value) =>
              updateSection('partJ', { energyConsumptionMethodology: value })
            }
            hint="Sources and methodologies used for S.8."
            rows={3}
          />
        </Subsection>

        <Subsection title="Supplementary key indicators (S.10 to S.16)">
          {/* Mandatory: warning icon and semibold primary text (the warning
              colour is not AA as text in Light). */}
          <p
            className={
              aboveThreshold
                ? 'text-body-sm text-foreground flex items-start gap-2 font-semibold'
                : 'text-body-sm text-muted-foreground'
            }
            role="status"
          >
            {aboveThreshold && (
              <AlertTriangle
                aria-hidden="true"
                className="text-status-dot-warning mt-0.5 size-4 shrink-0"
              />
            )}
            {aboveThreshold
              ? `Mandatory: the energy consumption in S.8 exceeds ${THRESHOLD} kWh.`
              : `Optional while the energy consumption in S.8 is ${THRESHOLD} kWh or less. If you report any of these indicators, also report its sources and methodologies.`}
          </p>
          <FieldGrid columns={2}>
            {SUPPLEMENTARY.filter((item) => item.kind === 'number').map(
              renderField
            )}
          </FieldGrid>
          {SUPPLEMENTARY.filter((item) => item.kind === 'text').map(
            renderField
          )}
        </Subsection>

        <Subsection title="Optional indicators (S.17 to S.36)">
          <p className="text-body-sm text-muted-foreground">
            Optional. When you report an indicator, also report the matching
            sources and methodologies (S.33 to S.36).
          </p>
          <div className="space-y-4">{OPTIONAL.map(renderField)}</div>
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
