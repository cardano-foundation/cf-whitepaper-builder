'use client'

import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { bindField } from '@/lib/othr/form-binding'
import {
  STATEMENT_03,
  STATEMENT_04,
  STATEMENT_05,
  STATEMENT_06,
  getStatement02,
} from '@/lib/othr/statements'
import {
  RESPONSIBLE_PERSON_ROLES,
  type ResponsiblePersonRole,
} from '@/lib/types/whitepaper'

import { BooleanField, DateField, FormField, SelectField } from '../fields'
import { SectionWrapper } from '../section-wrapper'

const ROLE_PARTS: Record<ResponsiblePersonRole, string> = {
  offeror: 'Part A is reported for the offeror; Part C is not used.',
  admissionSeeker:
    'Part A is reported for the person seeking admission to trading; Part C is not used.',
  tradingPlatformOperator:
    'Part C is reported for the operator of the trading platform; Part A is not used.',
}

export function GeneralInfoSection() {
  const { data, updateSection, getFieldState } = useWhitepaper()
  const { generalInfo } = data
  const utility = data.partD.utilityTokenClassification
  const role = generalInfo.responsiblePersonRole
  const statement02 = getStatement02(role)

  return (
    <SectionWrapper sectionId="generalInfo">
      <div className="space-y-6">
        <DateField
          {...bindField(getFieldState, 'generalInfo.notificationDate')}
          value={generalInfo.notificationDate}
          onChange={(value) =>
            updateSection('generalInfo', { notificationDate: value })
          }
          hint="The date on which this white paper is notified to the competent authority. It also dates the exported XBRL facts."
        />

        <div className="space-y-3">
          <SelectField
            {...bindField(
              getFieldState,
              'generalInfo.responsiblePersonRole',
              '02 Who draws up this white paper?'
            )}
            value={role}
            onChange={(value) =>
              updateSection('generalInfo', {
                responsiblePersonRole: value as ResponsiblePersonRole | '',
              })
            }
            options={RESPONSIBLE_PERSON_ROLES}
            placeholder="Select who is responsible for the white paper"
            hint="Your answer words statement 02 (Article 6(3) of Regulation (EU) 2023/1114) and decides whether Part A or Part C is reported. ESMA accepts exactly one of the two."
          />
          {role && (
            <p className="text-muted-foreground text-sm" role="status">
              {ROLE_PARTS[role]}
            </p>
          )}
          {statement02 && (
            <div className="border-border bg-muted/5 dark:bg-muted/20 text-foreground/70 rounded-lg border p-4 text-sm leading-relaxed">
              {statement02}
            </div>
          )}
        </div>

        <BooleanField
          label="03 Compliance statement in accordance with Article 6(6)"
          fieldId="generalInfo-complianceStatement"
          value
          onChange={() => {}}
          required
          fixedText={STATEMENT_03}
        />

        <BooleanField
          label="04 Statement in accordance with Article 6(5), points (a), (b), (c)"
          fieldId="generalInfo-potentialRisksStatement"
          value
          onChange={() => {}}
          required
          fixedText={STATEMENT_04}
        />

        {utility === true ? (
          <BooleanField
            label="05 Statement in accordance with Article 6(5), point (d)"
            fieldId="generalInfo-regulatoryStatement"
            value
            onChange={() => {}}
            required
            fixedText={STATEMENT_05}
            hint="Included because the crypto-asset is classified as a utility token (D.6)."
          />
        ) : (
          <FormField
            label="05 Statement in accordance with Article 6(5), point (d)"
            fieldId="generalInfo-regulatoryStatement"
            hint="Applies only to utility tokens. It follows your answer to D.6 in Part D."
            isFilled={utility === false}
            labelMode="group"
          >
            {(control) => (
              <div
                {...control}
                className="border-border text-muted-foreground rounded-lg border border-dashed p-4 text-sm"
              >
                {utility === false
                  ? 'Not applicable: reported as "false" because the crypto-asset is not a utility token (D.6).'
                  : 'Answer D.6 Utility token classification in Part D first.'}
              </div>
            )}
          </FormField>
        )}

        <BooleanField
          label="06 Statement in accordance with Article 6(5), points (e) and (f)"
          fieldId="generalInfo-compensationStatement"
          value
          onChange={() => {}}
          required
          fixedText={STATEMENT_06}
        />
      </div>
    </SectionWrapper>
  )
}
