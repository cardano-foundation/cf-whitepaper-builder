import { describe, expect, it } from 'vitest'

import {
  FIXTURE_LEIS,
  createIssuerDiffersDraft,
  createOfferorDraft,
  createOperatorDraft,
} from '@/lib/othr/__fixtures__/drafts'
import {
  evaluateOthr,
  getCompletionStats,
  getFieldState,
} from '@/lib/othr/evaluate'
import { type Table2Report, buildTable2Report } from '@/lib/othr/facts'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import {
  STATEMENT_03,
  STATEMENT_05,
  STATEMENT_07,
  STATEMENT_E15,
} from '@/lib/othr/statements'
import { TABLE2_NODES } from '@/lib/othr/table2-schema'
import type { Table2Fact } from '@/lib/othr/types'

const M = 'mica:'
const nodes = new Map(TABLE2_NODES.map((node) => [node.qname, node]))

function factsOf(report: Table2Report, local: string): Table2Fact[] {
  return report.facts.filter((fact) => fact.qname === M + local)
}

function factOf(report: Table2Report, local: string): Table2Fact | undefined {
  return factsOf(report, local)[0]
}

function errors(report: Table2Report) {
  return report.issues.filter((issue) => issue.severity === 'error')
}

function assertFactsMatchSchema(report: Table2Report) {
  for (const fact of report.facts) {
    const node = nodes.get(fact.qname)
    expect(node, fact.qname).toBeDefined()
    expect(node?.abstract).toBe(false)
    if (node?.typedAxis) expect(fact.row).toBeGreaterThan(0)
    else expect(fact.row).toBeUndefined()
    if (fact.value.kind === 'enum' && node?.enumOptions) {
      expect(node.enumOptions.map((o) => o.uri)).toContain(fact.value.uri)
    }
    if (fact.value.kind === 'enumSet' && node?.enumOptions) {
      const uris = node.enumOptions.map((o) => o.uri)
      for (const option of fact.value.options)
        expect(uris).toContain(option.uri)
    }
  }
  const singles = report.facts.filter((fact) => fact.row === undefined)
  const keys = singles.map((fact) => fact.qname)
  expect(new Set(keys).size).toBe(keys.length)
}

describe('buildTable2Report on a blank draft', () => {
  const report = buildTable2Report(createInitialWhitepaperData('OTHR'))

  it('reports only fixed statements and never invents values', () => {
    const qnames = report.facts.map((fact) => fact.qname.replace(M, ''))
    expect(qnames.sort()).toEqual(
      [
        'TableOfContentForOtherTokenWhitePaper',
        'ComplianceStatementAboutManagementConfirmation',
        'StatementAboutPotentialRisks',
        'StatementAboutCompensationAndGuaranteeForOtherToken',
        'ClarificationRegardingOtherTokenOfferTerms',
        'OtherTokenTypeOfWhitePaper',
      ].sort()
    )
    const serialized = JSON.stringify(report.facts)
    for (const placeholder of ['UNKNOWN', 'Not specified', 'EUR', 'TBD']) {
      expect(serialized).not.toContain(placeholder)
    }
  })

  it('has no entity identifier, notification date or token name', () => {
    expect(report.meta.entityIdentifier).toBeNull()
    expect(report.meta.notificationDate).toBeNull()
    expect(report.meta.tokenName).toBe('')
    expect(report.meta.language).toBe('en')
  })

  it('lists the missing mandatory fields as errors with codes and sections', () => {
    const codes = errors(report).map((issue) => issue.code)
    for (const code of [
      '01',
      '02',
      '08',
      'A.1',
      'A.5',
      'A.6',
      'A.7',
      'B.1',
      'D.6',
      'E.1',
      'F.5',
      'S.8',
    ]) {
      expect(codes).toContain(code)
    }
    const a1 = errors(report).find((issue) => issue.code === 'A.1')
    expect(a1).toMatchObject({
      sectionId: 'partA',
      fieldId: 'partA-name',
      ruleId: 'A1PresenceRule',
      esmaRule: true,
    })
    // Part C does not apply to an undecided role and is never requested
    expect(codes).not.toContain('C.1')
  })

  it('explains ESMA "where available" rules as warnings instead of errors', () => {
    const warnings = report.issues.filter(
      (issue) => issue.severity === 'warning'
    )
    expect(warnings.find((w) => w.code === 'F.13')?.ruleId).toBe(
      'F13PresenceRule'
    )
    expect(warnings.find((w) => w.code === 'F.14')?.ruleId).toBe(
      'F14PresenceRule'
    )
    expect(warnings.find((w) => w.code === '09')?.ruleId).toBe(
      'I09PresenceRule'
    )
    expect(
      errors(report).some((issue) =>
        ['F.13', 'F.14', '09'].includes(issue.code)
      )
    ).toBe(false)
  })

  it('counts unanswered yes/no questions as incomplete', () => {
    const stats = getCompletionStats(
      evaluateOthr(createInitialWhitepaperData())
    )
    expect(stats.filled).toBe(0)
    expect(stats.total).toBeGreaterThanOrEqual(70)
  })
})

describe('buildTable2Report on a complete offeror draft', () => {
  const data = createOfferorDraft()
  const report = buildTable2Report(data)

  it('has no errors and reaches 100%', () => {
    expect(errors(report)).toEqual([])
    expect(getCompletionStats(evaluateOthr(data)).percentage).toBe(100)
  })

  it('identifies the offeror by LEI', () => {
    expect(report.meta.entityIdentifier).toEqual({
      scheme: 'lei',
      value: FIXTURE_LEIS.offeror,
      party: 'offeror',
    })
    expect(report.meta.notificationDate).toBe('2026-11-20')
    expect(report.meta.title).toBe(
      'Crypto-asset white paper: Example Token (EXT)'
    )
  })

  it('reports typed facts that match the taxonomy', () => {
    assertFactsMatchSchema(report)
    expect(
      factOf(report, 'StatementEnsuringComplianceWithUnderlyingRegulation')
        ?.value
    ).toEqual({
      kind: 'statement',
      text: 'This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The offeror of the crypto-asset is solely responsible for the content of this crypto-asset white paper.',
    })
    expect(
      factOf(report, 'ComplianceStatementAboutManagementConfirmation')?.value
    ).toEqual({ kind: 'statement', text: STATEMENT_03 })
    expect(
      factOf(report, 'ClarificationRegardingOtherTokenOfferTerms')?.value
    ).toEqual({ kind: 'statement', text: STATEMENT_07 })
    expect(
      factOf(report, 'StatementAboutExchangeabilityForOtherToken')?.value
    ).toEqual({ kind: 'boolean', value: false })
    expect(factOf(report, 'ReimbursementNotice')?.value).toEqual({
      kind: 'statement',
      text: STATEMENT_E15,
    })
    expect(factOf(report, 'OfferorsRegisteredCountry')?.value).toEqual({
      kind: 'enum',
      uri: 'https://xbrl.org/2024/iso3166#DE',
      label: 'Germany',
    })
    expect(
      factOf(report, 'FundraisingTargetExpressedInCurrency')?.value
    ).toEqual({ kind: 'number', value: 5_000_000, unit: 'EUR' })
    expect(
      factOf(report, 'OfficialCurrencyDeterminingIssuePrice')?.value
    ).toMatchObject({
      kind: 'enum',
      uri: 'http://www.xbrl.org/2003/iso4217#EUR',
    })
    expect(factOf(report, 'OfferorsResponseTimeDays')?.value).toEqual({
      kind: 'number',
      value: 14,
      unit: undefined,
    })
    expect(factOf(report, 'NewlyEstablishedOfferorsIndicator')?.value).toEqual({
      kind: 'boolean',
      value: true,
    })
    expect(
      factOf(report, 'PublicOfferingOrAdmissionToTrading')?.value
    ).toMatchObject({
      uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferToPublic',
    })
    expect(factOf(report, 'OtherTokenTypeOfSubmission')?.value).toMatchObject({
      uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NewTypeOfSubmission',
    })
  })

  it('reports host Member States as a set in canonical order', () => {
    const value = factOf(report, 'OtherTokenHostMemberStates')?.value
    expect(value?.kind).toBe('enumSet')
    if (value?.kind === 'enumSet') {
      expect(value.options.map((o) => o.label)).toEqual([
        'Austria',
        'France',
        'Netherlands',
      ])
    }
  })

  it('numbers management body members and project persons from 1', () => {
    expect(
      factsOf(
        report,
        'IdentityOfOfferorsManagementBodyMemberForOtherToken'
      ).map((f) => f.row)
    ).toEqual([1, 2])
    expect(
      factsOf(
        report,
        'DomicileOfCompanyOfPersonInvolvedInImplementationOfOtherToken'
      ).map((f) => f.value)
    ).toEqual([
      {
        kind: 'enum',
        uri: 'https://xbrl.org/2024/iso3166#DE',
        label: 'Germany',
      },
      {
        kind: 'enum',
        uri: 'https://xbrl.org/2024/iso3166#CH',
        label: 'Switzerland',
      },
    ])
  })

  it('reports A.16 only, and never stale values of the other branch', () => {
    const stale = createOfferorDraft()
    stale.partA.financialConditionSinceRegistration = 'Stale A.17 text'
    stale.partC.name = 'Stale operator'
    stale.partB.name = 'Stale issuer'
    stale.partD.keyFeaturesForUtility = 'Stale D.7'
    const staleReport = buildTable2Report(stale)
    expect(
      factOf(
        staleReport,
        'InformationAboutOfferorsFinancialConditionForPastThreeYearsExplanatory'
      )
    ).toBeDefined()
    expect(
      factOf(
        staleReport,
        'InformationAboutOfferorsFinancialConditionSinceRegistrationExplanatory'
      )
    ).toBeUndefined()
    expect(factOf(staleReport, 'NameOfOtherTokenOperator')).toBeUndefined()
    expect(factOf(staleReport, 'NameOfOtherTokenIssuer')).toBeUndefined()
    expect(
      factOf(
        staleReport,
        'KeyFeaturesOfGoodsOrServicesForUtilityTokenProjectsExplanatory'
      )
    ).toBeUndefined()
    const partC = staleReport.issues.find(
      (issue) => issue.ruleId === 'APP-unused-part-c'
    )
    expect(partC?.severity).toBe('warning')
  })

  it('does not export invalid values and reports them as errors', () => {
    const invalid = createOfferorDraft()
    invalid.partA.legalEntityIdentifier = '984500OTHRFIXTURE045'
    invalid.partA.emailAddress = 'not-an-email'
    invalid.partE.tradingPlatformMIC = 'TOOLONG'
    invalid.partJ.renewableEnergyConsumption = 140
    const invalidReport = buildTable2Report(invalid)
    expect(
      factOf(invalidReport, 'OfferorsLegalEntityIdentifier')
    ).toBeUndefined()
    expect(factOf(invalidReport, 'OfferorsEmailAddress')).toBeUndefined()
    const codes = errors(invalidReport).map((issue) => issue.code)
    expect(codes).toEqual(
      expect.arrayContaining(['A.6', 'A.9', 'E.34', 'S.10'])
    )
    // Without a valid LEI, A.2 to A.4 and A.7/A.11 become required
    expect(codes).toEqual(expect.arrayContaining(['A.7', 'A.11']))
    expect(invalidReport.meta.entityIdentifier).toBeNull()
    expect(getCompletionStats(evaluateOthr(invalid)).percentage).toBeLessThan(
      100
    )
  })

  it('requires the issue price currency or another crypto-asset for E.8', () => {
    const noCurrency = createOfferorDraft()
    noCurrency.partE.issuePriceCurrency = ''
    const issues = errors(buildTable2Report(noCurrency)).map(
      (issue) => issue.ruleId
    )
    expect(issues).toEqual(
      expect.arrayContaining([
        'E8E9TokensConditionalRuleE9Currency',
        'E8E9CurrencyConditionalRuleE9Tokens',
      ])
    )
  })

  it('requires a currency for a monetary amount', () => {
    const noUnit = createOfferorDraft()
    noUnit.partE.fundraisingTargetCurrencyCode = ''
    const report = buildTable2Report(noUnit)
    expect(
      factOf(report, 'FundraisingTargetExpressedInCurrency')
    ).toBeUndefined()
    expect(errors(report).map((issue) => issue.code)).toContain('E.3')
  })

  it('warns when the subscription period ends before it starts', () => {
    const wrongOrder = createOfferorDraft()
    wrongOrder.partE.subscriptionPeriodEnd = '2027-01-01'
    const warning = buildTable2Report(wrongOrder).issues.find(
      (issue) => issue.ruleId === 'E22ConditionalRuleE21'
    )
    expect(warning?.severity).toBe('warning')
  })
})

describe('buildTable2Report for an operator (Part C) admission to trading', () => {
  const data = createOperatorDraft()
  const report = buildTable2Report(data)

  it('has no errors', () => {
    expect(errors(report)).toEqual([])
    assertFactsMatchSchema(report)
  })

  it('reports Part C and no Part A', () => {
    expect(factOf(report, 'NameOfOtherTokenOperator')?.value).toEqual({
      kind: 'text',
      text: 'Example Exchange B.V.',
    })
    expect(report.facts.some((fact) => fact.qname.includes('Offeror'))).toBe(
      false
    )
    expect(report.meta.entityIdentifier).toEqual({
      scheme: 'national',
      value: 'KVK 12345678',
      party: 'operator',
    })
  })

  it('words statement 02 for the operator and reports 05 for a utility token', () => {
    const value = factOf(
      report,
      'StatementEnsuringComplianceWithUnderlyingRegulation'
    )?.value
    expect(value?.kind === 'statement' && value.text).toContain(
      'The operator of the trading platform of the crypto-asset is solely responsible'
    )
    expect(
      factOf(report, 'StatementAboutExchangeabilityForOtherToken')?.value
    ).toEqual({ kind: 'statement', text: STATEMENT_05 })
  })

  it('does not report offer-only fields for an admission to trading', () => {
    expect(factOf(report, 'ReimbursementNotice')).toBeUndefined()
    expect(factOf(report, 'IssuePrice')).toBeUndefined()
    expect(factOf(report, 'TradingPlatformsIdentifierCode')?.value).toEqual({
      kind: 'text',
      text: 'XEXA',
    })
  })

  it('requires S.10 to S.16 above 500 000 kWh', () => {
    const missing = createOperatorDraft()
    missing.partJ.renewableEnergyConsumption = null
    missing.partJ.keyGHGMethodology = ''
    const codes = errors(buildTable2Report(missing)).map((issue) => issue.code)
    expect(codes).toEqual(expect.arrayContaining(['S.10', 'S.16']))
    missing.partJ.energyConsumption = 400_000
    const below = errors(buildTable2Report(missing)).map((issue) => issue.code)
    expect(below).not.toContain('S.10')
  })

  it('warns about Part A data that is not exported', () => {
    const stale = createOperatorDraft()
    stale.partA.name = 'Old offeror'
    const warning = buildTable2Report(stale).issues.find(
      (issue) => issue.ruleId === 'APP-unused-part-a'
    )
    expect(warning?.severity).toBe('warning')
    expect(
      factOf(buildTable2Report(stale), 'NameOfOtherTokenOfferor')
    ).toBeUndefined()
  })
})

describe('buildTable2Report when the issuer differs (Part B)', () => {
  const report = buildTable2Report(createIssuerDiffersDraft())

  it('reports Part B with its own management body rows', () => {
    expect(errors(report)).toEqual([])
    assertFactsMatchSchema(report)
    expect(
      factOf(
        report,
        'IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading'
      )?.value
    ).toEqual({ kind: 'boolean', value: true })
    expect(factOf(report, 'IssuersLegalEntityIdentifier')?.value).toEqual({
      kind: 'text',
      text: FIXTURE_LEIS.issuer,
    })
    expect(
      factsOf(report, 'IdentityOfIssuersManagementBodyMemberForOtherToken')
    ).toHaveLength(1)
  })

  it('requires the Part B identification when B.1 is true', () => {
    const data = createIssuerDiffersDraft()
    data.partB.legalEntityIdentifier = ''
    data.partB.legalForm = ''
    data.partB.businessActivity = ''
    const codes = errors(buildTable2Report(data)).map((issue) => issue.code)
    expect(codes).toEqual(
      expect.arrayContaining(['B.3', 'B.4', 'B.5', 'B.7', 'B.8', 'B.9', 'B.11'])
    )
  })
})

describe('ITS requirements beyond ESMA linkbase and cross-checks', () => {
  const issueFor = (report: Table2Report, code: string) =>
    report.issues.find((issue) => issue.code === code)

  it('requires E.37 to E.40 for an offer to the public (ITS), keeping ESMA ids for ATTR', () => {
    const data = createOfferorDraft()
    expect(data.partE.publicOfferingType).toBe('OfferToPublic')
    data.partE.offerExpenses = ''
    data.partE.conflictsOfInterest = ''
    data.partE.applicableLaw = ''
    data.partE.competentCourt = ''
    const evaluation = evaluateOthr(data)
    for (const key of [
      'partE.offerExpenses',
      'partE.conflictsOfInterest',
      'partE.applicableLaw',
      'partE.competentCourt',
    ]) {
      expect(getFieldState(evaluation, key)).toMatchObject({ required: true })
    }
    expect(getCompletionStats(evaluation).percentage).toBeLessThan(100)
    const report = buildTable2Report(data)
    for (const code of ['E.37', 'E.38', 'E.39', 'E.40']) {
      expect(issueFor(report, code)).toMatchObject({
        severity: 'error',
        ruleId: 'ITS-E37-E40-offer',
        esmaRule: false,
      })
    }

    const admission = createOperatorDraft()
    admission.partE.applicableLaw = ''
    expect(issueFor(buildTable2Report(admission), 'E.39')).toMatchObject({
      ruleId: 'E1ConditionalRuleE39',
      esmaRule: true,
    })
  })

  it('recommends E.13 and E.14 for an admission to trading', () => {
    const data = createOperatorDraft()
    data.partE.targetedHolders = ''
    data.partE.holderRestrictions = ''
    const evaluation = evaluateOthr(data)
    expect(getFieldState(evaluation, 'partE.targetedHolders')).toMatchObject({
      required: false,
      recommended: true,
    })
    expect(getFieldState(evaluation, 'partE.holderRestrictions')).toMatchObject(
      { recommended: true }
    )
  })

  it('recommends B.11 when the issuer differs and has an LEI', () => {
    const data = createIssuerDiffersDraft()
    expect(data.partB.legalEntityIdentifier).not.toBe('')
    data.partB.businessActivity = ''
    const state = getFieldState(evaluateOthr(data), 'partB.businessActivity')
    expect(state).toMatchObject({ required: false, recommended: true })
    expect(issueFor(buildTable2Report(data), 'B.11')).toMatchObject({
      severity: 'warning',
      ruleId: 'ITS-B11-issuer',
    })
  })

  it.each([
    ['offeror', 'AdmissionToTrading', 'APP-role-offeror-admission'],
    ['admissionSeeker', 'OfferToPublic', 'APP-role-admission-offer'],
    ['tradingPlatformOperator', 'OfferToPublic', 'APP-role-operator-offer'],
  ] as const)('warns when 02 is %s and E.1 is %s', (role, offering, rule) => {
    const data = createOfferorDraft()
    data.generalInfo.responsiblePersonRole = role
    data.partE.publicOfferingType = offering
    expect(issueFor(buildTable2Report(data), '02')).toMatchObject({
      severity: 'warning',
      ruleId: rule,
      fieldId: 'generalInfo-responsiblePersonRole',
    })
  })

  it('does not warn for consistent roles', () => {
    expect(issueFor(buildTable2Report(createOfferorDraft()), '02')).toBe(
      undefined
    )
    expect(issueFor(buildTable2Report(createOperatorDraft()), '02')).toBe(
      undefined
    )
  })

  it('warns when the home Member State is also listed as a host', () => {
    const data = createOfferorDraft()
    data.partF.homeMemberState = 'DE'
    data.partF.hostMemberStates = ['DE', 'FR']
    expect(
      buildTable2Report(data).issues.find(
        (issue) => issue.ruleId === 'APP-home-in-host'
      )
    ).toMatchObject({ code: 'F.19', fieldId: 'partF-hostMemberStates' })
  })

  it.each([
    ['German', true],
    ['English, German', true],
    ['English and French', true],
    ['English', false],
    ['english (EN)', false],
    ['EN', false],
    ['', false],
  ])('checks F.12 %j against the English document language', (value, warns) => {
    const data = createOfferorDraft()
    data.partF.whitepaperLanguages = value
    const report = buildTable2Report(data)
    expect(report.meta.language).toBe('en')
    expect(report.issues.some((issue) => issue.ruleId === 'APP-language')).toBe(
      warns
    )
  })

  it('warns when Markdown is too complex to keep its formatting', () => {
    const data = createOfferorDraft()
    const plain = (report: Table2Report) =>
      report.issues.filter((issue) => issue.ruleId === 'APP-markdown-plain')
    expect(plain(buildTable2Report(data))).toEqual([])
    data.partD.projectDescription = '- '.repeat(20_000) + 'a'
    const [issue] = plain(buildTable2Report(data))
    expect(issue).toMatchObject({
      severity: 'warning',
      sectionId: 'partD',
      fieldId: 'partD-projectDescription',
      esmaRule: false,
    })
  })

  it('reports E.12 and G.5 above 2^53 tokens', () => {
    const data = createOfferorDraft()
    data.partE.totalOfferedTokens = 4.2e17
    data.partG.issuerRetainedTokens = 1e18
    const report = buildTable2Report(data)
    expect(
      report.issues.filter((issue) => ['E.12', 'G.5'].includes(issue.code))
    ).toEqual([])
    expect(
      factOf(report, 'TotalNumberOfOfferedOrTradedOtherTokens')?.value
    ).toEqual({ kind: 'number', value: 4.2e17 })
  })

  it('takes the identifier party from the filing role, even without C.1', () => {
    const data = createOperatorDraft()
    data.partC.name = ''
    data.partC.legalEntityIdentifier = ''
    data.partC.nationalIdentifier = 'HRB 999'
    expect(buildTable2Report(data).meta.entityIdentifier).toEqual({
      scheme: 'national',
      value: 'HRB 999',
      party: 'operator',
    })
  })
})
