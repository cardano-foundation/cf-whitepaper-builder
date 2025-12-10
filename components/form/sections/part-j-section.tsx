'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'

import { DateField, NumberField, TextBlockField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartJSection() {
  const { data, updateSection } = useWhitepaper()
  const { partJ } = data

  const handleUpdate = (field: keyof typeof partJ, value: unknown) => {
    updateSection('partJ', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partJ">
      <div className="space-y-8">
        <TextBlockField
          label="J.1 Adverse impacts on climate and other environment-related adverse impacts"
          fieldId="partJ-adverseImpacts"
          value={partJ.adverseImpacts}
          onChange={(value) => handleUpdate('adverseImpacts', value)}
          required
          placeholder="Describe the adverse environmental impacts..."
          rows={4}
        />

        {/* Mandatory information */}
        <Subsection title="Mandatory information on principal adverse impacts">
          <div className="border-primary/30 bg-primary/5 dark:border-primary/20 dark:bg-primary/10 mb-4 rounded-lg border p-4">
            <p className="text-foreground/80 text-sm">
              General information about adverse impacts of the consensus
              mechanism used.
            </p>
          </div>

          <FieldGrid columns={2}>
            <TextField
              label="S.1 Name"
              fieldId="partJ-sustainabilityName"
              value={partJ.sustainabilityName}
              onChange={(value) => handleUpdate('sustainabilityName', value)}
              placeholder="Name for sustainability reporting"
            />
            <TextField
              label="S.2 Relevant legal entity identifier"
              fieldId="partJ-sustainabilityLEI"
              value={partJ.sustainabilityLEI}
              onChange={(value) => handleUpdate('sustainabilityLEI', value)}
              placeholder="LEI"
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <TextField
              label="S.3 Name of the crypto-asset"
              fieldId="partJ-cryptoAssetName"
              value={partJ.cryptoAssetNameSustainability}
              onChange={(value) =>
                handleUpdate('cryptoAssetNameSustainability', value)
              }
              placeholder="Crypto-asset name"
            />
            <TextField
              label="S.4 Consensus mechanism"
              fieldId="partJ-consensusMechanism"
              value={partJ.consensusMechanism}
              onChange={(value) => handleUpdate('consensusMechanism', value)}
              required
              placeholder="e.g., Proof of Stake"
            />
          </FieldGrid>

          <TextField
            label="S.5 Incentive mechanisms and applicable fees"
            fieldId="partJ-incentives"
            value={partJ.incentiveMechanisms}
            onChange={(value) => handleUpdate('incentiveMechanisms', value)}
            placeholder="Describe incentive mechanisms"
          />

          <FieldGrid columns={2}>
            <DateField
              label="S.6 Beginning of period to which disclosed information relates"
              fieldId="partJ-periodStart"
              value={partJ.periodStart}
              onChange={(value) => handleUpdate('periodStart', value)}
            />
            <DateField
              label="S.7 End of period to which disclosed information relates"
              fieldId="partJ-periodEnd"
              value={partJ.periodEnd}
              onChange={(value) => handleUpdate('periodEnd', value)}
            />
          </FieldGrid>
        </Subsection>

        {/* Mandatory key indicator */}
        <Subsection title="Mandatory key indicator">
          <NumberField
            label="S.8 Energy consumption"
            fieldId="partJ-energyConsumption"
            value={partJ.energyConsumption}
            onChange={(value) => handleUpdate('energyConsumption', value)}
            unit="kWh"
            placeholder="Energy consumption"
          />
          <TextBlockField
            label="S.9 Energy consumption sources and methodologies"
            fieldId="partJ-energyMethodology"
            value={partJ.energyConsumptionMethodology}
            onChange={(value) =>
              handleUpdate('energyConsumptionMethodology', value)
            }
            placeholder="Describe sources and methodologies used..."
            rows={3}
          />
        </Subsection>

        {/* Supplementary key indicators */}
        <Subsection title="Supplementary information on principal adverse impacts">
          <FieldGrid columns={2}>
            <NumberField
              label="S.10 Renewable energy consumption"
              fieldId="partJ-renewableEnergy"
              value={partJ.renewableEnergyConsumption}
              onChange={(value) =>
                handleUpdate('renewableEnergyConsumption', value)
              }
              unit="%"
              placeholder="Percentage"
            />
            <NumberField
              label="S.11 Energy intensity"
              fieldId="partJ-energyIntensity"
              value={partJ.energyIntensity}
              onChange={(value) => handleUpdate('energyIntensity', value)}
              unit="kWh"
              placeholder="Energy intensity"
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <NumberField
              label="S.12 Scope 1 DLT GHG emissions - controlled"
              fieldId="partJ-scope1"
              value={partJ.scope1GHGEmissions}
              onChange={(value) => handleUpdate('scope1GHGEmissions', value)}
              unit="tCO2e"
              placeholder="Emissions"
            />
            <NumberField
              label="S.13 Scope 2 DLT GHG emissions - purchased"
              fieldId="partJ-scope2"
              value={partJ.scope2GHGEmissions}
              onChange={(value) => handleUpdate('scope2GHGEmissions', value)}
              unit="tCO2e"
              placeholder="Emissions"
            />
          </FieldGrid>

          <NumberField
            label="S.14 GHG intensity"
            fieldId="partJ-ghgIntensity"
            value={partJ.ghgIntensity}
            onChange={(value) => handleUpdate('ghgIntensity', value)}
            unit="tCO2e"
            placeholder="GHG intensity"
          />

          <FieldGrid columns={2}>
            <TextBlockField
              label="S.15 Key energy sources and methodologies"
              fieldId="partJ-keyEnergyMethodology"
              value={partJ.keyEnergyMethodology}
              onChange={(value) => handleUpdate('keyEnergyMethodology', value)}
              placeholder="Describe methodologies..."
              rows={2}
            />
            <TextBlockField
              label="S.16 Key GHG sources and methodologies"
              fieldId="partJ-keyGHGMethodology"
              value={partJ.keyGHGMethodology}
              onChange={(value) => handleUpdate('keyGHGMethodology', value)}
              placeholder="Describe methodologies..."
              rows={2}
            />
          </FieldGrid>
        </Subsection>

        {/* Optional indicators */}
        <Subsection title="Optional information on principal adverse impacts">
          <FieldGrid columns={2}>
            <NumberField
              label="S.17 Energy mix"
              fieldId="partJ-energyMix"
              value={partJ.energyMix}
              onChange={(value) => handleUpdate('energyMix', value)}
              unit="%"
              placeholder="Percentage"
            />
            <NumberField
              label="S.19 Carbon intensity (kgCO2e/kWh)"
              fieldId="partJ-carbonIntensity"
              value={partJ.carbonIntensity}
              onChange={(value) => handleUpdate('carbonIntensity', value)}
              placeholder="Carbon intensity"
            />
          </FieldGrid>

          <Subsection title="S.18 Energy use reduction">
            <FieldGrid columns={2}>
              <NumberField
                label="Energy use reduction target (absolute value)"
                fieldId="partJ-energyReductionAbsolute"
                value={partJ.energyUseReductionAbsolute}
                onChange={(value) =>
                  handleUpdate('energyUseReductionAbsolute', value)
                }
                unit="kWh"
                placeholder="Absolute reduction"
              />
              <NumberField
                label="Energy use reduction target (percentage)"
                fieldId="partJ-energyReductionPercent"
                value={partJ.energyUseReductionPercent}
                onChange={(value) =>
                  handleUpdate('energyUseReductionPercent', value)
                }
                unit="%"
                placeholder="Percentage reduction"
              />
            </FieldGrid>
          </Subsection>

          <NumberField
            label="S.20 Scope 3 DLT GHG emissions - value chain"
            fieldId="partJ-scope3"
            value={partJ.scope3GHGEmissions}
            onChange={(value) => handleUpdate('scope3GHGEmissions', value)}
            unit="tCO2e"
            placeholder="Emissions"
          />

          <TextBlockField
            label="S.21 GHG emissions reduction targets or commitments"
            fieldId="partJ-ghgReductionTargets"
            value={partJ.ghgReductionTargets}
            onChange={(value) => handleUpdate('ghgReductionTargets', value)}
            placeholder="Describe GHG reduction targets..."
            rows={3}
          />

          <FieldGrid columns={2}>
            <NumberField
              label="S.22 Generation of waste electrical and electronic equipment (WEEE)"
              fieldId="partJ-weee"
              value={partJ.weeeGeneration}
              onChange={(value) => handleUpdate('weeeGeneration', value)}
              unit="tonnes"
              placeholder="WEEE generation"
            />
            <NumberField
              label="S.23 Non-recycled WEEE ratio"
              fieldId="partJ-nonRecycledWEEE"
              value={partJ.nonRecycledWEEERatio}
              onChange={(value) => handleUpdate('nonRecycledWEEERatio', value)}
              unit="%"
              placeholder="Percentage"
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <NumberField
              label="S.24 Generation of hazardous waste"
              fieldId="partJ-hazardousWaste"
              value={partJ.hazardousWaste}
              onChange={(value) => handleUpdate('hazardousWaste', value)}
              unit="tonnes"
              placeholder="Hazardous waste"
            />
            <NumberField
              label="S.25 Generation of waste (all types)"
              fieldId="partJ-wasteAll"
              value={partJ.wasteAllTypes}
              onChange={(value) => handleUpdate('wasteAllTypes', value)}
              unit="tonnes"
              placeholder="Total waste"
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <NumberField
              label="S.26 Non-recycled waste ratio (all types)"
              fieldId="partJ-nonRecycledWaste"
              value={partJ.nonRecycledWasteRatio}
              onChange={(value) => handleUpdate('nonRecycledWasteRatio', value)}
              unit="%"
              placeholder="Percentage"
            />
            <NumberField
              label="S.27 Waste intensity (all types)"
              fieldId="partJ-wasteIntensity"
              value={partJ.wasteIntensity}
              onChange={(value) => handleUpdate('wasteIntensity', value)}
              unit="tonnes"
              placeholder="Waste intensity"
            />
          </FieldGrid>

          <TextBlockField
            label="S.28 Waste reduction targets or commitments (all types)"
            fieldId="partJ-wasteReductionTargets"
            value={partJ.wasteReductionTargets}
            onChange={(value) => handleUpdate('wasteReductionTargets', value)}
            placeholder="Describe waste reduction targets..."
            rows={3}
          />

          <FieldGrid columns={2}>
            <TextBlockField
              label="S.29 Impact of use of equipment on natural resources"
              fieldId="partJ-naturalResourcesImpact"
              value={partJ.naturalResourcesImpact}
              onChange={(value) =>
                handleUpdate('naturalResourcesImpact', value)
              }
              placeholder="Describe impact on natural resources..."
              rows={3}
            />
            <TextBlockField
              label="S.30 Natural resources use reduction targets or commitments"
              fieldId="partJ-naturalResourcesTargets"
              value={partJ.naturalResourcesReductionTargets}
              onChange={(value) =>
                handleUpdate('naturalResourcesReductionTargets', value)
              }
              placeholder="Describe reduction targets..."
              rows={3}
            />
          </FieldGrid>

          <FieldGrid columns={2}>
            <NumberField
              label="S.31 Water use"
              fieldId="partJ-waterUse"
              value={partJ.waterUse}
              onChange={(value) => handleUpdate('waterUse', value)}
              unit="m³"
              placeholder="Water use"
            />
            <NumberField
              label="S.32 Non-recycled water ratio"
              fieldId="partJ-nonRecycledWater"
              value={partJ.nonRecycledWaterRatio}
              onChange={(value) => handleUpdate('nonRecycledWaterRatio', value)}
              unit="%"
              placeholder="Percentage"
            />
          </FieldGrid>
        </Subsection>

        {/* Sources and methodologies */}
        <Subsection title="Sources and methodologies">
          <TextBlockField
            label="S.33 Other energy sources and methodologies"
            fieldId="partJ-otherEnergyMethodology"
            value={partJ.otherEnergyMethodology}
            onChange={(value) => handleUpdate('otherEnergyMethodology', value)}
            placeholder="Describe other energy sources and methodologies..."
            rows={3}
          />
          <TextBlockField
            label="S.34 Other GHG sources and methodologies"
            fieldId="partJ-otherGHGMethodology"
            value={partJ.otherGHGMethodology}
            onChange={(value) => handleUpdate('otherGHGMethodology', value)}
            placeholder="Describe other GHG sources and methodologies..."
            rows={3}
          />
          <TextBlockField
            label="S.35 Waste sources and methodologies"
            fieldId="partJ-wasteMethodology"
            value={partJ.wasteMethodology}
            onChange={(value) => handleUpdate('wasteMethodology', value)}
            placeholder="Describe waste sources and methodologies..."
            rows={3}
          />
          <TextBlockField
            label="S.36 Natural resources sources and methodologies"
            fieldId="partJ-naturalResourcesMethodology"
            value={partJ.naturalResourcesMethodology}
            onChange={(value) =>
              handleUpdate('naturalResourcesMethodology', value)
            }
            placeholder="Describe natural resources sources and methodologies..."
            rows={3}
          />
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
