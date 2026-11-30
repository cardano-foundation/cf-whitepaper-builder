/**
 * What an OTHR white paper reports: typed Table 2 facts, document metadata
 * and the issues the export dialog lists. See lib/othr/README.md.
 *
 * Facts are produced only for fields that apply to this white paper and hold
 * a valid value; nothing is defaulted or invented. Every issue names the ITS
 * field code and the form section, and (where possible) the input to focus.
 */
import { exceedsMarkdownLimits } from '@/lib/markdown'
import { type OthrEvaluation, evaluateOthr } from '@/lib/othr/evaluate'
import {
  APP_RULES,
  getRuleMessage,
  isEsmaRule,
  namesNonEnglishLanguage,
  reportsPartC,
} from '@/lib/othr/rules'
import type {
  Table2EntityParty,
  Table2Fact,
  Table2ReportMeta,
} from '@/lib/othr/types'
import type {
  ManagementBodyMember,
  SectionId,
  WhitepaperData,
} from '@/lib/types/whitepaper'
import { isValidIsoDateString, validateLEI } from '@/lib/validation/validators'

export interface Table2Issue {
  /** ITS field code, e.g. 'A.6' */
  code: string
  label: string
  severity: 'error' | 'warning'
  message: string
  /** Form section to send the user to */
  sectionId: string
  /** DOM id of the input to focus, when the issue concerns one input */
  fieldId?: string
  /** ESMA assertion id (TABLE2_ASSERTIONS) or app rule id (APP_RULES) */
  ruleId?: string
  /** True when ESMA's own validation would report this rule */
  esmaRule?: boolean
}

export interface Table2Report {
  meta: Table2ReportMeta
  facts: Table2Fact[]
  issues: Table2Issue[]
}

// ---------------------------------------------------------------------------

function buildMeta(data: WhitepaperData): Table2ReportMeta {
  // The filing role (02) decides whose identifier identifies the entity,
  // even while that part is incomplete.
  const party: Table2EntityParty = reportsPartC(data) ? 'operator' : 'offeror'
  const entity = party === 'operator' ? data.partC : data.partA
  const lei = entity.legalEntityIdentifier.trim().toUpperCase()
  const national = entity.nationalIdentifier.trim()
  const entityIdentifier =
    lei && validateLEI(lei).valid
      ? { scheme: 'lei' as const, value: lei, party }
      : national
        ? { scheme: 'national' as const, value: national, party }
        : null

  const notificationDate = data.generalInfo.notificationDate
  const tokenName = data.partD.cryptoAssetName.trim()
  const tokenAbbreviation = data.partD.abbreviation.trim()
  const titleSubject = [
    tokenName,
    tokenAbbreviation ? `(${tokenAbbreviation})` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    entityIdentifier,
    notificationDate: evaluateDateOrNull(notificationDate),
    title: titleSubject
      ? `Crypto-asset white paper: ${titleSubject}`
      : 'Crypto-asset white paper',
    tokenName,
    tokenAbbreviation,
    // The tool writes English white papers only; F.12 is checked against
    // this (APP-language).
    language: 'en',
  }
}

function evaluateDateOrNull(value: string): string | null {
  return isValidIsoDateString(value) ? value : null
}

function buildFacts(evaluation: OthrEvaluation): Table2Fact[] {
  const facts: Table2Fact[] = []
  for (const field of evaluation.fields) {
    if (!field.fact) continue
    facts.push(
      field.row === undefined
        ? { qname: field.mapping.qname, value: field.fact }
        : { qname: field.mapping.qname, value: field.fact, row: field.row }
    )
  }
  return facts
}

function fieldIssues(evaluation: OthrEvaluation): Table2Issue[] {
  const issues: Table2Issue[] = []
  for (const field of evaluation.fields) {
    if (!field.applies) continue
    const common = {
      code: field.code,
      label: field.label,
      sectionId: field.mapping.sectionId,
      fieldId: field.fieldId,
    }
    if (field.error) {
      issues.push({
        ...common,
        severity: 'error',
        message: `${field.error.replace(/\.$/, '')}. The value is not exported until it is corrected.`,
      })
      continue
    }
    if (!field.fact && field.requirement) {
      issues.push({
        ...common,
        severity: field.requirement.severity,
        message: getRuleMessage(field.requirement),
        ruleId: field.requirement.rule,
        esmaRule: isEsmaRule(field.requirement.rule),
      })
    }
  }
  return issues
}

function hasText(value: unknown): boolean {
  return typeof value === 'string' && value.trim() !== ''
}

function membersHaveData(members: readonly ManagementBodyMember[]): boolean {
  return members.some(
    (member) =>
      hasText(member.identity) ||
      hasText(member.businessAddress) ||
      hasText(member.function)
  )
}

/** True when an entity part holds any user input (ignoring blank member rows). */
function entityHasData(section: WhitepaperData['partA' | 'partC']): boolean {
  for (const [key, value] of Object.entries(section)) {
    if (key === 'managementBodyMembers') {
      if (membersHaveData(section.managementBodyMembers)) return true
      continue
    }
    if (key === 'registeredAddress' || key === 'headOffice') {
      if (Object.values(value as Record<string, unknown>).some(hasText)) {
        return true
      }
      continue
    }
    if (
      hasText(value) ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      return true
    }
  }
  return false
}

function appIssue(
  rule: keyof typeof APP_RULES,
  code: string,
  label: string,
  sectionId: SectionId,
  /** Input to focus; undefined links to the section only. */
  fieldId: string | undefined,
  severity: 'error' | 'warning' = 'warning'
): Table2Issue {
  return {
    code,
    label,
    severity,
    message: APP_RULES[rule],
    sectionId,
    ...(fieldId ? { fieldId } : {}),
    ruleId: rule,
    esmaRule: false,
  }
}

/** Rules that compare several fields. */
function crossFieldIssues(evaluation: OthrEvaluation): Table2Issue[] {
  const { data } = evaluation
  const issues: Table2Issue[] = []
  const factOf = (key: string) => evaluation.byStateKey.get(key)?.fact ?? null

  // (c) Part A and Part C are mutually exclusive. The unused part shows a
  // notice instead of its inputs, so the issue links to the section.
  if (reportsPartC(data)) {
    if (entityHasData(data.partA)) {
      issues.push(
        appIssue('APP-unused-part-a', 'A.1', 'Part A', 'partA', undefined)
      )
    }
  } else if (entityHasData(data.partC)) {
    issues.push(
      appIssue('APP-unused-part-c', 'C.1', 'Part C', 'partC', undefined)
    )
  }

  // E22ConditionalRuleE21: the subscription period must end after it starts.
  const start = factOf('partE.subscriptionPeriodStart')
  const end = factOf('partE.subscriptionPeriodEnd')
  if (
    start?.kind === 'date' &&
    end?.kind === 'date' &&
    !(end.iso > start.iso)
  ) {
    issues.push({
      code: 'E.22',
      label: 'E.22 Subscription period end',
      severity: 'warning',
      message: getRuleMessage({
        severity: 'warning',
        rule: 'E22ConditionalRuleE21',
      }),
      sectionId: 'partE',
      fieldId: 'partE-subscriptionPeriodEnd',
      ruleId: 'E22ConditionalRuleE21',
      esmaRule: true,
    })
  }

  // Sustainability reporting period (Delegated Regulation (EU) 2025/422).
  const periodStart = factOf('partJ.periodStart')
  const periodEnd = factOf('partJ.periodEnd')
  if (
    periodStart?.kind === 'date' &&
    periodEnd?.kind === 'date' &&
    periodEnd.iso < periodStart.iso
  ) {
    issues.push(
      appIssue(
        'DR2025/422-period',
        'S.7',
        'S.7 End of the period',
        'partJ',
        'partJ-periodEnd'
      )
    )
  }

  // D.6 and G.6 ask the same question for the project and the offer.
  const d6 = data.partD.utilityTokenClassification
  const g6 = data.partG.utilityTokenClassification
  if (d6 !== null && g6 !== null && d6 !== g6) {
    issues.push(
      appIssue(
        'APP-utility-consistency',
        'G.6',
        'G.6 Utility token classification',
        'partG',
        'partG-utilityTokenClassification'
      )
    )
  }

  // E.1 admission to trading versus G.9 'not sought'.
  if (
    data.partE.publicOfferingType === 'AdmissionToTrading' &&
    data.partG.nonTradingRequest === false
  ) {
    issues.push(
      appIssue(
        'APP-admission-consistency',
        'G.9',
        'G.9 Non-trading request',
        'partG',
        'partG-nonTradingRequest'
      )
    )
  }

  // 02 filing role versus E.1: the role words statement 02.
  const role = data.generalInfo.responsiblePersonRole
  const offering = data.partE.publicOfferingType
  const roleRule =
    role === 'offeror' && offering === 'AdmissionToTrading'
      ? 'APP-role-offeror-admission'
      : role === 'admissionSeeker' && offering === 'OfferToPublic'
        ? 'APP-role-admission-offer'
        : role === 'tradingPlatformOperator' && offering === 'OfferToPublic'
          ? 'APP-role-operator-offer'
          : null
  if (roleRule) {
    issues.push(
      appIssue(
        roleRule,
        '02',
        '02 Statement in accordance with Article 6(3)',
        'generalInfo',
        'generalInfo-responsiblePersonRole'
      )
    )
  }

  // F.18 home Member State must not be listed as a host Member State (F.19).
  const home = data.partF.homeMemberState
  if (home !== '' && data.partF.hostMemberStates.includes(home)) {
    issues.push(
      appIssue(
        'APP-home-in-host',
        'F.19',
        'F.19 Host Member States',
        'partF',
        'partF-hostMemberStates'
      )
    )
  }

  // F.12 must match the declared document language (meta.language).
  if (namesNonEnglishLanguage(data.partF.whitepaperLanguages)) {
    issues.push(
      appIssue(
        'APP-language',
        'F.12',
        'F.12 Language or languages of the white paper',
        'partF',
        'partF-whitepaperLanguages'
      )
    )
  }

  // F.16: named management body members are personal data.
  const reportedMembers = [
    ...(reportsPartC(data)
      ? [data.partC.managementBodyMembers]
      : [data.partA.managementBodyMembers]),
    ...(data.partB.isDifferentFromOfferor === true
      ? [data.partB.managementBodyMembers]
      : []),
  ]
  if (
    data.partF.personalDataFlag === false &&
    reportedMembers.some((list) =>
      list.some((member) => hasText(member.identity))
    )
  ) {
    issues.push(
      appIssue(
        'APP-personal-data',
        'F.16',
        'F.16 Personal data flag',
        'partF',
        'partF-personalDataFlag'
      )
    )
  }

  // Markdown that is too complex for the guarded converter is exported as
  // plain paragraphs (lib/markdown.ts); tell the user formatting is dropped.
  for (const field of evaluation.fields) {
    if (
      field.applies &&
      field.fact?.kind === 'markdown' &&
      exceedsMarkdownLimits(field.fact.markdown)
    ) {
      issues.push(
        appIssue(
          'APP-markdown-plain',
          field.code,
          field.label,
          field.mapping.sectionId,
          field.fieldId
        )
      )
    }
  }

  return issues
}

/** Issues for an evaluated draft; errors first, then warnings, in form order. */
export function getTable2Issues(evaluation: OthrEvaluation): Table2Issue[] {
  const issues = [...fieldIssues(evaluation), ...crossFieldIssues(evaluation)]
  return [
    ...issues.filter((issue) => issue.severity === 'error'),
    ...issues.filter((issue) => issue.severity === 'warning'),
  ]
}

export function buildTable2Report(data: WhitepaperData): Table2Report {
  const evaluation = evaluateOthr(data)
  return {
    meta: buildMeta(data),
    facts: buildFacts(evaluation),
    issues: getTable2Issues(evaluation),
  }
}
