/**
 * Applicability conditions and requirement rules for the OTHR (Table 2) form.
 *
 * Requirements mirror ESMA's Table 2 formula linkbase (TABLE2_ASSERTIONS):
 * an ERROR assertion makes a field required ('error'), a WARNING assertion
 * makes it recommended ('warning'). A few rules come from the regulation
 * itself rather than from ESMA's linkbase; they are listed in APP_RULES with
 * their legal source.
 *
 * Deliberate deviations (finding 59): ESMA's linkbase makes 09, F.13, F.14
 * and G.13 unconditional ERRORs although the ITS describes them as "where
 * available" or conditional. The app never invents values for them. When the
 * ITS condition does not apply and the field is empty, the user gets a
 * warning that explains ESMA's rule and that the file will fail it, so they
 * can decide whether to state something themselves.
 */
import { TABLE2_ASSERTIONS } from '@/lib/othr/table2-schema'
import type { WhitepaperData } from '@/lib/types/whitepaper'

// ---------------------------------------------------------------------------
// Conditions (applicability)
// ---------------------------------------------------------------------------

/**
 * Part A is reported unless the operator of a trading platform draws up the
 * white paper. While the role (02) is unanswered, Part A is shown because it
 * is the common case; the missing role is reported separately.
 */
export function reportsPartA(data: WhitepaperData): boolean {
  return data.generalInfo.responsiblePersonRole !== 'tradingPlatformOperator'
}

/** Part C is reported only when the operator of a trading platform files. */
export function reportsPartC(data: WhitepaperData): boolean {
  return data.generalInfo.responsiblePersonRole === 'tradingPlatformOperator'
}

/** Part B (other than B.1) is reported only when the issuer is different. */
export function reportsPartB(data: WhitepaperData): boolean {
  return data.partB.isDifferentFromOfferor === true
}

export function isOfferToPublic(data: WhitepaperData): boolean {
  return data.partE.publicOfferingType === 'OfferToPublic'
}

export function isAdmissionToTrading(data: WhitepaperData): boolean {
  return data.partE.publicOfferingType === 'AdmissionToTrading'
}

/**
 * True when F.12 names a language other than English. The export declares
 * xml:lang="en" (lib/othr/facts.ts), which must match the text (Reporting
 * Manual Guidance 2.4.2). Every listed language must be English, e.g.
 * 'English', 'EN' or 'English (EN)'; 'English, German' is not.
 */
export function namesNonEnglishLanguage(value: string): boolean {
  const parts = value
    .toLowerCase()
    .split(/[,;/&+\n]|\band\b/)
    .map((part) => part.replace(/[^a-z]+/g, ' ').trim())
    .filter(Boolean)
  return parts.some((part) => part !== 'en' && !/\benglish\b/.test(part))
}

export function hasOfferingType(data: WhitepaperData): boolean {
  return data.partE.publicOfferingType !== ''
}

/**
 * Article 4(2) of Delegated Regulation (EU) 2025/422: the supplementary
 * indicators S.10 to S.16 are mandatory where the yearly energy consumption
 * reported in S.8 exceeds 500 000 kWh.
 */
export const ENERGY_THRESHOLD_KWH = 500_000

export function exceedsEnergyThreshold(data: WhitepaperData): boolean {
  const value = data.partJ.energyConsumption
  return typeof value === 'number' && value > ENERGY_THRESHOLD_KWH
}

// ---------------------------------------------------------------------------
// Requirements
// ---------------------------------------------------------------------------

export type RequirementSeverity = 'error' | 'warning'

export interface Requirement {
  severity: RequirementSeverity
  /** ESMA assertion id (TABLE2_ASSERTIONS) or an APP_RULES id */
  rule: string
  /** Overrides the rule's message */
  message?: string
}

/** What a requirement predicate can see: the data and the facts that will be reported. */
export interface RuleContext {
  data: WhitepaperData
  /** True when the mapping entry with this key produces a fact. */
  reported: (key: string) => boolean
}

export type RequirementFn = (ctx: RuleContext) => Requirement | null

/** Rules that do not come from ESMA's linkbase, with their source. */
export const APP_RULES: Record<string, string> = {
  'DR2025/422-Art4(2)':
    'The yearly energy consumption reported in S.8 exceeds 500 000 kWh, so the supplementary indicators S.10 to S.16 must be provided (Article 4(2) of Delegated Regulation (EU) 2025/422).',
  'DR2025/422-Art4(2)-methodology':
    'When supplementary indicators are provided, the corresponding sources and methodologies must also be provided (Article 4(2), second subparagraph, of Delegated Regulation (EU) 2025/422).',
  'DR2025/422-Art4(3)-methodology':
    'When optional indicators are provided, the corresponding sources and methodologies must also be provided (Article 4(3) of Delegated Regulation (EU) 2025/422).',
  'DR2025/422-period':
    'The end of the period (S.7) should not be earlier than its beginning (S.6).',
  'APP-filing-role':
    'Choose who draws up the white paper (02). It decides the wording of statement 02 and whether Part A or Part C is reported.',
  'APP-entity-identifier':
    'The reporting entity has neither a valid LEI nor a national identifier. One of them identifies the entity in every XBRL context of the exported file.',
  'APP-currency':
    'Select the currency of this amount; monetary amounts are reported with an ISO 4217 currency.',
  'APP-utility-consistency':
    'D.6 and G.6 both ask whether the white paper concerns utility tokens, but the answers differ. Check both answers.',
  'APP-admission-consistency':
    'E.1 says the white paper concerns an admission to trading, but G.9 says admission to trading is not sought. Check both answers.',
  'APP-role-offeror-admission':
    "02 says the offeror draws up the white paper, but E.1 says it concerns an admission to trading only. If no offer to the public is made, choose 'Person seeking admission to trading' in 02, so statement 02 names the right person.",
  'APP-role-admission-offer':
    "02 says a person seeking admission to trading draws up the white paper, but E.1 says it concerns an offer to the public. If the crypto-asset is offered to the public, choose 'Offeror' in 02, so statement 02 names the right person.",
  'APP-role-operator-offer':
    'The operator of a trading platform draws up a white paper only for an admission to trading (Article 5(2) and (3) of Regulation (EU) 2023/1114), but E.1 says it concerns an offer to the public. Check 02 and E.1.',
  'APP-home-in-host':
    'F.19 lists the home Member State (F.18). A host Member State is a Member State other than the home Member State (Article 3(1), point (34), of Regulation (EU) 2023/1114). Remove it from F.19.',
  'APP-markdown-plain':
    'This text is too long or too densely formatted to convert safely, so it will be exported as plain text without its Markdown formatting. All words are kept. Shorten the text or split it into paragraphs to keep the formatting.',
  'APP-language':
    'F.12 names a language other than English. This tool produces white papers in English only, and the exported file declares its language as English (xml:lang="en"), as the Reporting Manual requires the declared language to match the text (Guidance 2.4.2). Enter English in F.12; a white paper in another language needs its own file.',
  'ITS-E37-E40-offer':
    "The ITS (Table 2, Part E) asks for this information for an offer to the public too. ESMA's validation checks it only for an admission to trading (rules E1ConditionalRuleE37 to E1ConditionalRuleE40), so the file passes ESMA's validation without it, but the white paper would lack information the ITS requires.",
  'ITS-E13-E14-admission':
    "The ITS (Table 2, E.13 and E.14) asks for the targeted holders and holder restrictions for an admission to trading as well as for an offer to the public. ESMA's validation checks them only for an offer to the public.",
  'ITS-B11-issuer':
    "The ITS asks for the business or professional activity of the issuer (B.11) whenever the issuer is different from the offeror or person seeking admission to trading. ESMA's validation rule B1B7ConditionalRuleB11 checks it only when no issuer LEI (B.7) is given, so the file passes ESMA's validation without it.",
  'APP-personal-data':
    'The white paper names members of a management body, which is personal data. Check the answer to F.16 Personal data flag.',
  'APP-unused-part-a':
    'Part A contains data, but the operator of the trading platform draws up this white paper, so only Part C is reported. The Part A data is kept in the draft but not exported (ESMA rule PartAConditionalRulePartC).',
  'APP-unused-part-c':
    'Part C contains data, but only Part A is reported for an offeror or a person seeking admission to trading. The Part C data is kept in the draft but not exported (ESMA rule PartAConditionalRulePartC).',
  'ESMA-09-where-applicable':
    "Field 09 is empty. The ITS limits it to utility tokens, but ESMA's validation rule I09PresenceRule expects it in every Table 2 white paper, so the exported file will fail that rule. If you want to pass it, state in 09 that the information does not apply; the app does not fill this in for you.",
  'ESMA-F13-where-available':
    "F.13 is empty. The ITS asks for a Digital Token Identifier only where one is available, but ESMA's validation rule F13PresenceRule expects it in every Table 2 white paper, so the exported file will fail that rule. Without a DTI, D.2, D.3, F.7 and H.1 are required instead.",
  'ESMA-F14-where-available':
    "F.14 is empty. The ITS asks for a functionally fungible group DTI only where one is available, but ESMA's validation rule F14PresenceRule expects it in every Table 2 white paper, so the exported file will fail that rule.",
  'ESMA-G13-conditional':
    "G.13 is empty. The ITS asks for it only when G.12 is 'Yes', but ESMA's validation rule G13PresenceRule expects it in every Table 2 white paper, so the exported file will fail that rule. If you want to pass it, state in G.13 that the crypto-asset has no supply adjustment protocols; the app does not fill this in for you.",
}

const ASSERTION_MESSAGES: ReadonlyMap<string, string> = new Map(
  TABLE2_ASSERTIONS.map((assertion) => [assertion.id, assertion.message])
)

export function getRuleMessage(requirement: Requirement): string {
  return (
    requirement.message ??
    ASSERTION_MESSAGES.get(requirement.rule) ??
    APP_RULES[requirement.rule] ??
    'This field is required.'
  )
}

export function isEsmaRule(rule: string): boolean {
  return ASSERTION_MESSAGES.has(rule)
}

/** Required (ESMA ERROR rule) whenever the field applies. */
export function required(rule: string): RequirementFn {
  return () => ({ severity: 'error', rule })
}

/** Recommended (ESMA WARNING rule) whenever the field applies. */
export function recommended(rule: string): RequirementFn {
  return () => ({ severity: 'warning', rule })
}

/** Required or recommended when the predicate holds. */
export function requiredWhen(
  predicate: (ctx: RuleContext) => boolean,
  rule: string,
  severity: RequirementSeverity = 'error',
  message?: string
): RequirementFn {
  return (ctx) => (predicate(ctx) ? { severity, rule, message } : null)
}

/** First non-null requirement of the given rules. */
export function firstOf(...rules: RequirementFn[]): RequirementFn {
  return (ctx) => {
    for (const rule of rules) {
      const result = rule(ctx)
      if (result) return result
    }
    return null
  }
}

/** Shorthand: required when the mapping entry `key` is not reported. */
export function requiredWithout(key: string, rule: string): RequirementFn {
  return requiredWhen((ctx) => !ctx.reported(key), rule)
}

/** Shorthand: required when the mapping entry `key` is reported. */
export function requiredWith(
  key: string,
  rule: string,
  severity: RequirementSeverity = 'error'
): RequirementFn {
  return requiredWhen((ctx) => ctx.reported(key), rule, severity)
}
