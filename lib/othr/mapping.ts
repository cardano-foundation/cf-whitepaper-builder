/**
 * Declarative mapping of every reportable Table 2 concept (TABLE2_NODES with
 * abstract === false) to the OTHR form data.
 *
 * Each entry names the concept, the form value it is read from (`key`, a
 * dotted path into WhitepaperData; for line items of the repeatable tables
 * `row` names the list and the item field), when it applies (`applies`;
 * values of fields that do not apply are never reported or counted) and its
 * requirement (`requirement`, see lib/othr/rules.ts). lib/othr/mapping.test.ts
 * fails if a reportable concept is unmapped or mapped twice.
 *
 * There are no 'not collected' entries: every reportable concept has a
 * source. Fixed statements (00, 03, 04, 06, 07, E.15) and derived values (02
 * from the filing role, 05 from D.6, F.4) are `computed`.
 */
import {
  PERSON_TYPE_URIS,
  PLACEMENT_FORM_URIS,
  PUBLIC_OFFERING_TYPE_URIS,
  SUBMISSION_TYPE_URIS,
  TARGETED_HOLDERS_URIS,
  WHITE_PAPER_TYPE_LABEL,
  WHITE_PAPER_TYPE_URI,
} from '@/lib/othr/enums'
import {
  APP_RULES,
  type RequirementFn,
  exceedsEnergyThreshold,
  firstOf,
  hasOfferingType,
  isAdmissionToTrading,
  isOfferToPublic,
  recommended,
  reportsPartA,
  reportsPartB,
  reportsPartC,
  required,
  requiredWhen,
  requiredWith,
  requiredWithout,
} from '@/lib/othr/rules'
import {
  STATEMENT_03,
  STATEMENT_04,
  STATEMENT_05,
  STATEMENT_06,
  STATEMENT_07,
  STATEMENT_E15,
  getStatement02,
} from '@/lib/othr/statements'
import type { Table2FactValue } from '@/lib/othr/types'
import type { SectionId, WhitepaperData } from '@/lib/types/whitepaper'
import {
  PERSON_TYPES,
  PLACEMENT_FORMS,
  PUBLIC_OFFERING_TYPES,
  SUBMISSION_TYPES,
  TARGETED_HOLDERS,
} from '@/lib/types/whitepaper'

export type RowList =
  | 'partA.managementBodyMembers'
  | 'partB.managementBodyMembers'
  | 'partC.managementBodyMembers'
  | 'partD.personsInvolved'

export type NumberKind =
  | 'integer'
  | 'decimal'
  | 'monetary'
  | 'percent'
  | 'energy'
  | 'ghgEmissions'
  | 'mass'
  | 'volume'

/** Format checks for string concepts (the taxonomy types them as plain strings). */
export type TextFormat = 'email' | 'phone' | 'url' | 'dti' | 'mic'

interface MappingBase {
  /** Taxonomy concept, e.g. 'mica:NameOfOtherTokenOfferor' */
  qname: string
  /**
   * Dotted path of the form value, e.g. 'partA.registeredAddress.country'.
   * For row entries it is '<list>.<field>' and the value is read per item.
   */
  key: string
  /** Label with the ITS field code, as shown in the form and in issues */
  label: string
  sectionId: SectionId
  /** Whether the field is part of this white paper; defaults to always. */
  applies?: (data: WhitepaperData) => boolean
  /** Required/recommended rule; none means optional. */
  requirement?: RequirementFn
  /** Line item of a typed-axis table */
  row?: { list: RowList; field: string }
}

export type Table2Mapping =
  | (MappingBase & { kind: 'text'; format?: TextFormat })
  | (MappingBase & { kind: 'markdown' })
  | (MappingBase & { kind: 'date' })
  | (MappingBase & { kind: 'boolean' })
  | (MappingBase & { kind: 'lei' })
  | (MappingBase & {
      kind: 'number'
      numberKind: NumberKind
      min?: number
      max?: number
      /** Path of the ISO 4217 code that is the unit of a monetary amount */
      currencyKey?: string
    })
  | (MappingBase & {
      kind: 'enum'
      options: readonly { code: string; name: string }[]
      uris: Readonly<Record<string, string>>
    })
  | (MappingBase & { kind: 'country' })
  | (MappingBase & { kind: 'memberState' })
  | (MappingBase & { kind: 'memberStateSet' })
  | (MappingBase & { kind: 'currency' })
  | (MappingBase & {
      kind: 'computed'
      compute: (data: WhitepaperData) => Table2FactValue | null
    })

export type MappingKind = Table2Mapping['kind']

type Options = Pick<MappingBase, 'applies' | 'requirement' | 'row'>

const M = 'mica:'

function base(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options
): MappingBase {
  return { qname: M + local, key, label, sectionId, ...options }
}

function text(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options & { format?: TextFormat } = {}
): Table2Mapping {
  const { format, ...rest } = options
  return { ...base(sectionId, key, local, label, rest), kind: 'text', format }
}

function markdown(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options = {}
): Table2Mapping {
  return { ...base(sectionId, key, local, label, options), kind: 'markdown' }
}

function date(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options = {}
): Table2Mapping {
  return { ...base(sectionId, key, local, label, options), kind: 'date' }
}

function bool(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options = {}
): Table2Mapping {
  return { ...base(sectionId, key, local, label, options), kind: 'boolean' }
}

function lei(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options = {}
): Table2Mapping {
  return { ...base(sectionId, key, local, label, options), kind: 'lei' }
}

function num(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  numberKind: NumberKind,
  options: Options & { min?: number; max?: number; currencyKey?: string } = {}
): Table2Mapping {
  const { min, max, currencyKey, ...rest } = options
  return {
    ...base(sectionId, key, local, label, rest),
    kind: 'number',
    numberKind,
    min: min ?? (numberKind === 'decimal' ? undefined : 0),
    max: max ?? (numberKind === 'percent' ? 100 : undefined),
    currencyKey,
  }
}

function enumeration(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: readonly { code: string; name: string }[],
  uris: Readonly<Record<string, string>>,
  extra: Options = {}
): Table2Mapping {
  return {
    ...base(sectionId, key, local, label, extra),
    kind: 'enum',
    options,
    uris,
  }
}

function country(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  options: Options = {}
): Table2Mapping {
  return { ...base(sectionId, key, local, label, options), kind: 'country' }
}

function computed(
  sectionId: SectionId,
  key: string,
  local: string,
  label: string,
  compute: (data: WhitepaperData) => Table2FactValue | null,
  options: Options = {}
): Table2Mapping {
  return {
    ...base(sectionId, key, local, label, options),
    kind: 'computed',
    compute,
  }
}

const statement = (value: string): Table2FactValue => ({
  kind: 'statement',
  text: value,
})

// --- shared conditions ------------------------------------------------------

const partA = { applies: reportsPartA }
const partB = { applies: reportsPartB }
const partC = { applies: reportsPartC }
const offer = { applies: isOfferToPublic }

const whenUtility = (data: WhitepaperData) =>
  data.partD.utilityTokenClassification === true

const offerWith = (predicate: (data: WhitepaperData) => boolean) => ({
  applies: (data: WhitepaperData) => isOfferToPublic(data) && predicate(data),
})

/** Required for an offer to the public (E1ConditionalRule…). */
const reqIfOffer = (rule: string): RequirementFn =>
  requiredWhen((ctx) => isOfferToPublic(ctx.data), rule)
const reqIfAdmission = (rule: string): RequirementFn =>
  requiredWhen((ctx) => isAdmissionToTrading(ctx.data), rule)
const recIfAdmission = (rule: string): RequirementFn =>
  requiredWhen((ctx) => isAdmissionToTrading(ctx.data), rule, 'warning')

/**
 * E.37 to E.40: ESMA's rule (error) for an admission to trading, and the
 * ITS requirement for an offer to the public, which ESMA's linkbase omits.
 */
const reqForOfferOrAdmission = (esmaRule: string): RequirementFn =>
  firstOf(
    reqIfAdmission(esmaRule),
    requiredWhen((ctx) => isOfferToPublic(ctx.data), 'ITS-E37-E40-offer')
  )

/**
 * E.13, E.14: ESMA's rule (error) for an offer to the public; the ITS also
 * covers an admission to trading, which is recommended here.
 */
const reqForOfferRecForAdmission = (esmaRule: string): RequirementFn =>
  firstOf(
    reqIfOffer(esmaRule),
    requiredWhen(
      (ctx) => isAdmissionToTrading(ctx.data),
      'ITS-E13-E14-admission',
      'warning'
    )
  )

const anyReported =
  (...keys: string[]) =>
  (ctx: { reported: (key: string) => boolean }) =>
    keys.some((key) => ctx.reported(key))

// --- entity blocks (Parts A, B, C share the address shape) ------------------

function entityAddress(
  sectionId: 'partA' | 'partB' | 'partC',
  code: string,
  kind: 'registeredAddress' | 'headOffice',
  locals: { address: string; country: string; subdivision: string },
  options: (field: 'address' | 'country' | 'subdivision') => Options
): Table2Mapping[] {
  const title =
    kind === 'registeredAddress' ? 'Registered address' : 'Head office'
  const key = `${sectionId}.${kind}`
  return [
    text(
      sectionId,
      `${key}.address`,
      locals.address,
      `${code} ${title}`,
      options('address')
    ),
    country(
      sectionId,
      `${key}.country`,
      locals.country,
      `${code} ${title}: country`,
      options('country')
    ),
    text(
      sectionId,
      `${key}.subdivision`,
      locals.subdivision,
      `${code} ${title}: sub-division`,
      options('subdivision')
    ),
  ]
}

function members(
  sectionId: 'partA' | 'partB' | 'partC',
  code: string,
  locals: { identity: string; address: string; function: string },
  applies: (data: WhitepaperData) => boolean,
  rules: { identity: string; address: string; function: string }
): Table2Mapping[] {
  const list = `${sectionId}.managementBodyMembers` as RowList
  const entry = (
    field: 'identity' | 'businessAddress' | 'function',
    local: string,
    title: string,
    rule: string
  ) =>
    text(
      sectionId,
      `${list}.${field}`,
      local,
      `${code} Members of the management body: ${title}`,
      {
        applies,
        row: { list, field },
        requirement: required(rule),
      }
    )
  return [
    entry('identity', locals.identity, 'identity', rules.identity),
    entry('businessAddress', locals.address, 'business address', rules.address),
    entry('function', locals.function, 'function', rules.function),
  ]
}

// ---------------------------------------------------------------------------

const GENERAL: Table2Mapping[] = [
  computed(
    'generalInfo',
    'generalInfo.tableOfContent',
    'TableOfContentForOtherTokenWhitePaper',
    '00 Table of contents',
    () => ({ kind: 'boolean', value: true })
  ),
  date(
    'generalInfo',
    'generalInfo.notificationDate',
    'DateOfNotificationForOtherTokenWhitePaper',
    '01 Date of notification',
    {
      requirement: required('I01PresenceRule'),
    }
  ),
  computed(
    'generalInfo',
    'generalInfo.responsiblePersonRole',
    'StatementEnsuringComplianceWithUnderlyingRegulation',
    '02 Statement in accordance with Article 6(3)',
    (data) => {
      const text = getStatement02(data.generalInfo.responsiblePersonRole)
      return text ? statement(text) : null
    },
    {
      requirement: () => ({
        severity: 'error',
        rule: 'I02PresenceRule',
        message: APP_RULES['APP-filing-role'],
      }),
    }
  ),
  computed(
    'generalInfo',
    'generalInfo.complianceStatement',
    'ComplianceStatementAboutManagementConfirmation',
    '03 Compliance statement in accordance with Article 6(6)',
    () => statement(STATEMENT_03)
  ),
  computed(
    'generalInfo',
    'generalInfo.potentialRisksStatement',
    'StatementAboutPotentialRisks',
    '04 Statement in accordance with Article 6(5), points (a), (b), (c)',
    () => statement(STATEMENT_04)
  ),
  computed(
    'generalInfo',
    'generalInfo.regulatoryStatement',
    'StatementAboutExchangeabilityForOtherToken',
    '05 Statement in accordance with Article 6(5), point (d)',
    // 'true' with the statement for utility tokens, 'false' (not applicable)
    // otherwise. Unanswered D.6 is reported as missing on D.6 itself.
    (data) => {
      const utility = data.partD.utilityTokenClassification
      if (utility === true) return statement(STATEMENT_05)
      if (utility === false) return { kind: 'boolean', value: false }
      return null
    }
  ),
  computed(
    'generalInfo',
    'generalInfo.compensationStatement',
    'StatementAboutCompensationAndGuaranteeForOtherToken',
    '06 Statement in accordance with Article 6(5), points (e) and (f)',
    () => statement(STATEMENT_06)
  ),
]

const SUMMARY: Table2Mapping[] = [
  computed(
    'summary',
    'summary.warningStatement',
    'ClarificationRegardingOtherTokenOfferTerms',
    '07 Warning in accordance with Article 6(7)',
    () => statement(STATEMENT_07)
  ),
  markdown(
    'summary',
    'summary.cryptoAssetCharacteristics',
    'DescriptionOfCharacteristicsOfOtherTokenExplanatory',
    '08 Characteristics of the crypto-asset',
    {
      requirement: required('I08PresenceRule'),
    }
  ),
  markdown(
    'summary',
    'summary.utilityTokenInfo',
    'DescriptionOfFurtherInformationAboutUtilityTokensExplanatory',
    '09 Further information about utility tokens',
    {
      requirement: firstOf(
        requiredWhen((ctx) => whenUtility(ctx.data), 'I09PresenceRule'),
        requiredWhen(
          (ctx) => !ctx.reported('summary.utilityTokenInfo'),
          'I09PresenceRule',
          'warning',
          APP_RULES['ESMA-09-where-applicable']
        )
      ),
    }
  ),
  markdown(
    'summary',
    'summary.keyOfferInfo',
    'OfferDescriptionExplanatory',
    '10 Key information about the offer to the public or admission to trading',
    {
      requirement: required('I10PresenceRule'),
    }
  ),
]

const noLeiA = (rule: string) => ({
  ...partA,
  requirement: requiredWithout('partA.legalEntityIdentifier', rule),
})

const PART_A: Table2Mapping[] = [
  text('partA', 'partA.name', 'NameOfOtherTokenOfferor', 'A.1 Name', {
    ...partA,
    requirement: required('A1PresenceRule'),
  }),
  text(
    'partA',
    'partA.legalForm',
    'OfferorsLegalForm',
    'A.2 Legal form',
    noLeiA('A6ConditionalRuleA2')
  ),
  ...entityAddress(
    'partA',
    'A.3',
    'registeredAddress',
    {
      address: 'OfferorsRegisteredAddress',
      country: 'OfferorsRegisteredCountry',
      subdivision: 'OfferorsRegisteredCountrySubdivision',
    },
    (field) =>
      noLeiA(
        field === 'address'
          ? 'A6ConditionalRuleA3'
          : field === 'country'
            ? 'A6ConditionalRuleA3Country'
            : 'A6ConditionalRuleA3Subdivision'
      )
  ),
  ...entityAddress(
    'partA',
    'A.4',
    'headOffice',
    {
      address: 'OfferorsHeadOffice',
      country: 'OfferorsHeadOfficeCountry',
      subdivision: 'OfferorsHeadOfficeCountrySubdivision',
    },
    (field) =>
      noLeiA(
        field === 'address'
          ? 'A6ConditionalRuleA4'
          : field === 'country'
            ? 'A6ConditionalRuleA4Country'
            : 'A6ConditionalRuleA4Subdivision'
      )
  ),
  date(
    'partA',
    'partA.registrationDate',
    'OfferorsRegistrationDate',
    'A.5 Registration date',
    { ...partA, requirement: required('A5PresenceRule') }
  ),
  lei(
    'partA',
    'partA.legalEntityIdentifier',
    'OfferorsLegalEntityIdentifier',
    'A.6 Legal entity identifier',
    {
      ...partA,
      requirement: requiredWithout(
        'partA.nationalIdentifier',
        'A7ConditionalRuleA6'
      ),
    }
  ),
  text(
    'partA',
    'partA.nationalIdentifier',
    'OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    'A.7 Another identifier required pursuant to applicable national law',
    {
      ...partA,
      requirement: requiredWithout(
        'partA.legalEntityIdentifier',
        'A6ConditionalRuleA7'
      ),
    }
  ),
  text(
    'partA',
    'partA.contactPhone',
    'OfferorsContactTelephoneNumber',
    'A.8 Contact telephone number',
    { ...partA, format: 'phone', requirement: recommended('A8PresenceRule') }
  ),
  text(
    'partA',
    'partA.emailAddress',
    'OfferorsEmailAddress',
    'A.9 E-mail address',
    { ...partA, format: 'email', requirement: recommended('A9PresenceRule') }
  ),
  num(
    'partA',
    'partA.responseTimeDays',
    'OfferorsResponseTimeDays',
    'A.10 Response time (days)',
    'integer',
    { ...partA, min: 0, max: 999, requirement: required('A10PresenceRule') }
  ),
  text(
    'partA',
    'partA.parentCompany',
    'IdentificationOfOfferorsParentCompany',
    'A.11 Parent company',
    noLeiA('A6ConditionalRuleA11')
  ),
  ...members(
    'partA',
    'A.12',
    {
      identity: 'IdentityOfOfferorsManagementBodyMemberForOtherToken',
      address: 'BusinessAddressOfOfferorsManagementBodyMemberForOtherToken',
      function: 'FunctionOfOfferorsManagementBodyMemberForOtherToken',
    },
    reportsPartA,
    {
      identity: 'A12IdentityPresenceRule',
      address: 'A12BusinessAddressPresenceRule',
      function: 'A12FunctionPresenceRule',
    }
  ),
  markdown(
    'partA',
    'partA.businessActivity',
    'OfferorsBusinessActivityExplanatory',
    'A.13 Business activity',
    { ...partA, requirement: required('A13PresenceRule') }
  ),
  markdown(
    'partA',
    'partA.parentCompanyBusinessActivity',
    'ParentCompanyBusinessActivityOfOfferorSideExplanatory',
    'A.14 Parent company business activity',
    {
      ...partA,
      requirement: requiredWith(
        'partA.parentCompany',
        'A11ConditionalRuleA14',
        'warning'
      ),
    }
  ),
  bool(
    'partA',
    'partA.establishedPastThreeYears',
    'NewlyEstablishedOfferorsIndicator',
    'A.15 Established for the past three years',
    { ...partA, requirement: required('A15PresenceRule') }
  ),
  markdown(
    'partA',
    'partA.financialConditionThreeYears',
    'InformationAboutOfferorsFinancialConditionForPastThreeYearsExplanatory',
    'A.16 Financial condition for the past three years',
    {
      applies: (data) =>
        reportsPartA(data) && data.partA.establishedPastThreeYears === true,
      requirement: required('A15ConditionalRuleA16'),
    }
  ),
  markdown(
    'partA',
    'partA.financialConditionSinceRegistration',
    'InformationAboutOfferorsFinancialConditionSinceRegistrationExplanatory',
    'A.17 Financial condition since registration',
    {
      applies: (data) =>
        reportsPartA(data) && data.partA.establishedPastThreeYears === false,
      requirement: required('A15ConditionalRuleA17'),
    }
  ),
]

const noLeiB = (rule: string) => ({
  ...partB,
  requirement: requiredWithout('partB.legalEntityIdentifier', rule),
})

const PART_B: Table2Mapping[] = [
  bool(
    'partB',
    'partB.isDifferentFromOfferor',
    'IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading',
    'B.1 Issuer different from offeror or person seeking admission to trading',
    {
      requirement: required('B1PresenceRule'),
    }
  ),
  text('partB', 'partB.name', 'NameOfOtherTokenIssuer', 'B.2 Name', {
    ...partB,
    requirement: required('B1trueConditionalRuleB2'),
  }),
  text(
    'partB',
    'partB.legalForm',
    'IssuersLegalForm',
    'B.3 Legal form',
    noLeiB('B7B1ConditionalRuleB3')
  ),
  ...entityAddress(
    'partB',
    'B.4',
    'registeredAddress',
    {
      address: 'IssuersRegisteredAddress',
      country: 'IssuersRegisteredCountry',
      subdivision: 'IssuersRegisteredCountrySubdivision',
    },
    (field) =>
      noLeiB(
        field === 'address'
          ? 'B1B7ConditionalRuleB4'
          : field === 'country'
            ? 'B1B7ConditionalRuleB4Country'
            : 'B1B7ConditionalRuleB4Subdivision'
      )
  ),
  ...entityAddress(
    'partB',
    'B.5',
    'headOffice',
    {
      address: 'IssuersHeadOffice',
      country: 'IssuersHeadOfficeCountry',
      subdivision: 'IssuersHeadOfficeCountrySubdivision',
    },
    (field) =>
      noLeiB(
        field === 'address'
          ? 'B1B7ConditionalRuleB5'
          : field === 'country'
            ? 'B1B7ConditionalRuleB5Country'
            : 'B1B7ConditionalRuleB5Subdivision'
      )
  ),
  date(
    'partB',
    'partB.registrationDate',
    'IssuersRegistrationDate',
    'B.6 Registration date',
    { ...partB, requirement: recommended('B1trueConditionalRuleB6') }
  ),
  lei(
    'partB',
    'partB.legalEntityIdentifier',
    'IssuersLegalEntityIdentifier',
    'B.7 Legal entity identifier',
    {
      ...partB,
      requirement: requiredWithout(
        'partB.nationalIdentifier',
        'B1B8ConditionalRuleB7'
      ),
    }
  ),
  text(
    'partB',
    'partB.nationalIdentifier',
    'IssuersAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    'B.8 Another identifier required pursuant to applicable national law',
    noLeiB('B1B7ConditionalRuleB8')
  ),
  text(
    'partB',
    'partB.parentCompany',
    'IdentificationOfIssuersParentCompany',
    'B.9 Parent company',
    noLeiB('B1B7ConditionalRuleB9')
  ),
  ...members(
    'partB',
    'B.10',
    {
      identity: 'IdentityOfIssuersManagementBodyMemberForOtherToken',
      address: 'BusinessAddressOfIssuersManagementBodyMemberForOtherToken',
      function: 'FunctionOfIssuersManagementBodyMemberForOtherToken',
    },
    reportsPartB,
    {
      identity: 'B1trueConditionalRuleB10Identity',
      address: 'B1trueConditionalRuleB10Address',
      function: 'B1trueConditionalRuleB10Function',
    }
  ),
  markdown(
    'partB',
    'partB.businessActivity',
    'IssuersBusinessActivityExplanatory',
    'B.11 Business activity',
    {
      ...partB,
      // ESMA requires B.11 only without an issuer LEI; the ITS always asks
      // for it, so it stays recommended when B.7 is given.
      requirement: firstOf(
        requiredWithout(
          'partB.legalEntityIdentifier',
          'B1B7ConditionalRuleB11'
        ),
        recommended('ITS-B11-issuer')
      ),
    }
  ),
  markdown(
    'partB',
    'partB.parentCompanyBusinessActivity',
    'ParentCompanyBusinessActivityOfIssuerSideExplanatory',
    'B.12 Parent company business activity',
    {
      ...partB,
      requirement: requiredWith(
        'partB.parentCompany',
        'B1B9ConditionalRuleB12',
        'warning'
      ),
    }
  ),
]

const noLeiC = (rule: string) => ({
  ...partC,
  requirement: requiredWithout('partC.legalEntityIdentifier', rule),
})

const PART_C: Table2Mapping[] = [
  text('partC', 'partC.name', 'NameOfOtherTokenOperator', 'C.1 Name', {
    ...partC,
    requirement: required('C1PresenceRule'),
  }),
  text(
    'partC',
    'partC.legalForm',
    'OperatorsLegalForm',
    'C.2 Legal form',
    noLeiC('C6ConditionalRuleC2')
  ),
  ...entityAddress(
    'partC',
    'C.3',
    'registeredAddress',
    {
      address: 'OperatorsRegisteredAddress',
      country: 'OperatorsRegisteredCountry',
      subdivision: 'OperatorsRegisteredCountrySubdivision',
    },
    (field) =>
      noLeiC(
        field === 'address'
          ? 'C6ConditionalRuleC3'
          : field === 'country'
            ? 'C6ConditionalRuleC3Country'
            : 'C6ConditionalRuleC3Subdivision'
      )
  ),
  ...entityAddress(
    'partC',
    'C.4',
    'headOffice',
    {
      address: 'OperatorsHeadOffice',
      country: 'OperatorsHeadOfficeCountry',
      subdivision: 'OperatorsHeadOfficeCountrySubdivision',
    },
    (field) =>
      noLeiC(
        field === 'address'
          ? 'C6ConditionalRuleC4'
          : field === 'country'
            ? 'C6ConditionalRuleC4Country'
            : 'C6ConditionalRuleC4Subdivision'
      )
  ),
  date(
    'partC',
    'partC.registrationDate',
    'OperatorsRegistrationDate',
    'C.5 Registration date',
    { ...partC, requirement: required('C5PresenceRule') }
  ),
  lei(
    'partC',
    'partC.legalEntityIdentifier',
    'OperatorsLegalEntityIdentifier',
    'C.6 Legal entity identifier',
    {
      ...partC,
      requirement: requiredWithout(
        'partC.nationalIdentifier',
        'C7ConditionalRuleC6'
      ),
    }
  ),
  text(
    'partC',
    'partC.nationalIdentifier',
    'OperatorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    'C.7 Another identifier required pursuant to applicable national law',
    noLeiC('C6ConditionalRuleC7')
  ),
  text(
    'partC',
    'partC.parentCompany',
    'IdentificationOfOperatorsParentCompany',
    'C.8 Parent company',
    noLeiC('C6ConditionalRuleC8')
  ),
  markdown(
    'partC',
    'partC.reasonForPreparation',
    'ReasonForCryptoassetWhitePaperPreparationExplanatory',
    'C.9 Reason for crypto-asset white paper preparation',
    { ...partC, requirement: required('C9PresenceRule') }
  ),
  ...members(
    'partC',
    'C.10',
    {
      identity: 'IdentityOfOperatorsManagementBodyMemberForOtherToken',
      address: 'BusinessAddressOfOperatorsManagementBodyMemberForOtherToken',
      function: 'FunctionOfOperatorsManagementBodyMemberForOtherToken',
    },
    reportsPartC,
    {
      identity: 'C10IdentityPresenceRule',
      address: 'C10BusinessAddressPresenceRule',
      function: 'C10FunctionPresenceRule',
    }
  ),
  markdown(
    'partC',
    'partC.operatorBusinessActivity',
    'OperatorsBusinessActivityExplanatory',
    'C.11 Operator business activity',
    { ...partC, requirement: required('C11PresenceRule') }
  ),
  markdown(
    'partC',
    'partC.parentCompanyBusinessActivity',
    'ParentCompanyBusinessActivityOfOperatorSideExplanatory',
    'C.12 Parent company business activity',
    {
      ...partC,
      requirement: requiredWith(
        'partC.parentCompany',
        'C8ConditionalRuleC12',
        'warning'
      ),
    }
  ),
  markdown(
    'partC',
    'partC.otherPersonsDrawingWhitepaper',
    'OtherPersonsDrawingUpCryptoassetWhitePaperExplanatory',
    'C.13 Other persons drawing up the crypto-asset white paper',
    partC
  ),
  markdown(
    'partC',
    'partC.reasonForOtherPersonsDrawing',
    'ReasonForDrawingWhitePaperExplanatory',
    'C.14 Reason for drawing the white paper by other persons',
    {
      ...partC,
      requirement: requiredWith(
        'partC.otherPersonsDrawingWhitepaper',
        'C13ConditionalRuleC14'
      ),
    }
  ),
]

const personRow = (field: string) => ({
  row: { list: 'partD.personsInvolved' as const, field },
})

const PART_D: Table2Mapping[] = [
  text(
    'partD',
    'partD.projectName',
    'NameOfOtherTokenProject',
    'D.1 Crypto-asset project name'
  ),
  text(
    'partD',
    'partD.cryptoAssetName',
    'NameOfOtherToken',
    'D.2 Crypto-asset name',
    {
      requirement: requiredWithout(
        'partF.digitalTokenIdentifier',
        'F13ConditionalRuleD2'
      ),
    }
  ),
  text(
    'partD',
    'partD.abbreviation',
    'OtherTokenProjectAbbreviation',
    'D.3 Abbreviation',
    {
      requirement: requiredWithout(
        'partF.digitalTokenIdentifier',
        'F13ConditionalRuleD3'
      ),
    }
  ),
  markdown(
    'partD',
    'partD.projectDescription',
    'DescriptionOfOtherTokenProjectExplanatory',
    'D.4 Crypto-asset project description',
    { requirement: required('D4PresenceRule') }
  ),
  enumeration(
    'partD',
    'partD.personsInvolved.type',
    'TypeOfPersonInvolvedInImplementationOfOtherToken',
    'D.5 Persons involved: type of person',
    PERSON_TYPES,
    PERSON_TYPE_URIS,
    {
      ...personRow('type'),
      requirement: required('D5TypeOfPersonPresenceRule'),
    }
  ),
  text(
    'partD',
    'partD.personsInvolved.name',
    'NameOfPersonInvolvedInImplementationOfOtherToken',
    'D.5 Persons involved: name',
    {
      ...personRow('name'),
      requirement: required('D5NameOfPersonPresenceRule'),
    }
  ),
  text(
    'partD',
    'partD.personsInvolved.businessAddress',
    'BusinessAddressOfPersonInvolvedInImplementationOfOtherToken',
    'D.5 Persons involved: business address',
    {
      ...personRow('businessAddress'),
      requirement: required('D5BusinessAddressOfPersonPresenceRule'),
    }
  ),
  country(
    'partD',
    'partD.personsInvolved.domicile',
    'DomicileOfCompanyOfPersonInvolvedInImplementationOfOtherToken',
    'D.5 Persons involved: domicile of company',
    {
      ...personRow('domicile'),
      requirement: required('D5DomicileOfCompanyPresenceRule'),
    }
  ),
  bool(
    'partD',
    'partD.utilityTokenClassification',
    'UtilityTokenClassificationForOtherTokenProjectIndicator',
    'D.6 Utility token classification',
    { requirement: required('D6PresenceRule') }
  ),
  markdown(
    'partD',
    'partD.keyFeaturesForUtility',
    'KeyFeaturesOfGoodsOrServicesForUtilityTokenProjectsExplanatory',
    'D.7 Key features of goods or services for utility token projects',
    {
      applies: whenUtility,
      requirement: required('D6ConditionalRuleD7'),
    }
  ),
  markdown(
    'partD',
    'partD.pastMilestones',
    'DescriptionOfPastMilestonesExplanatory',
    'D.8 Plans for the token: past milestones',
    { requirement: recommended('D8PastPresenceRule') }
  ),
  markdown(
    'partD',
    'partD.futureMilestones',
    'DescriptionOfFutureMilestonesExplanatory',
    'D.8 Plans for the token: future milestones',
    { requirement: recommended('D8FuturePresenceRule') }
  ),
  markdown(
    'partD',
    'partD.resourceAllocation',
    'ResourceAllocationExplanatory',
    'D.9 Resource allocation'
  ),
  markdown(
    'partD',
    'partD.plannedUseOfFunds',
    'PlannedUseOfCollectedFundsOrOtherTokensExplanatory',
    'D.10 Planned use of collected funds or crypto-assets'
  ),
]

/** Monetary amount, units and DTI of E.3, E.4, E.5 and E.10. */
function amountGroup(
  code: string,
  title: string,
  keys: { amount: string; currency: string; units: string; dti: string },
  locals: { amount: string; units: string; dti: string },
  rules: { amount?: RequirementFn; units: RequirementFn; dti: RequirementFn }
): Table2Mapping[] {
  return [
    num(
      'partE',
      keys.amount,
      locals.amount,
      `${code} ${title}: amount in currency`,
      'monetary',
      { ...offer, currencyKey: keys.currency, requirement: rules.amount }
    ),
    num(
      'partE',
      keys.units,
      locals.units,
      `${code} ${title}: amount in units`,
      'decimal',
      { ...offer, min: 0, requirement: rules.units }
    ),
    text(
      'partE',
      keys.dti,
      locals.dti,
      `${code} ${title}: digital token identifier`,
      { ...offer, format: 'dti', requirement: rules.dti }
    ),
  ]
}

const PART_E: Table2Mapping[] = [
  enumeration(
    'partE',
    'partE.publicOfferingType',
    'PublicOfferingOrAdmissionToTrading',
    'E.1 Public offering or admission to trading',
    PUBLIC_OFFERING_TYPES,
    PUBLIC_OFFERING_TYPE_URIS,
    {
      requirement: required('E1PresenceRule'),
    }
  ),
  markdown(
    'partE',
    'partE.reasonsForOffer',
    'ReasonsForPublicOfferOrAdmissionToTradingExplanatory',
    'E.2 Reasons for public offer or admission to trading',
    { requirement: required('E2PresenceRule') }
  ),
  ...amountGroup(
    'E.3',
    'Fundraising target',
    {
      amount: 'partE.fundraisingTargetCurrency',
      currency: 'partE.fundraisingTargetCurrencyCode',
      units: 'partE.fundraisingTargetUnits',
      dti: 'partE.fundraisingTargetTokenId',
    },
    {
      amount: 'FundraisingTargetExpressedInCurrency',
      units: 'FundraisingTargetExpressedInUnits',
      dti: 'FundraisingTargetExpressedInUnitsDigitalTokenIdentifier',
    },
    {
      amount: requiredWhen(
        (ctx) =>
          !ctx.reported('partE.fundraisingTargetCurrency') &&
          !(
            ctx.reported('partE.fundraisingTargetUnits') &&
            ctx.reported('partE.fundraisingTargetTokenId')
          ),
        'E1ConditionalRuleE3',
        'warning'
      ),
      units: requiredWith(
        'partE.fundraisingTargetTokenId',
        'E3TokenConditionalRuleE3Units'
      ),
      dti: requiredWith(
        'partE.fundraisingTargetUnits',
        'E3UnitsConditionalRuleE3Token'
      ),
    }
  ),
  ...amountGroup(
    'E.4',
    'Minimum subscription goals',
    {
      amount: 'partE.minSubscriptionCurrency',
      currency: 'partE.minSubscriptionCurrencyCode',
      units: 'partE.minSubscriptionUnits',
      dti: 'partE.minSubscriptionTokenId',
    },
    {
      amount: 'MinimumSubscriptionGoalExpressedInCurrency',
      units: 'MinimumSubscriptionGoalExpressedInUnits',
      dti: 'MinimumSubscriptionGoalExpressedInUnitsDigitalTokenIdentifier',
    },
    {
      units: requiredWith(
        'partE.minSubscriptionTokenId',
        'E4TokenConditionalRuleE4Units'
      ),
      dti: requiredWith(
        'partE.minSubscriptionUnits',
        'E4UnitsConditionalRuleE4Token'
      ),
    }
  ),
  ...amountGroup(
    'E.5',
    'Maximum subscription goals',
    {
      amount: 'partE.maxSubscriptionCurrency',
      currency: 'partE.maxSubscriptionCurrencyCode',
      units: 'partE.maxSubscriptionUnits',
      dti: 'partE.maxSubscriptionTokenId',
    },
    {
      amount: 'MaximumSubscriptionGoalsExpressedInCurrency',
      units: 'MaximumSubscriptionGoalsExpressedInUnits',
      dti: 'MaximumSubscriptionGoalsExpressedInUnitsDigitalTokenIdentifier',
    },
    {
      units: requiredWith(
        'partE.maxSubscriptionTokenId',
        'E5TokenConditionalRuleE5Units'
      ),
      dti: requiredWith(
        'partE.maxSubscriptionUnits',
        'E5UnitsConditionalRuleE5Token'
      ),
    }
  ),
  bool(
    'partE',
    'partE.oversubscriptionAcceptance',
    'OversubscriptionAcceptanceIndicator',
    'E.6 Oversubscription acceptance',
    { ...offer, requirement: recommended('E1ConditionalRuleE6') }
  ),
  markdown(
    'partE',
    'partE.oversubscriptionAllocation',
    'OversubscriptionAllocationExplanatory',
    'E.7 Oversubscription allocation',
    {
      ...offerWith((data) => data.partE.oversubscriptionAcceptance === true),
      requirement: required('E6ConditionalRuleE7'),
    }
  ),
  num('partE', 'partE.issuePrice', 'IssuePrice', 'E.8 Issue price', 'decimal', {
    ...offer,
    min: 0,
    requirement: required('E1ConditionalRuleE8'),
  }),
  {
    ...base(
      'partE',
      'partE.issuePriceCurrency',
      'OfficialCurrencyDeterminingIssuePrice',
      'E.9 Official currency determining the issue price',
      {
        ...offer,
        requirement: requiredWhen(
          (ctx) =>
            ctx.reported('partE.issuePrice') &&
            !ctx.reported('partE.issuePriceOtherToken'),
          'E8E9TokensConditionalRuleE9Currency'
        ),
      }
    ),
    kind: 'currency',
  },
  text(
    'partE',
    'partE.issuePriceOtherToken',
    'AnyOtherOtherTokensDeterminingIssuePrice',
    'E.9 Other crypto-asset determining the issue price (DTI)',
    {
      ...offer,
      format: 'dti',
      requirement: requiredWhen(
        (ctx) =>
          ctx.reported('partE.issuePrice') &&
          !ctx.reported('partE.issuePriceCurrency'),
        'E8E9CurrencyConditionalRuleE9Tokens'
      ),
    }
  ),
  ...amountGroup(
    'E.10',
    'Subscription fee',
    {
      amount: 'partE.subscriptionFeeCurrency',
      currency: 'partE.subscriptionFeeCurrencyCode',
      units: 'partE.subscriptionFeeUnits',
      dti: 'partE.subscriptionFeeTokenId',
    },
    {
      amount: 'SubscriptionFeeExpressedInCurrency',
      units: 'SubscriptionFeeExpressedInUnits',
      dti: 'SubscriptionFeeExpressedInUnitsDigitalTokenIdentifier',
    },
    {
      amount: requiredWhen(
        (ctx) => !ctx.reported('partE.subscriptionFeeTokenId'),
        'E1E10TokenConditionalRuleE10Currency',
        'warning'
      ),
      units: requiredWith(
        'partE.subscriptionFeeTokenId',
        'E1E10TokenConditionalRuleE10Units'
      ),
      dti: requiredWith(
        'partE.subscriptionFeeUnits',
        'E1E10UnitsConditionalRuleE10Token'
      ),
    }
  ),
  markdown(
    'partE',
    'partE.priceMethod',
    'OfferPriceDeterminationMethodExplanatory',
    'E.11 Offer price determination method',
    { ...offer, requirement: required('E1ConditionalRuleE11') }
  ),
  num(
    'partE',
    'partE.totalOfferedTokens',
    'TotalNumberOfOfferedOrTradedOtherTokens',
    'E.12 Total number of offered or traded crypto-assets',
    'integer'
  ),
  enumeration(
    'partE',
    'partE.targetedHolders',
    'TargetedHoldersForOtherToken',
    'E.13 Targeted holders',
    TARGETED_HOLDERS,
    TARGETED_HOLDERS_URIS,
    {
      requirement: reqForOfferRecForAdmission('E1ConditionalRuleE13'),
    }
  ),
  markdown(
    'partE',
    'partE.holderRestrictions',
    'HolderRestrictionsExplanatory',
    'E.14 Holder restrictions',
    { requirement: reqForOfferRecForAdmission('E1ConditionalRuleE14') }
  ),
  computed(
    'partE',
    'partE.reimbursementNotice',
    'ReimbursementNotice',
    'E.15 Reimbursement notice',
    () => statement(STATEMENT_E15),
    offer
  ),
  markdown(
    'partE',
    'partE.refundMechanism',
    'RefundMechanismExplanatory',
    'E.16 Refund mechanism',
    { ...offer, requirement: required('E1ConditionalRuleE16') }
  ),
  markdown(
    'partE',
    'partE.refundTimeline',
    'RefundTimelineExplanatory',
    'E.17 Refund timeline',
    { ...offer, requirement: required('E1ConditionalRuleE17') }
  ),
  markdown(
    'partE',
    'partE.offerPhases',
    'DescriptionOfOtherTokenProjectPhasesExplanatory',
    'E.18 Offer phases',
    { ...offer, requirement: recommended('E1ConditionalRuleE18') }
  ),
  markdown(
    'partE',
    'partE.earlyPurchaseDiscount',
    'DisclosureOfEarlyPurchaseDiscountExplanatory',
    'E.19 Early purchase discount',
    { ...offer, requirement: recommended('E1ConditionalRuleE19') }
  ),
  bool(
    'partE',
    'partE.timeLimitedOffer',
    'TimelimitedOfferIndicator',
    'E.20 Time-limited offer',
    { ...offer, requirement: recommended('E1ConditionalRuleE20') }
  ),
  date(
    'partE',
    'partE.subscriptionPeriodStart',
    'SubscriptionPeriodBeginning',
    'E.21 Subscription period beginning',
    {
      ...offerWith((data) => data.partE.timeLimitedOffer === true),
      requirement: recommended('E20ConditionalRuleE21'),
    }
  ),
  date(
    'partE',
    'partE.subscriptionPeriodEnd',
    'SubscriptionPeriodEnd',
    'E.22 Subscription period end',
    {
      ...offerWith((data) => data.partE.timeLimitedOffer === true),
      requirement: recommended('E20ConditionalRuleE22'),
    }
  ),
  markdown(
    'partE',
    'partE.safeguardingArrangements',
    'SafeguardingArrangementsForOfferedFundsOrOtherTokensExplanatory',
    'E.23 Safeguarding arrangements for offered funds or crypto-assets',
    {
      ...offer,
      requirement: requiredWhen(
        (ctx) => ctx.data.partE.timeLimitedOffer === true,
        'E20ConditionalRuleE23',
        'warning'
      ),
    }
  ),
  markdown(
    'partE',
    'partE.paymentMethods',
    'PaymentMethodsForOtherTokenPurchaseExplanatory',
    'E.24 Payment methods for crypto-asset purchase',
    { ...offer, requirement: required('E1ConditionalRuleE24') }
  ),
  markdown(
    'partE',
    'partE.reimbursementMethods',
    'ValueTransferMethodsForReimbursementExplanatory',
    'E.25 Value transfer methods for reimbursement',
    { ...offer, requirement: required('E1ConditionalRuleE25') }
  ),
  markdown(
    'partE',
    'partE.rightOfWithdrawal',
    'RighOfWithdrawalExplanatory',
    'E.26 Right of withdrawal',
    { ...offer, requirement: recommended('E1ConditionalRuleE26') }
  ),
  markdown(
    'partE',
    'partE.transferOfTokens',
    'TransferOfPurchasedOtherTokensExplanatory',
    'E.27 Transfer of purchased crypto-assets',
    { ...offer, requirement: required('E1ConditionalRuleE27') }
  ),
  text(
    'partE',
    'partE.transferSchedule',
    'TransferTimeSchedule',
    'E.28 Transfer time schedule',
    { ...offer, requirement: required('E1ConditionalRuleE28') }
  ),
  markdown(
    'partE',
    'partE.purchaserRequirements',
    'PurchasersTechnicalRequirementsExplanatory',
    "E.29 Purchaser's technical requirements",
    { ...offer, requirement: required('E1ConditionalRuleE29') }
  ),
  text(
    'partE',
    'partE.caspName',
    'NameOfOtherTokenServiceProvider',
    'E.30 Crypto-asset service provider (CASP) name',
    { ...offer, requirement: required('E1ConditionalRuleE30') }
  ),
  lei(
    'partE',
    'partE.caspIdentifier',
    'OtherTokenServiceProviderIdentifier',
    'E.31 CASP identifier (LEI)',
    { ...offer, requirement: required('E1ConditionalRuleE31') }
  ),
  enumeration(
    'partE',
    'partE.placementForm',
    'PlacementFormForOtherToken',
    'E.32 Placement form',
    PLACEMENT_FORMS,
    PLACEMENT_FORM_URIS,
    {
      ...offer,
      requirement: required('E1ConditionalRuleE32'),
    }
  ),
  text(
    'partE',
    'partE.tradingPlatformName',
    'TradingPlatformsName',
    'E.33 Trading platforms name',
    {
      applies: hasOfferingType,
      requirement: reqIfAdmission('E1ConditionalRuleE33'),
    }
  ),
  text(
    'partE',
    'partE.tradingPlatformMIC',
    'TradingPlatformsIdentifierCode',
    'E.34 Trading platforms market identifier code (MIC)',
    {
      applies: hasOfferingType,
      format: 'mic',
      requirement: reqIfAdmission('E1ConditionalRuleE34'),
    }
  ),
  markdown(
    'partE',
    'partE.tradingPlatformAccess',
    'TradingPlatformsAccessExplanatory',
    'E.35 Trading platforms access',
    {
      applies: hasOfferingType,
      requirement: recIfAdmission('E1ConditionalRuleE35'),
    }
  ),
  markdown(
    'partE',
    'partE.involvedCosts',
    'DescriptionOfInvolvedCostsExplanatory',
    'E.36 Involved costs',
    {
      applies: hasOfferingType,
      requirement: recIfAdmission('E1ConditionalRuleE36'),
    }
  ),
  markdown(
    'partE',
    'partE.offerExpenses',
    'DescriptionOfOfferExpensesExplanatory',
    'E.37 Offer expenses',
    { requirement: reqForOfferOrAdmission('E1ConditionalRuleE37') }
  ),
  markdown(
    'partE',
    'partE.conflictsOfInterest',
    'InformationAboutPotentialConflictsOfInterestForOtherTokenExplanatory',
    'E.38 Conflicts of interest',
    { requirement: reqForOfferOrAdmission('E1ConditionalRuleE38') }
  ),
  markdown(
    'partE',
    'partE.applicableLaw',
    'ApplicableLawForOtherTokenOfferExplanatory',
    'E.39 Applicable law',
    { requirement: reqForOfferOrAdmission('E1ConditionalRuleE39') }
  ),
  markdown(
    'partE',
    'partE.competentCourt',
    'CompetentCourtForOtherTokenOfferExplanatory',
    'E.40 Competent court',
    { requirement: reqForOfferOrAdmission('E1ConditionalRuleE40') }
  ),
]

const PART_F: Table2Mapping[] = [
  text(
    'partF',
    'partF.cryptoAssetType',
    'OtherTokenType',
    'F.1 Crypto-asset type',
    { requirement: required('F1PresenceRule') }
  ),
  markdown(
    'partF',
    'partF.tokenFunctionality',
    'InformationAboutOtherTokenFunctionalityExplanatory',
    'F.2 Crypto-asset functionality',
    { requirement: required('F2PresenceRule') }
  ),
  markdown(
    'partF',
    'partF.plannedFunctionalities',
    'InformationAboutPlannedApplicationOfFunctionalitiesExplanatory',
    'F.3 Planned application of functionalities',
    { requirement: required('F3PresenceRule') }
  ),
  computed(
    'partF',
    'partF.whitepaperType',
    'OtherTokenTypeOfWhitePaper',
    'F.4 Type of crypto-asset white paper',
    () => ({
      kind: 'enum',
      uri: WHITE_PAPER_TYPE_URI,
      label: WHITE_PAPER_TYPE_LABEL,
    })
  ),
  enumeration(
    'partF',
    'partF.submissionType',
    'OtherTokenTypeOfSubmission',
    'F.5 Type of submission',
    SUBMISSION_TYPES,
    SUBMISSION_TYPE_URIS,
    {
      requirement: required('F5PresenceRule'),
    }
  ),
  markdown(
    'partF',
    'partF.tokenCharacteristics',
    'DescriptionOfOtherTokenCharacteristicsExplanatory',
    'F.6 Crypto-asset characteristics',
    { requirement: required('F6PresenceRule') }
  ),
  text(
    'partF',
    'partF.commercialName',
    'OtherTokenIssuersCommercialOrTradingName',
    'F.7 Commercial name or trading name',
    {
      requirement: requiredWithout(
        'partF.digitalTokenIdentifier',
        'F13ConditionalRuleF7'
      ),
    }
  ),
  text(
    'partF',
    'partF.issuerWebsite',
    'OtherTokenIssuersWebsite',
    'F.8 Website of the issuer',
    { format: 'url', requirement: required('F8PresenceRule') }
  ),
  date(
    'partF',
    'partF.startingDate',
    'OtherTokenOfferStartingDate',
    'F.9 Starting date of offer to the public or admission to trading',
    { requirement: required('F9PresenceRule') }
  ),
  date(
    'partF',
    'partF.publicationDate',
    'OtherTokenWhitePaperPublicationDate',
    'F.10 Publication date',
    { requirement: required('F10PresenceRule') }
  ),
  markdown(
    'partF',
    'partF.otherServices',
    'InformationAboutOtherServicesProvidedByOtherTokenIssuerExplanatory',
    'F.11 Any other services provided by the issuer',
    { requirement: required('F11PresenceRule') }
  ),
  text(
    'partF',
    'partF.whitepaperLanguages',
    'InformationAboutLanguagesUsedInOtherTokenWhitePaper',
    'F.12 Language or languages of the white paper',
    { requirement: required('F12PresenceRule') }
  ),
  text(
    'partF',
    'partF.digitalTokenIdentifier',
    'OtherTokenDigitalTokenIdentifierCode',
    'F.13 Digital token identifier (DTI), where available',
    {
      format: 'dti',
      requirement: requiredWhen(
        (ctx) => !ctx.reported('partF.digitalTokenIdentifier'),
        'F13PresenceRule',
        'warning',
        APP_RULES['ESMA-F13-where-available']
      ),
    }
  ),
  text(
    'partF',
    'partF.fungibleGroupIdentifier',
    'OtherTokenFunctionallyFungibleGroupDigitalTokenIdentifier',
    'F.14 Functionally fungible group DTI, where available',
    {
      format: 'dti',
      requirement: requiredWhen(
        (ctx) => !ctx.reported('partF.fungibleGroupIdentifier'),
        'F14PresenceRule',
        'warning',
        APP_RULES['ESMA-F14-where-available']
      ),
    }
  ),
  bool(
    'partF',
    'partF.voluntaryDataFlag',
    'OtherTokenVoluntaryDataFlagIndicator',
    'F.15 Voluntary data flag',
    { requirement: required('F15PresenceRule') }
  ),
  bool(
    'partF',
    'partF.personalDataFlag',
    'OtherTokenPersonalDataFlagIndicator',
    'F.16 Personal data flag',
    { requirement: required('F16PresenceRule') }
  ),
  bool(
    'partF',
    'partF.leiEligibility',
    'LEIEligibilityIndicatorForOtherToken',
    'F.17 LEI eligibility',
    { requirement: required('F17PresenceRule') }
  ),
  {
    ...base(
      'partF',
      'partF.homeMemberState',
      'OtherTokenHomeMemberState',
      'F.18 Home Member State',
      { requirement: required('F18PresenceRule') }
    ),
    kind: 'memberState',
  },
  {
    ...base(
      'partF',
      'partF.hostMemberStates',
      'OtherTokenHostMemberStates',
      'F.19 Host Member States',
      {}
    ),
    kind: 'memberStateSet',
  },
]

const PART_G: Table2Mapping[] = [
  markdown(
    'partG',
    'partG.purchaserRightsObligations',
    'InformationAboutPurchaserRightsAndObligationsExplanatory',
    'G.1 Purchaser rights and obligations',
    { requirement: required('G1PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.exerciseOfRights',
    'ExerciseOfRightsAndObligationExplanatory',
    'G.2 Exercise of rights and obligations',
    { requirement: required('G2PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.modificationConditions',
    'InformationAboutConditionsForModificationsOfRightsAndObligationsExplanatory',
    'G.3 Conditions for modifications of rights and obligations',
    { requirement: required('G3PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.futurePublicOffers',
    'InformationAboutFuturePublicOffersExplanatory',
    'G.4 Future public offers',
    { requirement: required('G4PresenceRule') }
  ),
  num(
    'partG',
    'partG.issuerRetainedTokens',
    'NumberOfIssuersRetainedOtherTokens',
    'G.5 Issuer retained crypto-assets',
    'integer'
  ),
  bool(
    'partG',
    'partG.utilityTokenClassification',
    'UtilityTokenClassificationForOtherTokenIndicator',
    'G.6 Utility token classification',
    { requirement: required('G6PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.keyFeaturesUtility',
    'KeyFeaturesOfGoodsAndServicesOfUtilityTokensExplanatory',
    'G.7 Key features of goods or services of utility tokens',
    {
      applies: (data) => data.partG.utilityTokenClassification === true,
      requirement: required('G6ConditionalRuleG7'),
    }
  ),
  markdown(
    'partG',
    'partG.utilityTokenRedemption',
    'UtilityTokensRedemptionExplanatory',
    'G.8 Utility tokens redemption',
    {
      applies: (data) => data.partG.utilityTokenClassification === true,
      requirement: required('G6ConditionalRuleG8'),
    }
  ),
  bool(
    'partG',
    'partG.nonTradingRequest',
    'NontradingRequestIndicatorRelatedToOtherTokens',
    'G.9 Non-trading request',
    { requirement: required('G9PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.purchaseSaleModalities',
    'OtherTokensPurchaseOrSaleModalitiesExplanatory',
    'G.10 Crypto-assets purchase or sale modalities',
    {
      applies: (data) => data.partG.nonTradingRequest === false,
      requirement: required('G9ConditionalRuleG10'),
    }
  ),
  markdown(
    'partG',
    'partG.transferRestrictions',
    'OtherTokensTransferRestrictionsExplanatory',
    'G.11 Crypto-assets transfer restrictions',
    { requirement: required('G11PresenceRule') }
  ),
  bool(
    'partG',
    'partG.supplyAdjustmentProtocols',
    'SupplyAdjustmentProtocolsIndicator',
    'G.12 Supply adjustment protocols',
    { requirement: required('G12PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.supplyAdjustmentMechanisms',
    'SupplyAdjustmentMechanismsExplanatory',
    'G.13 Supply adjustment mechanisms',
    {
      requirement: firstOf(
        requiredWhen(
          (ctx) => ctx.data.partG.supplyAdjustmentProtocols === true,
          'G13PresenceRule'
        ),
        requiredWhen(
          (ctx) => !ctx.reported('partG.supplyAdjustmentMechanisms'),
          'G13PresenceRule',
          'warning',
          APP_RULES['ESMA-G13-conditional']
        )
      ),
    }
  ),
  bool(
    'partG',
    'partG.tokenValueProtection',
    'OtherTokenValueProtectionSchemesIndicator',
    'G.14 Token value protection schemes',
    { requirement: required('G14PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.tokenValueProtectionDescription',
    'DescriptionOfOtherTokenValueProtectionSchemesExplanatory',
    'G.15 Token value protection schemes description',
    {
      applies: (data) => data.partG.tokenValueProtection === true,
      requirement: required('G14ConditionalRuleG15'),
    }
  ),
  bool(
    'partG',
    'partG.compensationSchemes',
    'OtherTokenCompensationSchemesIndicator',
    'G.16 Compensation schemes',
    { requirement: required('G16PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.compensationSchemesDescription',
    'DescriptionOfOtherTokenCompensationSchemesExplanatory',
    'G.17 Compensation schemes description',
    {
      applies: (data) => data.partG.compensationSchemes === true,
      requirement: required('G16ConditionalRuleG17'),
    }
  ),
  markdown(
    'partG',
    'partG.applicableLaw',
    'ApplicableLawForOtherTokenExplanatory',
    'G.18 Applicable law',
    { requirement: required('G18PresenceRule') }
  ),
  markdown(
    'partG',
    'partG.competentCourt',
    'CompetentCourtForOtherTokenExplanatory',
    'G.19 Competent court',
    { requirement: required('G19PresenceRule') }
  ),
]

const PART_H: Table2Mapping[] = [
  markdown(
    'partH',
    'partH.distributedLedgerTechnology',
    'DistributedLedgerTechnologyForOtherTokenExplanatory',
    'H.1 Distributed ledger technology',
    {
      requirement: requiredWithout(
        'partF.digitalTokenIdentifier',
        'F13ConditionalRuleH1'
      ),
    }
  ),
  markdown(
    'partH',
    'partH.protocolsAndStandards',
    'ProtocolsAndTechnicalStandardsForOtherTokenExplanatory',
    'H.2 Protocols and technical standards',
    { requirement: required('H2PresenceRule') }
  ),
  markdown(
    'partH',
    'partH.technologyUsed',
    'InformationAboutTechnologyUsedForOtherTokenExplanatory',
    'H.3 Technology used',
    { requirement: required('H3PresenceRule') }
  ),
  markdown(
    'partH',
    'partH.consensusMechanism',
    'ConsensusMechanismForOtherTokenExplanatory',
    'H.4 Consensus mechanism'
  ),
  markdown(
    'partH',
    'partH.incentiveMechanisms',
    'IncentiveMechanismsAndApplicableFeesForOtherTokenExplanatory',
    'H.5 Incentive mechanisms and applicable fees',
    { requirement: required('H5PresenceRule') }
  ),
  bool(
    'partH',
    'partH.useDLT',
    'UseOfDistributedLedgerTechnologyIndicatorForOtherToken',
    'H.6 Use of distributed ledger technology',
    { requirement: required('H6PresenceRule') }
  ),
  markdown(
    'partH',
    'partH.dltFunctionalityDescription',
    'DescriptionOfDLTFunctionalityForOtherTokenExplanatory',
    'H.7 DLT functionality description',
    {
      applies: (data) => data.partH.useDLT === true,
      requirement: required('H6ConditionalRuleH7'),
    }
  ),
  bool('partH', 'partH.audit', 'AuditIndicatorForOtherToken', 'H.8 Audit', {
    requirement: required('H8PresenceRule'),
  }),
  markdown(
    'partH',
    'partH.auditOutcome',
    'AuditOutcomeForOtherTokenExplanatory',
    'H.9 Audit outcome',
    {
      applies: (data) => data.partH.audit === true,
      requirement: required('H8ConditionalRuleH9'),
    }
  ),
]

const PART_I: Table2Mapping[] = [
  markdown(
    'partI',
    'partI.offerRelatedRisks',
    'DescriptionOfOfferrelatedRisksForOtherTokenExplanatory',
    'I.1 Offer-related risks',
    { requirement: required('I1PresenceRule') }
  ),
  markdown(
    'partI',
    'partI.issuerRelatedRisks',
    'DescriptionOfIssuerrelatedRisksForOtherTokenExplanatory',
    'I.2 Issuer-related risks',
    { requirement: required('I2PresenceRule') }
  ),
  markdown(
    'partI',
    'partI.tokenRelatedRisks',
    'OtherTokensrelatedRisksExplanatory',
    'I.3 Crypto-assets-related risks',
    { requirement: required('I3PresenceRule') }
  ),
  markdown(
    'partI',
    'partI.projectImplementationRisks',
    'ProjectImplementationrelatedRisksExplanatory',
    'I.4 Project implementation-related risks',
    { requirement: required('I4PresenceRule') }
  ),
  markdown(
    'partI',
    'partI.technologyRelatedRisks',
    'DescriptionOfTechnologyrelatedRisksForOtherTokenExplanatory',
    'I.5 Technology-related risks',
    { requirement: required('I5PresenceRule') }
  ),
  markdown(
    'partI',
    'partI.mitigationMeasures',
    'MitigationMeasuresForTechnologyRiskForOtherTokenExplanatory',
    'I.6 Mitigation measures'
  ),
]

const supplementary = (methodology?: RequirementFn): Options => ({
  requirement: firstOf(
    requiredWhen(
      (ctx) => exceedsEnergyThreshold(ctx.data),
      'DR2025/422-Art4(2)'
    ),
    ...(methodology ? [methodology] : [])
  ),
})

const methodologyFor = (rule: string, ...keys: string[]): RequirementFn =>
  requiredWhen(anyReported(...keys), rule)

const PART_J: Table2Mapping[] = [
  markdown(
    'partJ',
    'partJ.adverseImpacts',
    'InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenExplanatory',
    'J.1 Adverse impacts on climate and other environment-related adverse impacts'
  ),
  text('partJ', 'partJ.sustainabilityName', 'Name', 'S.1 Name', {
    requirement: required('S1PresenceRule'),
  }),
  text(
    'partJ',
    'partJ.sustainabilityLEI',
    'RelevantLegalEntityIdentifier',
    'S.2 Relevant legal entity identifier',
    { requirement: required('S2PresenceRule') }
  ),
  text(
    'partJ',
    'partJ.cryptoAssetNameSustainability',
    'NameOfCryptoAssetSustainability',
    'S.3 Name of the crypto-asset',
    { requirement: required('S3PresenceRule') }
  ),
  markdown(
    'partJ',
    'partJ.consensusMechanism',
    'ConsensusMechanismSustainabilityExplanatory',
    'S.4 Consensus mechanism',
    { requirement: required('S4PresenceRule') }
  ),
  markdown(
    'partJ',
    'partJ.incentiveMechanisms',
    'IncentiveMechanismsAndApplicableFeesSustainabilityExplanatory',
    'S.5 Incentive mechanisms and applicable fees',
    { requirement: required('S5PresenceRule') }
  ),
  date(
    'partJ',
    'partJ.periodStart',
    'BeginningOfPeriodToWhichDisclosedInformationRelates',
    'S.6 Beginning of the period to which the disclosed information relates',
    { requirement: required('S6PresenceRule') }
  ),
  date(
    'partJ',
    'partJ.periodEnd',
    'EndOfPeriodToWhichDisclosedInformationRelates',
    'S.7 End of the period to which the disclosed information relates',
    { requirement: required('S7PresenceRule') }
  ),
  num(
    'partJ',
    'partJ.energyConsumption',
    'EnergyConsumption',
    'S.8 Energy consumption (kWh per calendar year)',
    'energy',
    { requirement: required('S8PresenceRule') }
  ),
  markdown(
    'partJ',
    'partJ.energyConsumptionMethodology',
    'DescriptionOfEnergyConsumptionSourcesAndMethodologiesExplanatory',
    'S.9 Energy consumption sources and methodologies',
    { requirement: required('S9PresenceRule') }
  ),
  num(
    'partJ',
    'partJ.renewableEnergyConsumption',
    'RenewableEnergyConsumptionPercentage',
    'S.10 Renewable energy consumption (%)',
    'percent',
    supplementary()
  ),
  num(
    'partJ',
    'partJ.energyIntensity',
    'EnergyIntensity',
    'S.11 Energy intensity (kWh per transaction)',
    'energy',
    supplementary()
  ),
  num(
    'partJ',
    'partJ.scope1GHGEmissions',
    'Scope1DLTGHGEmissionsControlled',
    'S.12 Scope 1 DLT GHG emissions – controlled (tCO2e)',
    'ghgEmissions',
    supplementary()
  ),
  num(
    'partJ',
    'partJ.scope2GHGEmissions',
    'Scope2DLTGHGEmissionsPurchased',
    'S.13 Scope 2 DLT GHG emissions – purchased (tCO2e)',
    'ghgEmissions',
    supplementary()
  ),
  num(
    'partJ',
    'partJ.ghgIntensity',
    'GHGIntensity',
    'S.14 GHG intensity (kgCO2e per transaction)',
    'ghgEmissions',
    supplementary()
  ),
  markdown(
    'partJ',
    'partJ.keyEnergyMethodology',
    'DescriptionOfKeyEnergySourcesAndMethodologiesExplanatory',
    'S.15 Key energy sources and methodologies',
    supplementary(
      methodologyFor(
        'DR2025/422-Art4(2)-methodology',
        'partJ.renewableEnergyConsumption',
        'partJ.energyIntensity'
      )
    )
  ),
  markdown(
    'partJ',
    'partJ.keyGHGMethodology',
    'DescriptionOfKeyGHGSourcesAndMethodologiesExplanatory',
    'S.16 Key GHG sources and methodologies',
    supplementary(
      methodologyFor(
        'DR2025/422-Art4(2)-methodology',
        'partJ.scope1GHGEmissions',
        'partJ.scope2GHGEmissions',
        'partJ.ghgIntensity'
      )
    )
  ),
  num(
    'partJ',
    'partJ.energyMix',
    'EnergyMixPercentage',
    'S.17 Energy mix (%)',
    'percent'
  ),
  num(
    'partJ',
    'partJ.energyUseReductionAbsolute',
    'EnergyUseReductionTargetAbsoluteValue',
    'S.18 Energy use reduction target (kWh)',
    'energy'
  ),
  num(
    'partJ',
    'partJ.energyUseReductionPercent',
    'EnergyUseReductionTargetPercentage',
    'S.18 Energy use reduction target (%)',
    'percent'
  ),
  num(
    'partJ',
    'partJ.carbonIntensity',
    'CarbonIntensity',
    'S.19 Carbon intensity (kgCO2e per kWh)',
    'decimal',
    { min: 0 }
  ),
  num(
    'partJ',
    'partJ.scope3GHGEmissions',
    'Scope3DLTGHGEmissionsValueChain',
    'S.20 Scope 3 DLT GHG emissions – value chain (tCO2e)',
    'ghgEmissions'
  ),
  markdown(
    'partJ',
    'partJ.ghgReductionTargets',
    'GHGEmissionsReductionTargetsOrCommitmentsExplanatory',
    'S.21 GHG emissions reduction targets or commitments'
  ),
  num(
    'partJ',
    'partJ.weeeGeneration',
    'GenerationOfWasteElectricalAndElectronicEquipmentWEEE',
    'S.22 Generation of waste electrical and electronic equipment (t)',
    'mass'
  ),
  num(
    'partJ',
    'partJ.nonRecycledWEEERatio',
    'NonrecycledWEEEratio',
    'S.23 Non-recycled WEEE ratio (%)',
    'percent'
  ),
  num(
    'partJ',
    'partJ.hazardousWaste',
    'GenerationOfHazardousWaste',
    'S.24 Generation of hazardous waste (t)',
    'mass'
  ),
  num(
    'partJ',
    'partJ.wasteAllTypes',
    'GenerationOfWasteAllTypes',
    'S.25 Generation of waste, all types (t)',
    'mass'
  ),
  num(
    'partJ',
    'partJ.nonRecycledWasteRatio',
    'NonrecycledWasteRatioAllTypes',
    'S.26 Non-recycled waste ratio, all types (%)',
    'percent'
  ),
  num(
    'partJ',
    'partJ.wasteIntensity',
    'WasteIntensityAllTypes',
    'S.27 Waste intensity, all types (g per transaction)',
    'mass'
  ),
  markdown(
    'partJ',
    'partJ.wasteReductionTargets',
    'WasteReductionTargetsOrCommitmentsAllTypesExplanatory',
    'S.28 Waste reduction targets or commitments'
  ),
  markdown(
    'partJ',
    'partJ.naturalResourcesImpact',
    'ImpactOfUseOfEquipmentOnNaturalResourcesExplanatory',
    'S.29 Impact of the use of equipment on natural resources'
  ),
  markdown(
    'partJ',
    'partJ.naturalResourcesReductionTargets',
    'NaturalResourcesUseReductionTargetsOrCommitmentsExplanatory',
    'S.30 Natural resources use reduction targets or commitments'
  ),
  num('partJ', 'partJ.waterUse', 'WaterUse', 'S.31 Water use (m³)', 'volume'),
  num(
    'partJ',
    'partJ.nonRecycledWaterRatio',
    'NonRecycledWaterRatio',
    'S.32 Non-recycled water ratio (%)',
    'percent'
  ),
  markdown(
    'partJ',
    'partJ.otherEnergyMethodology',
    'OtherEnergySourcesAndMethodologiesExplanatory',
    'S.33 Other energy sources and methodologies',
    {
      requirement: methodologyFor(
        'DR2025/422-Art4(3)-methodology',
        'partJ.energyMix',
        'partJ.energyUseReductionAbsolute',
        'partJ.energyUseReductionPercent'
      ),
    }
  ),
  markdown(
    'partJ',
    'partJ.otherGHGMethodology',
    'OtherGHGSourcesAndMethodologiesExplanatory',
    'S.34 Other GHG sources and methodologies',
    {
      requirement: methodologyFor(
        'DR2025/422-Art4(3)-methodology',
        'partJ.carbonIntensity',
        'partJ.scope3GHGEmissions',
        'partJ.ghgReductionTargets'
      ),
    }
  ),
  markdown(
    'partJ',
    'partJ.wasteMethodology',
    'WasteSourcesAndMethodologiesExplanatory',
    'S.35 Waste sources and methodologies',
    {
      requirement: methodologyFor(
        'DR2025/422-Art4(3)-methodology',
        'partJ.weeeGeneration',
        'partJ.nonRecycledWEEERatio',
        'partJ.hazardousWaste',
        'partJ.wasteAllTypes',
        'partJ.nonRecycledWasteRatio',
        'partJ.wasteIntensity',
        'partJ.wasteReductionTargets'
      ),
    }
  ),
  markdown(
    'partJ',
    'partJ.naturalResourcesMethodology',
    'NaturalResourcesSourcesAndMethodologiesExplanatory',
    'S.36 Natural resources sources and methodologies',
    {
      requirement: methodologyFor(
        'DR2025/422-Art4(3)-methodology',
        'partJ.naturalResourcesImpact',
        'partJ.naturalResourcesReductionTargets',
        'partJ.waterUse',
        'partJ.nonRecycledWaterRatio'
      ),
    }
  ),
]

/** Every reportable Table 2 concept, in presentation order. */
export const TABLE2_MAPPING: readonly Table2Mapping[] = [
  ...GENERAL,
  ...SUMMARY,
  ...PART_A,
  ...PART_B,
  ...PART_C,
  ...PART_D,
  ...PART_E,
  ...PART_F,
  ...PART_G,
  ...PART_H,
  ...PART_I,
  ...PART_J,
]

const MAPPING_BY_KEY: ReadonlyMap<string, Table2Mapping> = new Map(
  TABLE2_MAPPING.map((entry) => [entry.key, entry])
)

export function getMapping(key: string): Table2Mapping | undefined {
  return MAPPING_BY_KEY.get(key)
}
