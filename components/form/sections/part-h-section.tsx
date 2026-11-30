'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { appliesField, bindField } from '@/lib/othr/form-binding'

import { BooleanField, MarkdownField } from '../fields'
import { SectionWrapper, Subsection } from '../section-wrapper'

export function PartHSection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { partH } = data
  const field = (key: string, label?: string) =>
    bindField(getFieldState, key, label)

  return (
    <SectionWrapper sectionId="partH">
      <div className="space-y-8">
        <MarkdownField
          {...field('partH.distributedLedgerTechnology')}
          value={partH.distributedLedgerTechnology}
          onChange={(value) =>
            updateSection('partH', { distributedLedgerTechnology: value })
          }
          hint="Information on the technology used, including the distributed ledger technology. Required when no DTI is given in F.13."
          placeholder="e.g. the blockchain the crypto-asset is issued on..."
          rows={3}
        />

        <MarkdownField
          {...field('partH.protocolsAndStandards')}
          value={partH.protocolsAndStandards}
          onChange={(value) =>
            updateSection('partH', { protocolsAndStandards: value })
          }
          placeholder="Protocols and technical standards used..."
          rows={4}
        />

        <MarkdownField
          {...field('partH.technologyUsed')}
          value={partH.technologyUsed}
          onChange={(value) =>
            updateSection('partH', { technologyUsed: value })
          }
          hint="Other information on the technology used."
          placeholder="Describe the technology used..."
          rows={4}
        />

        <MarkdownField
          {...field('partH.consensusMechanism')}
          value={partH.consensusMechanism}
          onChange={(value) =>
            updateSection('partH', { consensusMechanism: value })
          }
          hint="Where applicable."
          placeholder="e.g. Proof of stake"
          rows={3}
        />

        <MarkdownField
          {...field('partH.incentiveMechanisms')}
          value={partH.incentiveMechanisms}
          onChange={(value) =>
            updateSection('partH', { incentiveMechanisms: value })
          }
          hint="Incentive mechanisms to secure transactions and any fees applicable."
          placeholder="Describe incentive mechanisms and fees..."
          rows={3}
        />

        <Subsection title="H.6 and H.7 Distributed ledger operated by the issuer">
          <BooleanField
            {...field(
              'partH.useDLT',
              'H.6 Is the DLT operated by the issuer, the offeror or a third party on their behalf?'
            )}
            value={partH.useDLT}
            onChange={(value) => updateSection('partH', { useDLT: value })}
            hint="ITS: Yes = the crypto-assets are issued, transferred and stored on DLT operated by the issuer or a third party acting on the issuer's behalf; No = the DLT is not operated by them, for example a public blockchain run by independent validators."
          />
          {appliesField(getFieldState, 'partH.dltFunctionalityDescription') && (
            <MarkdownField
              {...field('partH.dltFunctionalityDescription')}
              value={partH.dltFunctionalityDescription}
              onChange={(value) =>
                updateSection('partH', { dltFunctionalityDescription: value })
              }
              hint="A detailed description of how the DLT operated by the issuer works."
              placeholder="Describe the functioning of the DLT..."
              rows={4}
            />
          )}
        </Subsection>

        <Subsection title="H.8 and H.9 Audit">
          <BooleanField
            {...field('partH.audit')}
            value={partH.audit}
            onChange={(value) => updateSection('partH', { audit: value })}
            hint="Whether an audit of the technology used was conducted."
          />
          {appliesField(getFieldState, 'partH.auditOutcome') && (
            <MarkdownField
              {...field('partH.auditOutcome')}
              value={partH.auditOutcome}
              onChange={(value) =>
                updateSection('partH', { auditOutcome: value })
              }
              placeholder="Describe the outcome of the audit..."
              rows={4}
            />
          )}
        </Subsection>
      </div>
    </SectionWrapper>
  )
}
