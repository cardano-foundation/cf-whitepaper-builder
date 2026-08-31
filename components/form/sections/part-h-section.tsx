'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'

import { BooleanField, MarkdownField, TextField } from '../fields'
import { FieldGrid, SectionWrapper, Subsection } from '../section-wrapper'

export function PartHSection() {
  const { data, updateSection } = useWhitepaper()
  const { partH } = data

  const handleUpdate = (field: keyof typeof partH, value: unknown) => {
    updateSection('partH', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="partH">
      <div className="space-y-8">
        <TextField
          label="H.1 Distributed ledger technology (DLT)"
          fieldId="partH-dlt"
          value={partH.distributedLedgerTechnology}
          onChange={(value) =>
            handleUpdate('distributedLedgerTechnology', value)
          }
          required
          placeholder="e.g., Ethereum, Polygon, Solana"
        />

        <TextField
          label="H.2 Protocols and technical standards"
          fieldId="partH-protocols"
          value={partH.protocolsAndStandards}
          onChange={(value) => handleUpdate('protocolsAndStandards', value)}
          required
          placeholder="e.g., ERC-20, ERC-721"
        />

        <MarkdownField
          label="H.3 Technology used"
          fieldId="partH-technology"
          value={partH.technologyUsed}
          onChange={(value) => handleUpdate('technologyUsed', value)}
          required
          placeholder="Describe the technology used in detail..."
          rows={4}
        />

        <TextField
          label="H.4 Consensus mechanism"
          fieldId="partH-consensus"
          value={partH.consensusMechanism}
          onChange={(value) => handleUpdate('consensusMechanism', value)}
          required
          placeholder="e.g., Proof of Stake, Proof of Work"
        />

        <MarkdownField
          label="H.5 Incentive mechanisms and applicable fees"
          fieldId="partH-incentives"
          value={partH.incentiveMechanisms}
          onChange={(value) => handleUpdate('incentiveMechanisms', value)}
          required
          placeholder="Describe incentive mechanisms and fees"
          rows={4}
        />

        <BooleanField
          label="H.6 Use of distributed ledger technology"
          fieldId="partH-useDLT"
          value={partH.useDLT}
          onChange={(value) => handleUpdate('useDLT', value)}
          required
          hint="Does the token use distributed ledger technology?"
        />

        {partH.useDLT === true && (
          <MarkdownField
            label="H.7 DLT functionality description"
            fieldId="partH-dltFunctionality"
            value={partH.dltFunctionalityDescription}
            onChange={(value) =>
              handleUpdate('dltFunctionalityDescription', value)
            }
            required
            placeholder="Describe how DLT is used for the token..."
            rows={4}
          />
        )}

        {/* Audit details */}
        <Subsection title="Other token audit details">
          <BooleanField
            label="H.8 Audit"
            fieldId="partH-audit"
            value={partH.audit}
            onChange={(value) => handleUpdate('audit', value)}
            required
            hint="Has the technology/smart contract been audited?"
          />

          {partH.audit === true && (
            <MarkdownField
              label="H.9 Audit outcome"
              fieldId="partH-auditOutcome"
              value={partH.auditOutcome}
              onChange={(value) => handleUpdate('auditOutcome', value)}
              required
              placeholder="Describe the audit outcome and findings..."
              rows={4}
            />
          )}
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
