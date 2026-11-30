/**
 * Synthetic Table 2 reports for renderer tests and offline Arelle runs.
 * All names, identifiers and figures are fictitious.
 *
 * - completeTable2Report(): every reportable concept that ESMA's assertions
 *   allow together (Part A rather than Part C, A.17 rather than A.16 because
 *   the offeror is not newly established, issuer different from offeror).
 * - minimalTable2Report(): national identifier, a handful of facts.
 * - adversarialTable2Report(): the complete report with hostile Markdown and
 *   control characters in every text field.
 */
import type { Table2Report } from '@/lib/othr/facts'
import { TABLE2_NODES } from '@/lib/othr/table2-schema'
import type { Table2Fact, Table2FactValue, Table2Node } from '@/lib/othr/types'

import { countryEnumUri, currencyEnumUri } from '../ixbrl'

export const FIXTURE_GENERATED_AT = new Date('2026-11-26T10:00:00.000Z')

const MICA = 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#'

/** Appends ISO 17442 check digits to an 18-character prefix. */
export function withLeiCheckDigits(prefix: string): string {
  let remainder = 0
  for (const char of `${prefix}00`) {
    const digits = /[0-9]/.test(char) ? char : String(char.charCodeAt(0) - 55)
    for (const digit of digits)
      remainder = (remainder * 10 + Number(digit)) % 97
  }
  return prefix + String(98 - remainder).padStart(2, '0')
}

export const OFFEROR_LEI = withLeiCheckDigits('FICTIVE0OFFEROR001')
export const ISSUER_LEI = withLeiCheckDigits('FICTIVE00ISSUER002')
export const CASP_LEI = withLeiCheckDigits('FICTIVE000CASP0003')

const PART_C_ROOT =
  'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract'

function isInSubtree(node: Table2Node, rootQname: string): boolean {
  const byQname = new Map(TABLE2_NODES.map((n) => [n.qname, n]))
  let current: Table2Node | undefined = node
  while (current) {
    if (current.qname === rootQname) return true
    current = current.parent ? byQname.get(current.parent) : undefined
  }
  return false
}

const STATEMENTS: Record<string, string> = {
  'mica:StatementEnsuringComplianceWithUnderlyingRegulation':
    'This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The offeror of the crypto-asset is solely responsible for the content of this crypto-asset white paper.',
  'mica:ComplianceStatementAboutManagementConfirmation':
    'This crypto-asset white paper complies with Title II of Regulation (EU) 2023/1114 and, to the best of the knowledge of the management body, the information presented in the crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.',
  'mica:StatementAboutPotentialRisks':
    'The crypto-asset referred to in this white paper may lose its value in part or in full, may not always be transferable and may not be liquid.',
  'mica:StatementAboutExchangeabilityForOtherToken':
    'The utility token may not be exchangeable against the good or service promised in the crypto-asset white paper, especially in the case of a failure or discontinuation of the crypto-asset project.',
  'mica:StatementAboutCompensationAndGuaranteeForOtherToken':
    'The crypto-asset is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council.\n\nThe crypto-asset is not covered by the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.',
  'mica:ClarificationRegardingOtherTokenOfferTerms':
    'Warning\n\nThis summary should be read as an introduction to the crypto-asset white paper.\n\nThe prospective holder should base any decision to purchase this crypto-asset on the content of the crypto-asset white paper as a whole and not on the summary alone.\n\nThe offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.\n\nThis crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.',
}

const STRINGS: Record<string, string> = {
  'mica:NameOfOtherTokenOfferor': 'Fictive Offeror GmbH',
  'mica:OfferorsLegalForm': 'Gesellschaft mit beschränkter Haftung (GmbH)',
  'mica:OfferorsRegisteredAddress': 'Musterstraße 1\n10115 Berlin',
  'mica:OfferorsRegisteredCountrySubdivision': 'DE-BE',
  'mica:OfferorsHeadOffice': 'Musterstraße 1, 10115 Berlin',
  'mica:OfferorsHeadOfficeCountrySubdivision': 'DE-BE',
  'mica:OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw':
    'HRB 000000 B',
  'mica:OfferorsContactTelephoneNumber': '+49 30 0000000',
  'mica:OfferorsEmailAddress': 'contact@example.org',
  'mica:IdentificationOfOfferorsParentCompany': 'Fictive Holding AG',
  'mica:NameOfOtherTokenIssuer': 'Fictive Foundation',
  'mica:IssuersLegalForm': 'Stiftung',
  'mica:IssuersRegisteredAddress': 'Beispielweg 2, 9490 Vaduz',
  'mica:IssuersRegisteredCountrySubdivision': 'LI-11',
  'mica:IssuersHeadOffice': 'Beispielweg 2, 9490 Vaduz',
  'mica:IssuersHeadOfficeCountrySubdivision': 'LI-11',
  'mica:IssuersAnotherIdentifierRequiredPursuantToApplicableNationalLaw':
    'FL-0000.000.000-0',
  'mica:IdentificationOfIssuersParentCompany': 'Fictive Holding AG',
  'mica:NameOfOtherTokenProject': 'Fictive Network',
  'mica:NameOfOtherToken': 'Fictive Token',
  'mica:OtherTokenProjectAbbreviation': 'FCT',
  'mica:FundraisingTargetExpressedInUnitsDigitalTokenIdentifier': 'X0X0X0X01',
  'mica:MinimumSubscriptionGoalExpressedInUnitsDigitalTokenIdentifier':
    'X0X0X0X01',
  'mica:MaximumSubscriptionGoalsExpressedInUnitsDigitalTokenIdentifier':
    'X0X0X0X01',
  'mica:AnyOtherOtherTokensDeterminingIssuePrice': 'None',
  'mica:SubscriptionFeeExpressedInUnitsDigitalTokenIdentifier': 'X0X0X0X01',
  'mica:TransferTimeSchedule':
    'Within five business days after the end of the subscription period',
  'mica:NameOfOtherTokenServiceProvider': 'Fictive CASP SA',
  'mica:TradingPlatformsName': 'Fictive Exchange',
  'mica:TradingPlatformsIdentifierCode': 'XFIC',
  'mica:OtherTokenType': 'Utility token',
  'mica:OtherTokenIssuersCommercialOrTradingName': 'Fictive Network',
  'mica:OtherTokenIssuersWebsite': 'https://example.org',
  'mica:InformationAboutLanguagesUsedInOtherTokenWhitePaper': 'English',
  'mica:OtherTokenDigitalTokenIdentifierCode': 'X0X0X0X02',
  'mica:OtherTokenFunctionallyFungibleGroupDigitalTokenIdentifier': 'X0X0X0X03',
  'mica:Name': 'Fictive Offeror GmbH',
  'mica:RelevantLegalEntityIdentifier': OFFEROR_LEI,
  'mica:NameOfCryptoAssetSustainability': 'Fictive Token',
}

const LEIS: Record<string, string> = {
  'mica:OfferorsLegalEntityIdentifier': OFFEROR_LEI,
  'mica:IssuersLegalEntityIdentifier': ISSUER_LEI,
  'mica:OtherTokenServiceProviderIdentifier': CASP_LEI,
}

const BOOLEANS: Record<string, boolean> = {
  'mica:TableOfContentForOtherTokenWhitePaper': true,
  'mica:NewlyEstablishedOfferorsIndicator': false,
  'mica:IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading': true,
  'mica:UtilityTokenClassificationForOtherTokenProjectIndicator': true,
  'mica:OversubscriptionAcceptanceIndicator': true,
  'mica:ReimbursementNotice': true,
  'mica:TimelimitedOfferIndicator': true,
  'mica:OtherTokenVoluntaryDataFlagIndicator': false,
  'mica:OtherTokenPersonalDataFlagIndicator': true,
  'mica:LEIEligibilityIndicatorForOtherToken': true,
  'mica:UtilityTokenClassificationForOtherTokenIndicator': true,
  'mica:NontradingRequestIndicatorRelatedToOtherTokens': false,
  'mica:SupplyAdjustmentProtocolsIndicator': true,
  'mica:OtherTokenValueProtectionSchemesIndicator': true,
  'mica:OtherTokenCompensationSchemesIndicator': false,
  'mica:UseOfDistributedLedgerTechnologyIndicatorForOtherToken': true,
  'mica:AuditIndicatorForOtherToken': true,
}

const DATES: Record<string, string> = {
  'mica:DateOfNotificationForOtherTokenWhitePaper': '2026-11-02',
  'mica:OfferorsRegistrationDate': '2019-03-14',
  'mica:IssuersRegistrationDate': '2018-06-01',
  'mica:SubscriptionPeriodBeginning': '2026-12-01',
  'mica:SubscriptionPeriodEnd': '2027-01-31',
  'mica:OtherTokenOfferStartingDate': '2026-12-01',
  'mica:OtherTokenWhitePaperPublicationDate': '2026-11-20',
  'mica:BeginningOfPeriodToWhichDisclosedInformationRelates': '2025-11-01',
  'mica:EndOfPeriodToWhichDisclosedInformationRelates': '2026-10-31',
}

const NUMBERS: Record<string, { value: number; unit?: string }> = {
  'mica:OfferorsResponseTimeDays': { value: 14 },
  'mica:FundraisingTargetExpressedInCurrency': { value: 2500000, unit: 'EUR' },
  'mica:FundraisingTargetExpressedInUnits': { value: 50000000 },
  'mica:MinimumSubscriptionGoalExpressedInCurrency': {
    value: 500000,
    unit: 'EUR',
  },
  'mica:MinimumSubscriptionGoalExpressedInUnits': { value: 10000000 },
  'mica:MaximumSubscriptionGoalsExpressedInCurrency': {
    value: 5000000,
    unit: 'EUR',
  },
  'mica:MaximumSubscriptionGoalsExpressedInUnits': { value: 100000000 },
  'mica:IssuePrice': { value: 0.05 },
  'mica:SubscriptionFeeExpressedInCurrency': { value: 10.5, unit: 'EUR' },
  'mica:SubscriptionFeeExpressedInUnits': { value: 200 },
  'mica:TotalNumberOfOfferedOrTradedOtherTokens': { value: 100000000 },
  'mica:NumberOfIssuersRetainedOtherTokens': { value: 25000000 },
  'mica:EnergyConsumption': { value: 123456.789 },
  'mica:RenewableEnergyConsumptionPercentage': { value: 42.5 },
  'mica:EnergyIntensity': { value: 0.35 },
  'mica:Scope1DLTGHGEmissionsControlled': { value: 0 },
  'mica:Scope2DLTGHGEmissionsPurchased': { value: 45.678 },
  'mica:GHGIntensity': { value: 0.0001 },
  'mica:EnergyMixPercentage': { value: 60 },
  'mica:EnergyUseReductionTargetAbsoluteValue': { value: 1000 },
  'mica:EnergyUseReductionTargetPercentage': { value: 15 },
  'mica:CarbonIntensity': { value: 0.0021 },
  'mica:Scope3DLTGHGEmissionsValueChain': { value: 12 },
  'mica:GenerationOfWasteElectricalAndElectronicEquipmentWEEE': { value: 0.5 },
  'mica:NonrecycledWEEEratio': { value: 12 },
  'mica:GenerationOfHazardousWaste': { value: 0.01 },
  'mica:GenerationOfWasteAllTypes': { value: 1.2 },
  'mica:NonrecycledWasteRatioAllTypes': { value: 30.5 },
  'mica:WasteIntensityAllTypes': { value: 0.000003 },
  'mica:WaterUse': { value: 250 },
  'mica:NonRecycledWaterRatio': { value: 5 },
}

const ENUMS: Record<string, { uri: string; label: string }> = {
  'mica:OfferorsRegisteredCountry': {
    uri: countryEnumUri('DE'),
    label: 'Germany',
  },
  'mica:OfferorsHeadOfficeCountry': {
    uri: countryEnumUri('DE'),
    label: 'Germany',
  },
  'mica:IssuersRegisteredCountry': {
    uri: countryEnumUri('LI'),
    label: 'Liechtenstein',
  },
  'mica:IssuersHeadOfficeCountry': {
    uri: countryEnumUri('LI'),
    label: 'Liechtenstein',
  },
  'mica:PublicOfferingOrAdmissionToTrading': {
    uri: `${MICA}OfferToPublic`,
    label: 'Offer to the public',
  },
  'mica:OfficialCurrencyDeterminingIssuePrice': {
    uri: currencyEnumUri('EUR'),
    label: 'Euro',
  },
  'mica:TargetedHoldersForOtherToken': {
    uri: `${MICA}RetailInvestors`,
    label: 'Retail investors',
  },
  'mica:PlacementFormForOtherToken': {
    uri: `${MICA}WithoutAFirmCommitmentBasisPlacementForm`,
    label: 'Without a firm commitment basis',
  },
  'mica:OtherTokenTypeOfWhitePaper': {
    uri: `${MICA}OtherCryptoassetWhitePaper`,
    label: 'Other crypto-asset white paper',
  },
  'mica:OtherTokenTypeOfSubmission': {
    uri: `${MICA}NewTypeOfSubmission`,
    label: 'New',
  },
  'mica:OtherTokenHomeMemberState': {
    uri: `${MICA}GermanyMemberState`,
    label: 'Germany',
  },
}

const HOST_MEMBER_STATES = [
  { uri: `${MICA}SpainMemberState`, label: 'Spain' },
  { uri: `${MICA}AustriaMemberState`, label: 'Austria' },
  { uri: `${MICA}FranceMemberState`, label: 'France' },
  { uri: `${MICA}AustriaMemberState`, label: 'Austria' },
]

const ROWS: Record<string, string[]> = {
  'mica:IdentityOfOfferorsManagementBodyMemberForOtherToken': [
    'Erika Example',
    'Max Example',
  ],
  'mica:BusinessAddressOfOfferorsManagementBodyMemberForOtherToken': [
    'Musterstraße 1, 10115 Berlin',
    'Musterstraße 1, 10115 Berlin',
  ],
  'mica:FunctionOfOfferorsManagementBodyMemberForOtherToken': [
    'Managing director',
    'Chief technology officer',
  ],
  'mica:IdentityOfIssuersManagementBodyMemberForOtherToken': [
    'Anna Sample',
    'Paul Sample',
  ],
  'mica:BusinessAddressOfIssuersManagementBodyMemberForOtherToken': [
    'Beispielweg 2, 9490 Vaduz',
    'Beispielweg 2, 9490 Vaduz',
  ],
  'mica:FunctionOfIssuersManagementBodyMemberForOtherToken': [
    'President of the foundation board',
    'Member of the foundation board',
  ],
  'mica:NameOfPersonInvolvedInImplementationOfOtherToken': [
    'Fictive Labs Ltd',
    'Fictive Advisory SARL',
  ],
  'mica:BusinessAddressOfPersonInvolvedInImplementationOfOtherToken': [
    '1 Example Street, Dublin',
    '2 Rue Exemple, Luxembourg',
  ],
}

const ROW_ENUMS: Record<string, { uri: string; label: string }[]> = {
  'mica:TypeOfPersonInvolvedInImplementationOfOtherToken': [
    { uri: `${MICA}DevelopmentTeam`, label: 'Development team' },
    { uri: `${MICA}Advisor`, label: 'Advisor' },
  ],
  'mica:DomicileOfCompanyOfPersonInvolvedInImplementationOfOtherToken': [
    { uri: countryEnumUri('IE'), label: 'Ireland' },
    { uri: countryEnumUri('LU'), label: 'Luxembourg' },
  ],
}

/** Concepts the complete report leaves out because ESMA's rules exclude them. */
const EXCLUDED = new Set([
  // A.15 is false, so A.17 (financial condition since registration) applies.
  'mica:InformationAboutOfferorsFinancialConditionForPastThreeYearsExplanatory',
  // G.16 is false: no compensation scheme to describe.
  'mica:DescriptionOfOtherTokenCompensationSchemesExplanatory',
])

function textBlockValue(node: Table2Node, index: number): Table2FactValue {
  if (index % 2 === 0) {
    return {
      kind: 'markdown',
      markdown: `**${node.title}.** This fictitious disclosure describes the ${node.title.toLowerCase()} of the Fictive Network project.\n\n- First point, see [the project site](https://example.org/docs?a=1&b=2)\n- Second point with a figure of 5 % & more\n\n| Item | Value |\n| --- | --- |\n| Supply | 100,000,000 |`,
    }
  }
  return {
    kind: 'text',
    text: `${node.title}: this fictitious disclosure is entered as plain text.\nIt has a second line.\n\nAnd a second paragraph.`,
  }
}

function valueFor(node: Table2Node, index: number): Table2FactValue | null {
  const q = node.qname
  if (STATEMENTS[q]) return { kind: 'statement', text: STATEMENTS[q] }
  switch (node.dataType) {
    case 'textBlock':
      return textBlockValue(node, index)
    case 'string':
      return { kind: 'text', text: STRINGS[q] ?? `${node.title} (example)` }
    case 'lei':
      return LEIS[q] ? { kind: 'text', text: LEIS[q] } : null
    case 'boolean':
      return q in BOOLEANS ? { kind: 'boolean', value: BOOLEANS[q] } : null
    case 'date':
      return DATES[q] ? { kind: 'date', iso: DATES[q] } : null
    case 'enumeration':
      return ENUMS[q] ? { kind: 'enum', ...ENUMS[q] } : null
    case 'enumerationSet':
      return { kind: 'enumSet', options: HOST_MEMBER_STATES }
    case undefined:
      return null
    default:
      return NUMBERS[q] ? { kind: 'number', ...NUMBERS[q] } : null
  }
}

function rowFacts(node: Table2Node): Table2Fact[] {
  const strings = ROWS[node.qname]
  if (strings) {
    return strings.map((text, i) => ({
      qname: node.qname,
      row: i + 1,
      value: { kind: 'text', text },
    }))
  }
  const enums = ROW_ENUMS[node.qname]
  if (enums) {
    return enums.map((option, i) => ({
      qname: node.qname,
      row: i + 1,
      value: { kind: 'enum', ...option },
    }))
  }
  return []
}

const COMPLETE_META = {
  entityIdentifier: { scheme: 'lei' as const, value: OFFEROR_LEI },
  notificationDate: '2026-11-02',
  title:
    'White paper for crypto-assets other than asset-referenced tokens or e-money tokens',
  tokenName: 'Fictive Token',
  tokenAbbreviation: 'FCT',
  language: 'en',
}

export function completeTable2Report(): Table2Report {
  const facts: Table2Fact[] = []
  TABLE2_NODES.forEach((node, index) => {
    if (node.abstract || !node.dataType) return
    if (isInSubtree(node, PART_C_ROOT) || EXCLUDED.has(node.qname)) return
    if (node.typedAxis) {
      facts.push(...rowFacts(node))
      return
    }
    const value = valueFor(node, index)
    if (value) facts.push({ qname: node.qname, value })
  })
  return { meta: { ...COMPLETE_META }, facts, issues: [] }
}

export function minimalTable2Report(): Table2Report {
  return {
    meta: {
      entityIdentifier: { scheme: 'national', value: 'HRB 000000 B' },
      notificationDate: null,
      title: '',
      tokenName: 'Fictive Token',
      tokenAbbreviation: '',
      language: 'de',
    },
    facts: [
      {
        qname: 'mica:NameOfOtherTokenOfferor',
        value: { kind: 'text', text: 'Fictive Offeror GmbH' },
      },
      {
        qname:
          'mica:OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
        value: { kind: 'text', text: 'HRB 000000 B' },
      },
      {
        qname: 'mica:StatementEnsuringComplianceWithUnderlyingRegulation',
        value: {
          kind: 'statement',
          text: STATEMENTS[
            'mica:StatementEnsuringComplianceWithUnderlyingRegulation'
          ],
        },
      },
      {
        qname: 'mica:DescriptionOfOtherTokenProjectExplanatory',
        value: { kind: 'markdown', markdown: 'A short description.' },
      },
      {
        qname: 'mica:IdentityOfOfferorsManagementBodyMemberForOtherToken',
        row: 1,
        value: { kind: 'text', text: 'Erika Example' },
      },
      {
        qname: 'mica:OfferorsResponseTimeDays',
        value: { kind: 'number', value: 30 },
      },
      // Empty values are omitted, never exported as empty facts.
      { qname: 'mica:OfferorsLegalForm', value: { kind: 'text', text: '   ' } },
    ],
    issues: [],
  }
}

/** Hostile inputs: markup, scripts, entities, broken HTML and control characters. */
export const ATTACK_STRINGS = [
  '<script>alert(1)</script> text after script',
  'See https://example.com/?a=1&b=2 and <https://example.org>',
  '- [ ] todo\n- [x] done',
  'Fee is 5&nbsp;EUR &euro; &copy; &#0; &#xD800;',
  '![alt "q"](https://example.com/a.png?x=1&y=2 "T")',
  '<img src="x" onerror="alert(1)">',
  'Some <b>bold text',
  '[click](javascript:alert(1)) and [mail](mailto:a@example.org) and info@example.org',
  '<iframe src="https://example.com"></iframe><style>body{display:none}</style>',
  ']]> <!-- comment --> <?pi x?> <![CDATA[x]]>',
  'Control\u0000chars\u0001\u0008\u000B\u000C\u001F and lone surrogate \uD800 end',
  '<div onclick="x()">click</div><svg onload="alert(1)"></svg>',
  '"quotes" & \'apostrophes\' < > &amp;amp;',
]

export function adversarialTable2Report(): Table2Report {
  const base = completeTable2Report()
  const attack = ATTACK_STRINGS.join('\n\n')
  const facts = base.facts.map((fact, i): Table2Fact => {
    const { value } = fact
    if (value.kind === 'markdown')
      return { ...fact, value: { kind: 'markdown', markdown: attack } }
    if (value.kind === 'text') {
      // Keep identifier-like strings valid; attack everything else.
      const isIdentifier =
        Object.values(LEIS).includes(value.text) ||
        /Identifier/.test(fact.qname)
      return isIdentifier
        ? fact
        : {
            ...fact,
            value: {
              kind: 'text',
              text: ATTACK_STRINGS[i % ATTACK_STRINGS.length],
            },
          }
    }
    if (value.kind === 'statement') {
      return {
        ...fact,
        value: {
          kind: 'statement',
          text: `${value.text}\n\n<script>alert(1)</script>`,
        },
      }
    }
    if (value.kind === 'enum') {
      return {
        ...fact,
        value: { ...value, label: '<b onmouseover="x">label</b> & "x"' },
      }
    }
    return fact
  })
  return {
    meta: {
      ...base.meta,
      title: 'Title <script>alert(1)</script> -- \u0007 & "q"',
      tokenName: '<img src=x onerror=alert(1)>',
      tokenAbbreviation: '--><!--',
    },
    facts,
    issues: [],
  }
}
