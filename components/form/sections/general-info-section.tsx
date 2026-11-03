'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  RESPONSIBLE_PERSON_ROLES,
  UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT,
  getResponsibilityStatement,
} from '@/lib/types/whitepaper'

import { BooleanField, DateField, FormField, SelectField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

// Fixed legal statements
const COMPLIANCE_STATEMENT = `This crypto-asset white paper complies with Title II of Regulation (EU) 2023/1114 of the European Parliament and of the Council and, to the best of the knowledge of the management body, the information presented in the crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.`

const POTENTIAL_RISKS_STATEMENT = `The crypto-asset referred to in this crypto-asset white paper may lose its value in part or in full, may not always be transferable and may not be liquid.`

const COMPENSATION_STATEMENT = `The crypto-asset referred to in this white paper is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.`

export function GeneralInfoSection() {
  const { data, updateSection } = useWhitepaper()
  const { generalInfo } = data
  const isUtilityToken = data.partD.utilityTokenClassification === true

  const handleUpdate = (field: keyof typeof generalInfo, value: unknown) => {
    updateSection('generalInfo', { [field]: value })
  }

  return (
    <SectionWrapper sectionId="generalInfo">
      <div className="space-y-6">
        <DateField
          label="01 Date of notification"
          fieldId="notificationDate"
          value={generalInfo.notificationDate}
          onChange={(value) => handleUpdate('notificationDate', value)}
          required
          hint="The date when this white paper is notified to the competent authority"
        />

        <div className="space-y-3">
          <SelectField
            label="02 Statement in accordance with Article 6(3)"
            fieldId="responsiblePersonRole"
            value={generalInfo.responsiblePersonRole}
            onChange={(value) => handleUpdate('responsiblePersonRole', value)}
            options={RESPONSIBLE_PERSON_ROLES}
            required
            placeholder="Select who is responsible for the white paper"
            hint="The statement wording depends on whether you are the offeror, the person seeking admission to trading, or the operator of a trading platform"
          />
          {generalInfo.responsiblePersonRole && (
            <div className="border-border bg-muted/5 dark:bg-muted/20 text-foreground/70 rounded-lg border p-4 text-sm leading-relaxed">
              {getResponsibilityStatement(generalInfo.responsiblePersonRole)}
            </div>
          )}
        </div>

        <BooleanField
          label="03 Compliance statement (Article 6(6))"
          fieldId="complianceStatement"
          value={generalInfo.complianceStatement}
          onChange={(value) => handleUpdate('complianceStatement', value)}
          required
          fixedText={COMPLIANCE_STATEMENT}
        />

        <BooleanField
          label="04 Statement about potential risks (Article 6(5)(a)(b)(c))"
          fieldId="potentialRisksStatement"
          value={generalInfo.potentialRisksStatement}
          onChange={(value) => handleUpdate('potentialRisksStatement', value)}
          required
          fixedText={POTENTIAL_RISKS_STATEMENT}
        />

        {isUtilityToken ? (
          <BooleanField
            label="05 Statement about utility tokens (Article 6(5)(d))"
            fieldId="utilityTokenStatement"
            value={true}
            onChange={() => {}}
            required
            fixedText={UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT}
            hint="Included because the crypto-asset is classified as a utility token in Part D (D.6)"
          />
        ) : (
          <FormField
            label="05 Statement about utility tokens (Article 6(5)(d))"
            fieldId="utilityTokenStatement"
            hint="Only applies if the crypto-asset is classified as a utility token in Part D (D.6)"
            isFilled
          >
            <div className="border-border text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
              Not applicable
            </div>
          </FormField>
        )}

        <BooleanField
          label="06 Statement about compensation (Article 6(5)(e)(f))"
          fieldId="compensationStatement"
          value={generalInfo.compensationStatement}
          onChange={(value) => handleUpdate('compensationStatement', value)}
          required
          fixedText={COMPENSATION_STATEMENT}
        />
      </div>
    </SectionWrapper>
  )
}
