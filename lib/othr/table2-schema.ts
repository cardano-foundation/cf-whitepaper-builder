// GENERATED FILE - do not edit by hand.
// Source: ESMA MiCA taxonomy 2025-03-31, Table 2 (white papers for crypto-assets
// other than asset-referenced tokens or e-money tokens).
// Regenerate with: python3 -I scripts/generate-table2-schema.py <taxonomy-dir> > lib/othr/table2-schema.ts
import type { Table2Assertion, Table2Node } from './types'

export const TABLE2_SCHEMA_REF =
  'https://www.esma.europa.eu/taxonomy/mica/2025-03-31/mica_entry_table_2.xsd'
export const MICA_NAMESPACE =
  'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/'

export const TABLE2_NODES: readonly Table2Node[] = [
  {
    qname:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    code: '',
    parentCode: '',
    label:
      'Template for white papers for crypto-assets other than asset-referenced tokens or e-money tokens',
    title:
      'Template for white papers for crypto-assets other than asset-referenced tokens or e-money tokens',
    abstract: true,
    depth: 0,
    parent: null,
    periodType: 'duration',
  },
  {
    qname: 'mica:GeneralInformationAboutOtherTokensAbstract',
    code: '',
    parentCode: '',
    label: 'General information',
    title: 'General information',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:TableOfContentForOtherTokenWhitePaper',
    code: '00',
    parentCode: '',
    label: '00 Table of content',
    title: 'Table of content',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
  },
  {
    qname: 'mica:DateOfNotificationForOtherTokenWhitePaper',
    code: '01',
    parentCode: '',
    label: '01 Date of notification',
    title: 'Date of notification',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'instant',
    dataType: 'date',
  },
  {
    qname: 'mica:StatementEnsuringComplianceWithUnderlyingRegulation',
    code: '02',
    parentCode: '',
    label:
      '02 Statement in accordance with Article 6(3) of Regulation (EU) 2023/1114',
    title:
      'Statement in accordance with Article 6(3) of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      "Statement in accordance with Article 6(3) of Regulation (EU) 2023/1114. This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The offeror of the crypto-asset is solely responsible for the content of this crypto-asset white paper.’ Where relevant in accordance with Article 6(3), second subparagraph of Regulation (EU) 2023/1114, reference shall be made to ‘person seeking admission to trading' or to ‘operator of the trading platform’ instead of ‘offeror’.",
  },
  {
    qname: 'mica:ComplianceStatementAboutManagementConfirmation',
    code: '03',
    parentCode: '',
    label:
      '03 Compliance statement in accordance with Article 6(6) of Regulation (EU) 2023/1114',
    title:
      'Compliance statement in accordance with Article 6(6) of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      '‘This crypto-asset white paper complies with Title II of Regulation (EU) 2023/1114 and, to the best of the knowledge of the management body, the information presented in the crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.’',
  },
  {
    qname: 'mica:StatementAboutPotentialRisks',
    code: '04',
    parentCode: '',
    label:
      '04 Statement in accordance with Article 6(5), points (a), (b), (c), of Regulation (EU) 2023/1114',
    title:
      'Statement in accordance with Article 6(5), points (a), (b), (c), of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      '‘The crypto-asset referred to in this white paper may lose its value in part or in full, may not always be transferable and may not be liquid.’',
  },
  {
    qname: 'mica:StatementAboutExchangeabilityForOtherToken',
    code: '05',
    parentCode: '',
    label:
      '05 Statement in accordance with Article 6(5), point (d), of Regulation (EU) 2023/1114',
    title:
      'Statement in accordance with Article 6(5), point (d), of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      "'Statement in accordance with Article 6(5), point (d) of Regulation (EU) 2023/1114. [Include statement where the offer to the public concerns a utility token] ‘The utility token may not be exchangeable against the good or service promised in the crypto-asset white paper, especially in the case of a failure or discontinuation of the crypto-asset project’",
  },
  {
    qname: 'mica:StatementAboutCompensationAndGuaranteeForOtherToken',
    code: '06',
    parentCode: '',
    label:
      '06 Statement in accordance with Article 6(5), points (e) and (f), of Regulation (EU) 2023/1114',
    title:
      'Statement in accordance with Article 6(5), points (e) and (f), of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      "'Article 6(5), points (e) and (f) of Regulation (EU) 2023/1114. ‘The crypto-asset is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council. The crypto-asset is not covered by the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.’",
  },
  {
    qname: 'mica:OtherTokenOfferSummaryAbstract',
    code: '',
    parentCode: '',
    label: 'SUMMARY',
    title: 'SUMMARY',
    abstract: true,
    depth: 2,
    parent: 'mica:GeneralInformationAboutOtherTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:ClarificationRegardingOtherTokenOfferTerms',
    code: '07',
    parentCode: '',
    label:
      '07 Warning in accordance with Article 6(7), second subparagraph, of Regulation (EU) 2023/1114',
    title:
      'Warning in accordance with Article 6(7), second subparagraph, of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenOfferSummaryAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      "'Article 6(7), second subparagraph, of Regulation (EU) 2023/1114. ‘The summary should be read as an introduction to the crypto-asset white paper. The prospective holder should base any decision to purchase the asset-refenced token on the content of the crypto-asset white paper as a whole and not on the summary alone. The offer to the public of the crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law. The crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council (36) or any other offer document pursuant to Union or national law.’",
  },
  {
    qname: 'mica:DescriptionOfCharacteristicsOfOtherTokenExplanatory',
    code: '08',
    parentCode: '',
    label: '08 Characteristics of the crypto-asset',
    title: 'Characteristics of the crypto-asset',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenOfferSummaryAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A brief, clear and non-technical description of the characteristics of the crypto asset including information about rights and obligations of the purchaser, procedure and conditions for the exercise of those rights, conditions, if any, under which these rights and obligations may be modified. Where the white paper concerns a utility token, information about the quality and quantity of goods or services to which the utility tokens give access and restrictions on the transferability.',
  },
  {
    qname: 'mica:DescriptionOfFurtherInformationAboutUtilityTokensExplanatory',
    code: '09',
    parentCode: '',
    label: '09 Further information about utility tokens',
    title: 'Further information about utility tokens',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenOfferSummaryAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:OfferDescriptionExplanatory',
    code: '10',
    parentCode: '',
    label:
      '10 Key information about the offer to the public or admission to trading',
    title:
      'Key information about the offer to the public or admission to trading',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenOfferSummaryAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A brief and non-technical description of the offer to the public including information about the amount of the offer, including, where applicable, any minimum and maximum target subscription goals, issue price of the crypto-asset and subscription fees, the total number of crypto-assets to be offered; prospective holders; description, where applicable, of the various phases of the offer to the public of crypto-assets, including information on discounted purchase price for early purchasers of crypto-assets, subscription period. When applicable, the name of the crypto-asset service provider in charge of the placing of crypto-assets and the form of such placement (with or without a firm commitment basis); When applicable, the name of the trading platform for which the admission is sought.',
  },
  {
    qname:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    code: '',
    parentCode: '',
    label:
      'Part A - Information about offeror or person seeking admission to trading',
    title:
      'Part A - Information about offeror or person seeking admission to trading',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:NameOfOtherTokenOfferor',
    code: 'A.1',
    parentCode: '',
    label: 'A.1 Name',
    title: 'Name',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferorsLegalForm',
    code: 'A.2',
    parentCode: '',
    label: 'A.2 Legal form',
    title: 'Legal form',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferorsRegisteredAddressDetailsAbstract',
    code: 'A.3',
    parentCode: '',
    label: 'A.3 Registered address',
    title: 'Registered address',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OfferorsRegisteredAddress',
    code: '',
    parentCode: 'A.3',
    label: 'Registered address',
    title: 'Registered address',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferorsRegisteredCountry',
    code: '',
    parentCode: 'A.3',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:OfferorsRegisteredCountrySubdivision',
    code: '',
    parentCode: 'A.3',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:OfferorsHeadOfficeDetailsAbstract',
    code: 'A.4',
    parentCode: '',
    label: 'A.4 Head office',
    title: 'Head office',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OfferorsHeadOffice',
    code: '',
    parentCode: 'A.4',
    label: 'Head office',
    title: 'Head office',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferorsHeadOfficeCountry',
    code: '',
    parentCode: 'A.4',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:OfferorsHeadOfficeCountrySubdivision',
    code: '',
    parentCode: 'A.4',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:OfferorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferorsRegistrationDate',
    code: 'A.5',
    parentCode: '',
    label: 'A.5 Registration date',
    title: 'Registration date',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'date',
  },
  {
    qname: 'mica:OfferorsLegalEntityIdentifier',
    code: 'A.6',
    parentCode: '',
    label: 'A.6 Legal entity identifier',
    title: 'Legal entity identifier',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'lei',
    documentation:
      'Legal entity identifier of the offeror or person seeking admission to trading.',
  },
  {
    qname:
      'mica:OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    code: 'A.7',
    parentCode: '',
    label:
      'A.7 Another identifier required pursuant to applicable national law',
    title: 'Another identifier required pursuant to applicable national law',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'National identifier based on the nationality of the offeror or the person seeking admission to trading, if required under the applicable national law This field only applies to entities that are not eligible for a legal entity identifier and for which a national identifier is required under applicable national law.',
  },
  {
    qname: 'mica:OfferorsContactTelephoneNumber',
    code: 'A.8',
    parentCode: '',
    label: 'A.8 Contact telephone number',
    title: 'Contact telephone number',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Contact telephone number of the offeror or the person seeking admission to trading',
  },
  {
    qname: 'mica:OfferorsEmailAddress',
    code: 'A.9',
    parentCode: '',
    label: 'A.9 E-mail address',
    title: 'E-mail address',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'E-mail address of the offeror or the person seeking admission to trading.',
  },
  {
    qname: 'mica:OfferorsResponseTimeDays',
    code: 'A.10',
    parentCode: '',
    label: 'A.10 Response time (days)',
    title: 'Response time (days)',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'integer',
    documentation:
      'Period of days within which an investor will receive an answer via that telephone number or email address',
  },
  {
    qname: 'mica:IdentificationOfOfferorsParentCompany',
    code: 'A.11',
    parentCode: '',
    label: 'A.11 Parent company',
    title: 'Parent company',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation: 'Where applicable, the identity of the parent company.',
  },
  {
    qname: 'mica:MembersOfOfferorsManagementBodyForOtherTokenAbstract',
    code: 'A.12',
    parentCode: '',
    label: 'A.12 Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfOfferorsManagementBodyForOtherTokenTable',
    code: '',
    parentCode: 'A.12',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:LineIdentifierForOfferorsManagementBodyMemberForOtherTokenTypedAxis',
    code: '',
    parentCode: 'A.12',
    label: 'Line identifier',
    title: 'Line identifier',
    abstract: true,
    depth: 4,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenTable',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfOfferorsManagementBodyForOtherTokenLineItems',
    code: '',
    parentCode: 'A.12',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IdentityOfOfferorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'A.12',
    label: 'Identity',
    title: 'Identity',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOfferorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOfferorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:BusinessAddressOfOfferorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'A.12',
    label: 'Business address',
    title: 'Business address',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOfferorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOfferorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:FunctionOfOfferorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'A.12',
    label: 'Function',
    title: 'Function',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOfferorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOfferorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOfferorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:OfferorsBusinessActivityExplanatory',
    code: 'A.13',
    parentCode: '',
    label: 'A.13 Business activity',
    title: 'Business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Business or professional activity of the offeror or person seeking admission to trading, including principal activities and principal markets.',
  },
  {
    qname: 'mica:ParentCompanyBusinessActivityOfOfferorSideExplanatory',
    code: 'A.14',
    parentCode: '',
    label: 'A.14 Parent company business activity',
    title: 'Parent company business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, business or professional activity of the parent company, including principal activities and principal markets.',
  },
  {
    qname: 'mica:NewlyEstablishedOfferorsIndicator',
    code: 'A.15',
    parentCode: '',
    label: 'A.15 Newly established',
    title: 'Newly established',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the offeror or person seeking admission to trading has been established for the past three years.',
  },
  {
    qname:
      'mica:InformationAboutOfferorsFinancialConditionForPastThreeYearsExplanatory',
    code: 'A.16',
    parentCode: '',
    label: 'A.16 Financial condition for the past three years',
    title: 'Financial condition for the past three years',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where the offeror or person seeking admission to trading has been established for the past three years, the financial condition of the offeror or person seeking admission to trading over the past three years. This shall be assessed based on a fair review of the development and performance of the business of the offeror or person seeking admission to trading and of its position for each year and interim period for which historical financial information is required, including the causes of material changes. The review shall be a balanced and comprehensive analysis of the development and performance of the business of the offeror or person seeking admission to trading and of its position, consistent with the size and complexity of the business. The analysis shall include both financial and, where appropriate, non-financial Key Performance Indicators relevant to the business. The analysis shall, where appropriate, include references to, and additional explanations of, amounts reported in the annual financial statements (where available), information regarding unusual or infrequent events or new developments, materially affecting the income from operations and indicate the extent to which income was so affected, information concerning capital resources (both short term and long term) and an explanation of the sources and amounts of and a narrative description of the cash flows.',
  },
  {
    qname:
      'mica:InformationAboutOfferorsFinancialConditionSinceRegistrationExplanatory',
    code: 'A.17',
    parentCode: '',
    label: 'A.17 Financial condition since registration',
    title: 'Financial condition since registration',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where the offeror or person seeking admission to trading has not been established for the past three years, description of its financial condition since the date of its registration. The analysis shall include both financial and, where appropriate, non-financial Key Performance Indicators relevant to the particular business. The analysis shall, where appropriate, include references to, and additional explanations of, amounts reported in the annual financial statements (when available), information regarding unusual or infrequent events or new developments, materially affecting the income from operations and indicate the extent to which income was so affected, information concerning capital resources (both short term and long term) and an explanation of the sources and amounts of and a narrative description of the cash flows. This shall be assessed based on a fair review of the development and performance of the business of the offeror or person seeking admission to trading and of its position for each year and interim period for which historical financial information is available, including the causes of material changes. The review shall be a balanced and comprehensive analysis of the development and performance of the business of the offeror or person seeking admission to trading and of its position, consistent with the size and complexity of the business.',
  },
  {
    qname:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    code: '',
    parentCode: '',
    label:
      'Part B - Information about issuer, if different from offeror or person seeking admission to trading',
    title:
      'Part B - Information about issuer, if different from offeror or person seeking admission to trading',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading',
    code: 'B.1',
    parentCode: '',
    label:
      'B.1 Issuer different from offerror or person seeking admission to trading',
    title:
      'Issuer different from offerror or person seeking admission to trading',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the issuer is different from the offeror or person seeking admission to trading.',
  },
  {
    qname: 'mica:NameOfOtherTokenIssuer',
    code: 'B.2',
    parentCode: '',
    label: 'B.2 Name',
    title: 'Name',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersLegalForm',
    code: 'B.3',
    parentCode: '',
    label: 'B.3 Legal form',
    title: 'Legal form',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersRegisteredAddressDetailsAbstract',
    code: 'B.4',
    parentCode: '',
    label: 'B.4 Registered address',
    title: 'Registered address',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IssuersRegisteredAddress',
    code: '',
    parentCode: 'B.4',
    label: 'Registered addess',
    title: 'Registered addess',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersRegisteredCountry',
    code: '',
    parentCode: 'B.4',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:IssuersRegisteredCountrySubdivision',
    code: '',
    parentCode: 'B.4',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersHeadOfficeDetailsAbstract',
    code: 'B.5',
    parentCode: '',
    label: 'B.5 Head office',
    title: 'Head office',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IssuersHeadOffice',
    code: '',
    parentCode: 'B.5',
    label: 'Head office',
    title: 'Head office',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersHeadOfficeCountry',
    code: '',
    parentCode: 'B.5',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:IssuersHeadOfficeCountrySubdivision',
    code: '',
    parentCode: 'B.5',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuersHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:IssuersRegistrationDate',
    code: 'B.6',
    parentCode: '',
    label: 'B.6 Registration date',
    title: 'Registration date',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'date',
  },
  {
    qname: 'mica:IssuersLegalEntityIdentifier',
    code: 'B.7',
    parentCode: '',
    label: 'B.7 Legal entity identifier',
    title: 'Legal entity identifier',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'lei',
    documentation: 'Legal entity identifier',
  },
  {
    qname:
      'mica:IssuersAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    code: 'B.8',
    parentCode: '',
    label:
      'B.8 Another identifier required pursuant to applicable national law',
    title: 'Another identifier required pursuant to applicable national law',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'National identifier based on the nationality of the issuer, if required under the applicable national law. This field only applies to entities that are not eligible for a legal entity identifier and for which a national identifier is required under applicable national law.',
  },
  {
    qname: 'mica:IdentificationOfIssuersParentCompany',
    code: 'B.9',
    parentCode: '',
    label: 'B.9 Parent company',
    title: 'Parent company',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation: 'Where applicable, the identity of the parent company.',
  },
  {
    qname: 'mica:MembersOfIssuersManagementBodyForOtherTokenAbstract',
    code: 'B.10',
    parentCode: '',
    label: 'B.10 Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfIssuersManagementBodyForOtherTokenTable',
    code: '',
    parentCode: 'B.10',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:LineIdentifierForIssuersManagementBodyMemberForOtherTokenTypedAxis',
    code: '',
    parentCode: 'B.10',
    label: 'Line identifier',
    title: 'Line identifier',
    abstract: true,
    depth: 4,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenTable',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfIssuersManagementBodyForOtherTokenLineItems',
    code: '',
    parentCode: 'B.10',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IdentityOfIssuersManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'B.10',
    label: 'Identity',
    title: 'Identity',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForIssuersManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:BusinessAddressOfIssuersManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'B.10',
    label: 'Business address',
    title: 'Business address',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForIssuersManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:FunctionOfIssuersManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'B.10',
    label: 'Function',
    title: 'Function',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfIssuersManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForIssuersManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:IssuersBusinessActivityExplanatory',
    code: 'B.11',
    parentCode: '',
    label: 'B.11 Business activity',
    title: 'Business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Business or professional activity of the issuer, including principal activities, principal markets and recent financial condition.',
  },
  {
    qname: 'mica:ParentCompanyBusinessActivityOfIssuerSideExplanatory',
    code: 'B.12',
    parentCode: '',
    label: 'B.12 Parent company business activity',
    title: 'Parent company business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutIssuerIfDifferentFromOfferorOrPersonSeekingAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, business or professional activity of the parent company, including principal activities and principal markets.',
  },
  {
    qname:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    code: '',
    parentCode: '',
    label:
      'Part C - Information about the operator of the trading platform in cases where it draws up the crypto-asset white paper and information about other persons drawing the crypto-asset white paper pursuant to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    title:
      'Part C - Information about the operator of the trading platform in cases where it draws up the crypto-asset white paper and information about other persons drawing the crypto-asset white paper pursuant to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:NameOfOtherTokenOperator',
    code: 'C.1',
    parentCode: '',
    label: 'C.1 Name',
    title: 'Name',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsLegalForm',
    code: 'C.2',
    parentCode: '',
    label: 'C.2 Legal form',
    title: 'Legal form',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsRegisteredAddressDetailsAbstract',
    code: 'C.3',
    parentCode: '',
    label: 'C.3 Registered address',
    title: 'Registered address',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OperatorsRegisteredAddress',
    code: '',
    parentCode: 'C.3',
    label: 'Registered address',
    title: 'Registered address',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsRegisteredCountry',
    code: '',
    parentCode: 'C.3',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:OperatorsRegisteredCountrySubdivision',
    code: '',
    parentCode: 'C.3',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsRegisteredAddressDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsHeadOfficeDetailsAbstract',
    code: 'C.4',
    parentCode: '',
    label: 'C.4 Head office',
    title: 'Head office',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OperatorsHeadOffice',
    code: '',
    parentCode: 'C.4',
    label: 'Head office',
    title: 'Head office',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsHeadOfficeCountry',
    code: '',
    parentCode: 'C.4',
    label: 'Country',
    title: 'Country',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
  },
  {
    qname: 'mica:OperatorsHeadOfficeCountrySubdivision',
    code: '',
    parentCode: 'C.4',
    label: 'Sub-division',
    title: 'Sub-division',
    abstract: false,
    depth: 3,
    parent: 'mica:OperatorsHeadOfficeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OperatorsRegistrationDate',
    code: 'C.5',
    parentCode: '',
    label: 'C.5 Registration date',
    title: 'Registration date',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'date',
  },
  {
    qname: 'mica:OperatorsLegalEntityIdentifier',
    code: 'C.6',
    parentCode: '',
    label: 'C.6 Legal entity identifier',
    title: 'Legal entity identifier',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'lei',
    documentation:
      'Legal entity identifier of the operator of the trading platform',
  },
  {
    qname:
      'mica:OperatorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw',
    code: 'C.7',
    parentCode: '',
    label:
      'C.7 Another identifier required pursuant to applicable national law',
    title: 'Another identifier required pursuant to applicable national law',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'National identifier based on the nationality of the issuer, if required under the applicable national law. This field only applies to entities that are not eligible for a legal entity identifier and for which a national identifier is required under applicable national law.',
  },
  {
    qname: 'mica:IdentificationOfOperatorsParentCompany',
    code: 'C.8',
    parentCode: '',
    label: 'C.8 Parent company',
    title: 'Parent company',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation: 'Where applicable, the identity of the parent company.',
  },
  {
    qname: 'mica:ReasonForCryptoassetWhitePaperPreparationExplanatory',
    code: 'C.9',
    parentCode: '',
    label: 'C.9 Reason for crypto-asset white paper preparation',
    title: 'Reason for crypto-asset white paper preparation',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'instant',
    dataType: 'textBlock',
    documentation:
      'The reason why the operator of the trading platform drew up the crypto-asset white paper.',
  },
  {
    qname: 'mica:MembersOfOperatorsManagementBodyForOtherTokenAbstract',
    code: 'C.10',
    parentCode: '',
    label: 'C.10 Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfOperatorsManagementBodyForOtherTokenTable',
    code: '',
    parentCode: 'C.10',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:LineIdentifierForOperatorsManagementBodyMemberForOtherTokenTypedAxis',
    code: '',
    parentCode: 'C.10',
    label: 'Line identifier',
    title: 'Line identifier',
    abstract: true,
    depth: 4,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenTable',
    periodType: 'duration',
  },
  {
    qname: 'mica:MembersOfOperatorsManagementBodyForOtherTokenLineItems',
    code: '',
    parentCode: 'C.10',
    label: 'Members of management body',
    title: 'Members of management body',
    abstract: true,
    depth: 3,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IdentityOfOperatorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'C.10',
    label: 'Identity',
    title: 'Identity',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOperatorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOperatorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:BusinessAddressOfOperatorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'C.10',
    label: 'Business address',
    title: 'Business address',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOperatorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOperatorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:FunctionOfOperatorsManagementBodyMemberForOtherToken',
    code: '',
    parentCode: 'C.10',
    label: 'Function',
    title: 'Function',
    abstract: false,
    depth: 4,
    parent: 'mica:MembersOfOperatorsManagementBodyForOtherTokenLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForOperatorsManagementBodyMemberForOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForOperatorsManagementBodyMemberForOtherToken',
    },
  },
  {
    qname: 'mica:OperatorsBusinessActivityExplanatory',
    code: 'C.11',
    parentCode: '',
    label: 'C.11 Operator business activity',
    title: 'Operator business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Business or professional activity of the operator, including principal activities and principal markets.',
  },
  {
    qname: 'mica:ParentCompanyBusinessActivityOfOperatorSideExplanatory',
    code: 'C.12',
    parentCode: '',
    label: 'C.12 Parent company business activity',
    title: 'Parent company business activity',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, business or professional activity of the parent company, including principal activities and principal markets.',
  },
  {
    qname: 'mica:OtherPersonsDrawingUpCryptoassetWhitePaperExplanatory',
    code: 'C.13',
    parentCode: '',
    label:
      'C.13 Other persons drawing up the crypto-asset white paper according to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    title:
      'Other persons drawing up the crypto-asset white paper according to Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Article 6(1), second subparagraph, of Regulation (EU) 2023/1114. Where different from the offeror, person seeking admission to trading, issuer, operator of the trading platform, indication of the identity of the person drawing up the crypto-asset white paper.',
  },
  {
    qname: 'mica:ReasonForDrawingWhitePaperExplanatory',
    code: 'C.14',
    parentCode: '',
    label:
      'C.14 Reason for drawing the white paper by persons referred to in Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    title:
      'Reason for drawing the white paper by persons referred to in Article 6(1), second subparagraph, of Regulation (EU) 2023/1114',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOperatorOfTradingPlatformInCasesWhereItDrawsUpCryptoassetWhitePaperAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Article 6(1), second subparagraph, of Regulation (EU) 2023/1114. Where the white paper is drawn up by a person different from the offeror, person seeking admission to trading, issuer, operator of the trading platform, reason for drawing up the white paper.',
  },
  {
    qname: 'mica:InformationAboutOtherTokenProjectAbstract',
    code: '',
    parentCode: '',
    label: 'Part D - Information about other token project',
    title: 'Part D - Information about other token project',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:NameOfOtherTokenProject',
    code: 'D.1',
    parentCode: '',
    label: 'D.1 Crypto-asset project name',
    title: 'Crypto-asset project name',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Name of the crypto-asset project, if different from the name of the offeror or person seeking admission to trading',
  },
  {
    qname: 'mica:NameOfOtherToken',
    code: 'D.2',
    parentCode: '',
    label: 'D.2 Crypto-asset name',
    title: 'Crypto-asset name',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Name of the crypto-assets, if different from the name of the offeror or person seeking admission to trading',
  },
  {
    qname: 'mica:OtherTokenProjectAbbreviation',
    code: 'D.3',
    parentCode: '',
    label: 'D.3 Abbreviation',
    title: 'Abbreviation',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation: 'Abbreviation or ticker handler',
  },
  {
    qname: 'mica:DescriptionOfOtherTokenProjectExplanatory',
    code: 'D.4',
    parentCode: '',
    label: 'D.4 Crypto-asset project description',
    title: 'Crypto-asset project description',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'A brief description of the crypto-asset project',
  },
  {
    qname:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectAbstract',
    code: 'D.5',
    parentCode: '',
    label:
      'D.5 Details of all natural or legal persons involved in implementation of crypto-asset project',
    title:
      'Details of all natural or legal persons involved in implementation of crypto-asset project',
    abstract: true,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectTable',
    code: '',
    parentCode: 'D.5',
    label:
      'Details of all natural or legal persons involved in implementation of crypto-asset project',
    title:
      'Details of all natural or legal persons involved in implementation of crypto-asset project',
    abstract: true,
    depth: 3,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:LineIdentifierForPersonsInvolvedInImplementationOfOtherTokenTypedAxis',
    code: '',
    parentCode: 'D.5',
    label: 'Line identifier',
    title: 'Line identifier',
    abstract: true,
    depth: 4,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectTable',
    periodType: 'duration',
  },
  {
    qname:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectLineItems',
    code: '',
    parentCode: 'D.5',
    label:
      'Details of all natural or legal persons involved in implementation of crypto-asset project',
    title:
      'Details of all natural or legal persons involved in implementation of crypto-asset project',
    abstract: true,
    depth: 3,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:TypeOfPersonInvolvedInImplementationOfOtherToken',
    code: '',
    parentCode: 'D.5',
    label: 'Type of person',
    title: 'Type of person',
    abstract: false,
    depth: 4,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectLineItems',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:ListOfPersonTypesDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#Advisor',
        label: 'Advisor',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DevelopmentTeam',
        label: 'Development team',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CryptoassetServiceProvider',
        label: 'Crypto-asset service provider',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OtherPersonInvolvedInImplementation',
        label: 'Other person involved in implementation',
      },
    ],
    typedAxis: {
      axis: 'mica:LineIdentifierForPersonsInvolvedInImplementationOfOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForPersonsInvolvedInImplementationOfOtherToken',
    },
  },
  {
    qname: 'mica:NameOfPersonInvolvedInImplementationOfOtherToken',
    code: '',
    parentCode: 'D.5',
    label: 'Name of person',
    title: 'Name of person',
    abstract: false,
    depth: 4,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForPersonsInvolvedInImplementationOfOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForPersonsInvolvedInImplementationOfOtherToken',
    },
  },
  {
    qname: 'mica:BusinessAddressOfPersonInvolvedInImplementationOfOtherToken',
    code: '',
    parentCode: 'D.5',
    label: 'Business address of person',
    title: 'Business address of person',
    abstract: false,
    depth: 4,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectLineItems',
    periodType: 'duration',
    dataType: 'string',
    typedAxis: {
      axis: 'mica:LineIdentifierForPersonsInvolvedInImplementationOfOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForPersonsInvolvedInImplementationOfOtherToken',
    },
  },
  {
    qname: 'mica:DomicileOfCompanyOfPersonInvolvedInImplementationOfOtherToken',
    code: '',
    parentCode: 'D.5',
    label: 'Domicile of company',
    title: 'Domicile of company',
    abstract: false,
    depth: 4,
    parent:
      'mica:DetailsOfAllNaturalOrLegalPersonsInvolvedInImplementationOfOtherTokenProjectLineItems',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'country:CountryDomain',
    typedAxis: {
      axis: 'mica:LineIdentifierForPersonsInvolvedInImplementationOfOtherTokenTypedAxis',
      domainElement:
        'mica:lineIdentifierForPersonsInvolvedInImplementationOfOtherToken',
    },
  },
  {
    qname: 'mica:UtilityTokenClassificationForOtherTokenProjectIndicator',
    code: 'D.6',
    parentCode: '',
    label: 'D.6 Utility token classification',
    title: 'Utility token classification',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the crypto-asset project concerns utility tokens',
  },
  {
    qname:
      'mica:KeyFeaturesOfGoodsOrServicesForUtilityTokenProjectsExplanatory',
    code: 'D.7',
    parentCode: '',
    label: 'D.7 Key features of goods or services for utility token projects',
    title: 'Key features of goods or services for utility token projects',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, key features of the goods or services to be developed for utility tokens crypto-asset projects.',
  },
  {
    qname: 'mica:PlansForTokenAbstract',
    code: 'D.8',
    parentCode: '',
    label: 'D.8 Plans for the token',
    title: 'Plans for the token',
    abstract: true,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:DescriptionOfPastMilestonesExplanatory',
    code: '',
    parentCode: 'D.8',
    label: 'Description of past milestones',
    title: 'Description of past milestones',
    abstract: false,
    depth: 3,
    parent: 'mica:PlansForTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:DescriptionOfFutureMilestonesExplanatory',
    code: '',
    parentCode: 'D.8',
    label: 'Description of future milestones',
    title: 'Description of future milestones',
    abstract: false,
    depth: 3,
    parent: 'mica:PlansForTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:ResourceAllocationExplanatory',
    code: 'D.9',
    parentCode: '',
    label: 'D.9 Resource allocation',
    title: 'Resource allocation',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, information about resources, including financial resources, already allocated to the project.',
  },
  {
    qname: 'mica:PlannedUseOfCollectedFundsOrOtherTokensExplanatory',
    code: 'D.10',
    parentCode: '',
    label: 'D.10 Planned use of collected funds or other tokens',
    title: 'Planned use of collected funds or other tokens',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokenProjectAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, planned use of any funds or other crypto-assets collected.',
  },
  {
    qname:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    code: '',
    parentCode: '',
    label:
      'Part E - Information about offer to public of other tokens or their admission to trading',
    title:
      'Part E - Information about offer to public of other tokens or their admission to trading',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:PublicOfferingOrAdmissionToTrading',
    code: 'E.1',
    parentCode: '',
    label: 'E.1 Public offering or admission to trading',
    title: 'Public offering or admission to trading',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain:
      'mica:ListOfIndicatorsIfPublicOfferingOrAdmissionToTradingDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AdmissionToTrading',
        label: 'Admission to trading',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferToPublic',
        label: 'Offer to public',
      },
    ],
  },
  {
    qname: 'mica:ReasonsForPublicOfferOrAdmissionToTradingExplanatory',
    code: 'E.2',
    parentCode: '',
    label: 'E.2 Reasons for public offer or admission to trading',
    title: 'Reasons for public offer or admission to trading',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'The reasons for the offer to the public or for seeking admission to trading, including what is the intended use of the funds raised with the offer.',
  },
  {
    qname: 'mica:FundraisingTargetDetailsAbstract',
    code: 'E.3',
    parentCode: '',
    label: 'E.3 Fundraising target',
    title: 'Fundraising target',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:FundraisingTargetExpressedInCurrency',
    code: '',
    parentCode: 'E.3',
    label: 'Target expressed in currency',
    title: 'Target expressed in currency',
    abstract: false,
    depth: 3,
    parent: 'mica:FundraisingTargetDetailsAbstract',
    periodType: 'duration',
    dataType: 'monetary',
  },
  {
    qname: 'mica:FundraisingTargetExpressedInUnits',
    code: '',
    parentCode: 'E.3',
    label: 'Target expressed in units',
    title: 'Target expressed in units',
    abstract: false,
    depth: 3,
    parent: 'mica:FundraisingTargetDetailsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
  },
  {
    qname: 'mica:FundraisingTargetExpressedInUnitsDigitalTokenIdentifier',
    code: '',
    parentCode: 'E.3',
    label: 'Target expressed in digital token identifier',
    title: 'Target expressed in digital token identifier',
    abstract: false,
    depth: 3,
    parent: 'mica:FundraisingTargetDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:MinimumSubscriptionGoalsDetailsAbstract',
    code: 'E.4',
    parentCode: '',
    label: 'E.4 Minimum subscription goals',
    title: 'Minimum subscription goals',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:MinimumSubscriptionGoalExpressedInCurrency',
    code: '',
    parentCode: 'E.4',
    label: 'Goals expressed in currency',
    title: 'Goals expressed in currency',
    abstract: false,
    depth: 3,
    parent: 'mica:MinimumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'monetary',
  },
  {
    qname: 'mica:MinimumSubscriptionGoalExpressedInUnits',
    code: '',
    parentCode: 'E.4',
    label: 'Goals expressed in units',
    title: 'Goals expressed in units',
    abstract: false,
    depth: 3,
    parent: 'mica:MinimumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
  },
  {
    qname: 'mica:MinimumSubscriptionGoalExpressedInUnitsDigitalTokenIdentifier',
    code: '',
    parentCode: 'E.4',
    label: 'Goals expressed in digital token identifier',
    title: 'Goals expressed in digital token identifier',
    abstract: false,
    depth: 3,
    parent: 'mica:MinimumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:MaximumSubscriptionGoalsDetailsAbstract',
    code: 'E.5',
    parentCode: '',
    label: 'E.5 Maximum subscription goals',
    title: 'Maximum subscription goals',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:MaximumSubscriptionGoalsExpressedInCurrency',
    code: '',
    parentCode: 'E.5',
    label: 'Goals expressed in currency',
    title: 'Goals expressed in currency',
    abstract: false,
    depth: 3,
    parent: 'mica:MaximumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'monetary',
  },
  {
    qname: 'mica:MaximumSubscriptionGoalsExpressedInUnits',
    code: '',
    parentCode: 'E.5',
    label: 'Goals expressed in units',
    title: 'Goals expressed in units',
    abstract: false,
    depth: 3,
    parent: 'mica:MaximumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
  },
  {
    qname:
      'mica:MaximumSubscriptionGoalsExpressedInUnitsDigitalTokenIdentifier',
    code: '',
    parentCode: 'E.5',
    label: 'Goals expressed in digital token identifier',
    title: 'Goals expressed in digital token identifier',
    abstract: false,
    depth: 3,
    parent: 'mica:MaximumSubscriptionGoalsDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OversubscriptionAcceptanceIndicator',
    code: 'E.6',
    parentCode: '',
    label: 'E.6 Oversubscription acceptance',
    title: 'Oversubscription acceptance',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation: 'Indication whether oversubscriptions are accepted.',
  },
  {
    qname: 'mica:OversubscriptionAllocationExplanatory',
    code: 'E.7',
    parentCode: '',
    label: 'E.7 Oversubscription allocation',
    title: 'Oversubscription allocation',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where oversubscriptions are accepted, how they are allocated.',
  },
  {
    qname: 'mica:IssuePriceDetailsAbstract',
    code: '',
    parentCode: '',
    label: 'Issue price details',
    title: 'Issue price details',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:IssuePrice',
    code: 'E.8',
    parentCode: '',
    label: 'E.8 Issue price',
    title: 'Issue price',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuePriceDetailsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
    documentation:
      'The issue price of the crypto-asset being offered to the public in an official currency or any other crypto-assets.',
  },
  {
    qname: 'mica:OfficialCurrencyDeterminingIssuePrice',
    code: 'E.9',
    parentCode: '',
    label: 'E.9 Official currency determining issue price',
    title: 'Official currency determining issue price',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuePriceDetailsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'currency:CurrencyDomain',
    documentation:
      'The official currency or any other crypto-assets on the basis of which the issue price of the crypto asset is being offered to the public.',
  },
  {
    qname: 'mica:AnyOtherOtherTokensDeterminingIssuePrice',
    code: 'E.9',
    parentCode: '',
    label: 'E.9 Any other tokens determining issue price',
    title: 'Any other tokens determining issue price',
    abstract: false,
    depth: 3,
    parent: 'mica:IssuePriceDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'The official currency or any other crypto-assets on the basis of which the issue price of the crypto asset is being offered to the public.',
  },
  {
    qname: 'mica:SubscriptionFeeDetailsAbstract',
    code: 'E.10',
    parentCode: '',
    label: 'E.10 Subscription fee',
    title: 'Subscription fee',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:SubscriptionFeeExpressedInCurrency',
    code: '',
    parentCode: 'E.10',
    label: 'Fee expressed in currency',
    title: 'Fee expressed in currency',
    abstract: false,
    depth: 3,
    parent: 'mica:SubscriptionFeeDetailsAbstract',
    periodType: 'duration',
    dataType: 'monetary',
  },
  {
    qname: 'mica:SubscriptionFeeExpressedInUnits',
    code: '',
    parentCode: 'E.10',
    label: 'Fee expressed in units',
    title: 'Fee expressed in units',
    abstract: false,
    depth: 3,
    parent: 'mica:SubscriptionFeeDetailsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
  },
  {
    qname: 'mica:SubscriptionFeeExpressedInUnitsDigitalTokenIdentifier',
    code: '',
    parentCode: 'E.10',
    label: 'Fee expressed in digital token identifier',
    title: 'Fee expressed in digital token identifier',
    abstract: false,
    depth: 3,
    parent: 'mica:SubscriptionFeeDetailsAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OfferPriceDeterminationMethodExplanatory',
    code: 'E.11',
    parentCode: '',
    label: 'E.11 Offer price determination method',
    title: 'Offer price determination method',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Method in accordance with which the offer price will be determined.',
  },
  {
    qname: 'mica:TotalNumberOfOfferedOrTradedOtherTokens',
    code: 'E.12',
    parentCode: '',
    label: 'E.12 Total number of offered or traded other tokens',
    title: 'Total number of offered or traded other tokens',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'instant',
    dataType: 'integer',
    documentation:
      'Where applicable, the total number of crypto-assets to be offered to the public or admitted to trading.',
  },
  {
    qname: 'mica:TargetedHoldersForOtherToken',
    code: 'E.13',
    parentCode: '',
    label: 'E.13 Targeted holders',
    title: 'Targeted holders',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:ListOfTargetedHoldersDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ProfessionalInvestors',
        label: 'Professional investors',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RetailInvestors',
        label: 'Retail investors',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AllTypesOfInvestors',
        label: 'All types of investors',
      },
    ],
    documentation:
      'Indication of the prospective holders targeted by the offer to the public of the crypto-asset or admission of such crypto-asset to trading.',
  },
  {
    qname: 'mica:HolderRestrictionsExplanatory',
    code: 'E.14',
    parentCode: '',
    label: 'E.14 Holder restrictions',
    title: 'Holder restrictions',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Indication of any restriction as regards the type of holders for such crypto-asset.',
  },
  {
    qname: 'mica:ReimbursementNotice',
    code: 'E.15',
    parentCode: '',
    label: 'E.15 Reimbursement notice',
    title: 'Reimbursement notice',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Purchasers participating in the offer to the public of crypto-assets will be able to be reimbursed if the minimum target subscription goal is not reached at the end of the offer to the public, if they exercise the right to withdrawal foreseen in Article 13 of Regulation (EU) 2023/1114 or if the offer is cancelled.',
  },
  {
    qname: 'mica:RefundMechanismExplanatory',
    code: 'E.16',
    parentCode: '',
    label: 'E.16 Refund mechanism',
    title: 'Refund mechanism',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Detailed description of the refund mechanism.',
  },
  {
    qname: 'mica:RefundTimelineExplanatory',
    code: 'E.17',
    parentCode: '',
    label: 'E.17 Refund timeline',
    title: 'Refund timeline',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Expected timeline of when such refunds will be completed.',
  },
  {
    qname: 'mica:DescriptionOfOtherTokenProjectPhasesExplanatory',
    code: 'E.18',
    parentCode: '',
    label: 'E.18 Offer phases',
    title: 'Offer phases',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information about the various phases of the offer to the public of the crypto-asset.',
  },
  {
    qname: 'mica:DisclosureOfEarlyPurchaseDiscountExplanatory',
    code: 'E.19',
    parentCode: '',
    label: 'E.19 Early purchase discount',
    title: 'Early purchase discount',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information on discounted purchase price for early purchasers of the crypto-asset - (pre-public sales) and in the case of discounted purchase price for some purchasers, an explanation as to why the purchase prices may be different and a description of the impact on the other investors.',
  },
  {
    qname: 'mica:TimelimitedOfferIndicator',
    code: 'E.20',
    parentCode: '',
    label: 'E.20 Time-limited offer',
    title: 'Time-limited offer',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'instant',
    dataType: 'boolean',
    documentation: 'Indication whether the offer is time-limited.',
  },
  {
    qname: 'mica:SubscriptionPeriodBeginning',
    code: 'E.21',
    parentCode: '',
    label: 'E.21 Subscription period beginning',
    title: 'Subscription period beginning',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'For time-limited offers, the beginning of the subscription period during which the offer to the public is open.',
  },
  {
    qname: 'mica:SubscriptionPeriodEnd',
    code: 'E.22',
    parentCode: '',
    label: 'E.22 Subscription period end',
    title: 'Subscription period end',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'For time-limited offers, the end of the subscription period during which the offer to the public is open.',
  },
  {
    qname:
      'mica:SafeguardingArrangementsForOfferedFundsOrOtherTokensExplanatory',
    code: 'E.23',
    parentCode: '',
    label: 'E.23 Safeguarding arrangements for offered funds or other tokens',
    title: 'Safeguarding arrangements for offered funds or other tokens',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'The arrangements to safeguard funds or other crypto-assets as referred to in Article 10 of Regulation (EU) 2023/1114 during the time-limited offer to the public or during the withdrawal period.',
  },
  {
    qname: 'mica:PaymentMethodsForOtherTokenPurchaseExplanatory',
    code: 'E.24',
    parentCode: '',
    label: 'E.24 Payment methods for other token purchase',
    title: 'Payment methods for other token purchase',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Methods of payment to purchase the crypto-assets.',
  },
  {
    qname: 'mica:ValueTransferMethodsForReimbursementExplanatory',
    code: 'E.25',
    parentCode: '',
    label: 'E.25 Value transfer methods for reimbursement',
    title: 'Value transfer methods for reimbursement',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Methods of transfer of the value to the purchasers when they are entitled to be reimbursed.',
  },
  {
    qname: 'mica:RighOfWithdrawalExplanatory',
    code: 'E.26',
    parentCode: '',
    label: 'E.26 Right of withdrawal',
    title: 'Right of withdrawal',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'In the case of offers to the public, information on the right of withdrawal as referred to in Article 13 of Regulation (EU) 2023/1114.',
  },
  {
    qname: 'mica:TransferOfPurchasedOtherTokensExplanatory',
    code: 'E.27',
    parentCode: '',
    label: 'E.27 Transfer of purchased other tokens',
    title: 'Transfer of purchased other tokens',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Manner of transferring purchased crypto-assets to the holders.',
  },
  {
    qname: 'mica:TransferTimeSchedule',
    code: 'E.28',
    parentCode: '',
    label: 'E.28 Transfer time schedule',
    title: 'Transfer time schedule',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Time schedule of transferring purchased crypto-assets to the holders.',
  },
  {
    qname: 'mica:PurchasersTechnicalRequirementsExplanatory',
    code: 'E.29',
    parentCode: '',
    label: "E.29 Purchaser's technical requirements",
    title: "Purchaser's technical requirements",
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information about technical requirements that the purchaser is required to fulfil to hold the crypto-assets.',
  },
  {
    qname: 'mica:OtherTokenServiceProviderCharacteristicsAbstract',
    code: '',
    parentCode: '',
    label: 'Other token services provider characteristics',
    title: 'Other token services provider characteristics',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:NameOfOtherTokenServiceProvider',
    code: 'E.30',
    parentCode: '',
    label: 'E.30 Other token service provider (CASP) name',
    title: 'Other token service provider (CASP) name',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenServiceProviderCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Where applicable, the name of the crypto-asset service provider (CASP) in charge of the placing of crypto-assets.',
  },
  {
    qname: 'mica:OtherTokenServiceProviderIdentifier',
    code: 'E.31',
    parentCode: '',
    label: 'E.31 CASP identifier',
    title: 'CASP identifier',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenServiceProviderCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'lei',
    documentation:
      'Where available, the legal entity identifier of the crypto-asset service provider in charge of the placing of crypto-assets.',
  },
  {
    qname: 'mica:PlacementFormForOtherToken',
    code: 'E.32',
    parentCode: '',
    label: 'E.32 Placement form',
    title: 'Placement form',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenServiceProviderCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:ListOfPlacementFormsDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#WithAFirmCommitmentBasisPlacementForm',
        label: 'With a firm commitment basis',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#WithoutAFirmCommitmentBasisPlacementForm',
        label: 'Without a firm commitment basis',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NotApplicablePlacementForm',
        label: 'Not applicable',
      },
    ],
    documentation: 'Where applicable, the form of such placement.',
  },
  {
    qname: 'mica:TradingPlatformsCharacteristicsAbstract',
    code: '',
    parentCode: '',
    label: 'Trading platforms characteristics',
    title: 'Trading platforms characteristics',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:TradingPlatformsName',
    code: 'E.33',
    parentCode: '',
    label: 'E.33 Trading platforms name',
    title: 'Trading platforms name',
    abstract: false,
    depth: 3,
    parent: 'mica:TradingPlatformsCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Where applicable, the name of the trading platforms for crypto-assets where admission to trading is sought.',
  },
  {
    qname: 'mica:TradingPlatformsIdentifierCode',
    code: 'E.34',
    parentCode: '',
    label: 'E.34 Trading platforms market identifier code (MIC)',
    title: 'Trading platforms market identifier code (MIC)',
    abstract: false,
    depth: 3,
    parent: 'mica:TradingPlatformsCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Segment MIC for the trading platform where the admission to trading of the crypto-assets is sought.',
  },
  {
    qname: 'mica:TradingPlatformsAccessExplanatory',
    code: 'E.35',
    parentCode: '',
    label: 'E.35 Trading platforms access',
    title: 'Trading platforms access',
    abstract: false,
    depth: 3,
    parent: 'mica:TradingPlatformsCharacteristicsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, information about how investors can access such trading platforms and the costs involved.',
  },
  {
    qname: 'mica:DescriptionOfInvolvedCostsExplanatory',
    code: 'E.36',
    parentCode: '',
    label: 'E.36 Involved costs',
    title: 'Involved costs',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Where applicable, information about the costs involved.',
  },
  {
    qname: 'mica:DescriptionOfOfferExpensesExplanatory',
    code: 'E.37',
    parentCode: '',
    label: 'E.37 Offer expenses',
    title: 'Offer expenses',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Expenses related to the offer to the public of crypto-assets, in an official currency or any other crypto-assets.',
  },
  {
    qname:
      'mica:InformationAboutPotentialConflictsOfInterestForOtherTokenExplanatory',
    code: 'E.38',
    parentCode: '',
    label: 'E.38 Conflicts of interest',
    title: 'Conflicts of interest',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Potential conflicts of interest of the persons involved in the offer to the public or admission to trading, arising in relation to the offer or admission to trading.',
  },
  {
    qname: 'mica:ApplicableLawForOtherTokenOfferExplanatory',
    code: 'E.39',
    parentCode: '',
    label: 'E.39 Applicable law',
    title: 'Applicable law',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'The law applicable to the offer to the public of the crypto-asset.',
  },
  {
    qname: 'mica:CompetentCourtForOtherTokenOfferExplanatory',
    code: 'E.40',
    parentCode: '',
    label: 'E.40 Competent court',
    title: 'Competent court',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationAboutOfferToPublicOfOtherTokensOrTheirAdmissionToTradingAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:InformationAboutOtherTokensAbstract',
    code: '',
    parentCode: '',
    label: 'Part F - Information about other tokens',
    title: 'Part F - Information about other tokens',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OtherTokenType',
    code: 'F.1',
    parentCode: '',
    label: 'F.1 Other token type',
    title: 'Other token type',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'The type of crypto-asset that will be offered to the public or for which admission to trading is sought.',
  },
  {
    qname: 'mica:InformationAboutOtherTokenFunctionalityExplanatory',
    code: 'F.2',
    parentCode: '',
    label: 'F.2 Other token functionality',
    title: 'Other token functionality',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the functionality of the crypto-assets being offered or admitted to trading.',
  },
  {
    qname:
      'mica:InformationAboutPlannedApplicationOfFunctionalitiesExplanatory',
    code: 'F.3',
    parentCode: '',
    label: 'F.3 Planned application of functionalities',
    title: 'Planned application of functionalities',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information about when the functionalities of the crypto-assets being offered or admitted to trading are planned to apply.',
  },
  {
    qname:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    code: '',
    parentCode: '',
    label:
      'A description of the characteristics of the other token, including the data necessary for classification of the crypto-asset white paper in the register referred to in Article 109 of Regulation (EU) 2023/1114, as specified in accordance with paragraph 8 of that Article',
    title:
      'A description of the characteristics of the other token, including the data necessary for classification of the crypto-asset white paper in the register referred to in Article 109 of Regulation (EU) 2023/1114, as specified in accordance with paragraph 8 of that Article',
    abstract: true,
    depth: 2,
    parent: 'mica:InformationAboutOtherTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OtherTokenTypeOfWhitePaper',
    code: 'F.4',
    parentCode: '',
    label: 'F.4 Type of crypto-asset white paper',
    title: 'Type of crypto-asset white paper',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:OtherCryptoassetWhitePaper',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OtherCryptoassetWhitePaper',
        label: 'Other crypto-asset token white paper',
      },
    ],
  },
  {
    qname: 'mica:OtherTokenTypeOfSubmission',
    code: 'F.5',
    parentCode: '',
    label: 'F.5 Type of submission',
    title: 'Type of submission',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:ListOfSubmissionTypesDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NewTypeOfSubmission',
        label: 'New',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ModifyTypeOfSubmission',
        label: 'Modify',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ErrorTypeOfSubmission',
        label: 'Error',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CorrectionTypeOfSubmission',
        label: 'Correction',
      },
    ],
  },
  {
    qname: 'mica:DescriptionOfOtherTokenCharacteristicsExplanatory',
    code: 'F.6',
    parentCode: '',
    label: 'F.6 Other token characteristics',
    title: 'Other token characteristics',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'A description of the characteristics of the crypto-asset.',
  },
  {
    qname: 'mica:OtherTokenIssuersCommercialOrTradingName',
    code: 'F.7',
    parentCode: '',
    label: 'F.7 Commercial name or trading name',
    title: 'Commercial name or trading name',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation: 'Commercial name or trading name of the issuer.',
  },
  {
    qname: 'mica:OtherTokenIssuersWebsite',
    code: 'F.8',
    parentCode: '',
    label: 'F.8 Website of the issuer',
    title: 'Website of the issuer',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OtherTokenOfferStartingDate',
    code: 'F.9',
    parentCode: '',
    label: 'F.9 Starting date of offer to the public or admission to trading',
    title: 'Starting date of offer to the public or admission to trading',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'Starting date or, if not available at the time of the notification by the competent authority, the intended starting date of offer to the public or admission to trading.',
  },
  {
    qname: 'mica:OtherTokenWhitePaperPublicationDate',
    code: 'F.10',
    parentCode: '',
    label: 'F.10 Publication date',
    title: 'Publication date',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'Effective or intended publication date of the white paper or of the modified white paper.',
  },
  {
    qname:
      'mica:InformationAboutOtherServicesProvidedByOtherTokenIssuerExplanatory',
    code: 'F.11',
    parentCode: '',
    label: 'F.11 Any other services provided by the issuer',
    title: 'Any other services provided by the issuer',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Any other services provided by the issuer not covered by Regulation (EU) 2023/1114, with a reference to the applicable Union or national law.',
  },
  {
    qname: 'mica:InformationAboutLanguagesUsedInOtherTokenWhitePaper',
    code: 'F.12',
    parentCode: '',
    label: 'F.12 Language or languages of white paper',
    title: 'Language or languages of white paper',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Language or languages in which the crypto-asset white paper is drafted. When multiple languages have been used, this field shall be reported as many times as necessary.',
  },
  {
    qname: 'mica:OtherTokenDigitalTokenIdentifierCode',
    code: 'F.13',
    parentCode: '',
    label:
      'F.13 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available',
    title:
      'Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available.',
  },
  {
    qname: 'mica:OtherTokenFunctionallyFungibleGroupDigitalTokenIdentifier',
    code: 'F.14',
    parentCode: '',
    label:
      'F.14 Functionally fungible group digital token identifier, where available',
    title:
      'Functionally fungible group digital token identifier, where available',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'string',
  },
  {
    qname: 'mica:OtherTokenVoluntaryDataFlagIndicator',
    code: 'F.15',
    parentCode: '',
    label: 'F.15 Voluntary data flag',
    title: 'Voluntary data flag',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Flag indicating the mandatory or voluntary nature of the white paper submitted in accordance with Article 4(8).',
  },
  {
    qname: 'mica:OtherTokenPersonalDataFlagIndicator',
    code: 'F.16',
    parentCode: '',
    label: 'F.16 Personal data flag',
    title: 'Personal data flag',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Flag indicating if the submitted white paper contains personal data.',
  },
  {
    qname: 'mica:LEIEligibilityIndicatorForOtherToken',
    code: 'F.17',
    parentCode: '',
    label: 'F.17 LEI eligibility',
    title: 'LEI eligibility',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication that the issuer is eligible for a Legal Entity Identifier.',
  },
  {
    qname: 'mica:OtherTokenHomeMemberState',
    code: 'F.18',
    parentCode: '',
    label: 'F.18 Home member state',
    title: 'Home member state',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'enumeration',
    enumDomain: 'mica:ListOfHomeMemberStatesDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustriaMemberState',
        label: 'Austria',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BelgiumMemberState',
        label: 'Belgium',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BulgariaMemberState',
        label: 'Bulgaria',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatiaMemberState',
        label: 'Croatia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CyprusMemberState',
        label: 'Cyprus',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CzechiaMemberState',
        label: 'Czechia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DenmarkMemberState',
        label: 'Denmark',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EstoniaMemberState',
        label: 'Estonia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinlandMemberState',
        label: 'Finland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FranceMemberState',
        label: 'France',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GermanyMemberState',
        label: 'Germany',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GreeceMemberState',
        label: 'Greece',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#HungaryMemberState',
        label: 'Hungary',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IcelandMemberState',
        label: 'IcelandMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IrelandMemberState',
        label: 'Ireland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ItalyMemberState',
        label: 'Italy',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LatviaMemberState',
        label: 'Latvia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LiechtensteinMemberState',
        label: 'LiechtensteinMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LithuaniaMemberState',
        label: 'Lithuania',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LuxembourgMemberState',
        label: 'Luxembourg',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#MaltaMemberState',
        label: 'Malta',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NetherlandsMemberState',
        label: 'Netherlands',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NorwayMemberState',
        label: 'NorwayMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PolandMemberState',
        label: 'Poland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PortugalMemberState',
        label: 'Portugal',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RomaniaMemberState',
        label: 'Romania',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SlovakiaMemberState',
        label: 'Slovakia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SloveniaMemberState',
        label: 'Slovenia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SpainMemberState',
        label: 'Spain',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SwedenMemberState',
        label: 'Sweden',
      },
    ],
    documentation:
      'Home member state as defined in Article 3 paragraph 33 of Regulation (EU) 2023/1114.',
  },
  {
    qname: 'mica:OtherTokenHostMemberStates',
    code: 'F.19',
    parentCode: '',
    label: 'F.19 Host member states',
    title: 'Host member states',
    abstract: false,
    depth: 3,
    parent:
      'mica:DescriptionOfCharacteristicsOfOtherTokenIncludingDataNecessaryForClassificationOfOtherTokenWhitePaperInRegisterAbstract',
    periodType: 'duration',
    dataType: 'enumerationSet',
    enumDomain: 'mica:ListOfHostMemberStatesDomain',
    enumOptions: [
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustriaMemberState',
        label: 'Austria',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BelgiumMemberState',
        label: 'Belgium',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BulgariaMemberState',
        label: 'Bulgaria',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatiaMemberState',
        label: 'Croatia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CyprusMemberState',
        label: 'Cyprus',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CzechiaMemberState',
        label: 'Czechia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DenmarkMemberState',
        label: 'Denmark',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EstoniaMemberState',
        label: 'Estonia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinlandMemberState',
        label: 'Finland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FranceMemberState',
        label: 'France',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GermanyMemberState',
        label: 'Germany',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GreeceMemberState',
        label: 'Greece',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#HungaryMemberState',
        label: 'Hungary',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IcelandMemberState',
        label: 'IcelandMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IrelandMemberState',
        label: 'Ireland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ItalyMemberState',
        label: 'Italy',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LatviaMemberState',
        label: 'Latvia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LiechtensteinMemberState',
        label: 'LiechtensteinMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LithuaniaMemberState',
        label: 'Lithuania',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LuxembourgMemberState',
        label: 'Luxembourg',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#MaltaMemberState',
        label: 'Malta',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NetherlandsMemberState',
        label: 'Netherlands',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NorwayMemberState',
        label: 'NorwayMemberState',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PolandMemberState',
        label: 'Poland',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PortugalMemberState',
        label: 'Portugal',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RomaniaMemberState',
        label: 'Romania',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SlovakiaMemberState',
        label: 'Slovakia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SloveniaMemberState',
        label: 'Slovenia',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SpainMemberState',
        label: 'Spain',
      },
      {
        uri: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SwedenMemberState',
        label: 'Sweden',
      },
    ],
    documentation:
      'Host member state as defined in Article 3 paragraph 34 of Regulation (EU) 2023/1114.',
  },
  {
    qname:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    code: '',
    parentCode: '',
    label:
      'Part G - Information on rights and obligations attached to other tokens',
    title:
      'Part G - Information on rights and obligations attached to other tokens',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:InformationAboutPurchaserRightsAndObligationsExplanatory',
    code: 'G.1',
    parentCode: '',
    label: 'G.1 Purchaser rights and obligations',
    title: 'Purchaser rights and obligations',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the rights and obligations, if any, of the purchaser.',
  },
  {
    qname: 'mica:ExerciseOfRightsAndObligationExplanatory',
    code: 'G.2',
    parentCode: '',
    label: 'G.2 Exercise of rights and obligations',
    title: 'Exercise of rights and obligations',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Procedure and conditions for the exercise of rights.',
  },
  {
    qname:
      'mica:InformationAboutConditionsForModificationsOfRightsAndObligationsExplanatory',
    code: 'G.3',
    parentCode: '',
    label: 'G.3 Conditions for modifications of rights and obligations',
    title: 'Conditions for modifications of rights and obligations',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Description of the conditions under which the rights and obligations may be modified.',
  },
  {
    qname: 'mica:InformationAboutFuturePublicOffersExplanatory',
    code: 'G.4',
    parentCode: '',
    label: 'G.4 Future public offers',
    title: 'Future public offers',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where applicable, information on the future offers to the public of crypto-assets by the issuer.',
  },
  {
    qname: 'mica:NumberOfIssuersRetainedOtherTokens',
    code: 'G.5',
    parentCode: '',
    label: 'G.5 Issuer retained other token',
    title: 'Issuer retained other token',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'instant',
    dataType: 'integer',
    documentation:
      'Where applicable, information on the number of crypto-assets retained by the issuer itself.',
  },
  {
    qname: 'mica:UtilityTokenClassificationForOtherTokenIndicator',
    code: 'G.6',
    parentCode: '',
    label: 'G.6 Utility token classification',
    title: 'Utility token classification',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the offer to the public of crypto-assets or their admission to trading concerns utility tokens.',
  },
  {
    qname: 'mica:KeyFeaturesOfGoodsAndServicesOfUtilityTokensExplanatory',
    code: 'G.7',
    parentCode: '',
    label: 'G.7 Key features of goods or services utility tokens',
    title: 'Key features of goods or services utility tokens',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information about the quality and quantity of goods or services to which the utility tokens give access.',
  },
  {
    qname: 'mica:UtilityTokensRedemptionExplanatory',
    code: 'G.8',
    parentCode: '',
    label: 'G.8 Utility tokens redemption',
    title: 'Utility tokens redemption',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information on how utility tokens can be redeemed for goods or services to which they relate.',
  },
  {
    qname: 'mica:NontradingRequestIndicatorRelatedToOtherTokens',
    code: 'G.9',
    parentCode: '',
    label: 'G.9 Non-trading request',
    title: 'Non-trading request',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation: 'Indication as whether an admission to trading is sought.',
  },
  {
    qname: 'mica:OtherTokensPurchaseOrSaleModalitiesExplanatory',
    code: 'G.10',
    parentCode: '',
    label: 'G.10 Other tokens purchase or sale modalities',
    title: 'Other tokens purchase or sale modalities',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where an admission to trading is not sought, information on how and where the crypto-assets can be purchased or sold after the offer to the public.',
  },
  {
    qname: 'mica:OtherTokensTransferRestrictionsExplanatory',
    code: 'G.11',
    parentCode: '',
    label: 'G.11 Other tokens transfer restrictions',
    title: 'Other tokens transfer restrictions',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Restrictions on the transferability of the crypto-assets that are being offered or admitted to trading.',
  },
  {
    qname: 'mica:SupplyAdjustmentProtocolsIndicator',
    code: 'G.12',
    parentCode: '',
    label: 'G.12 Supply adjustment protocols',
    title: 'Supply adjustment protocols',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the asset-referenced token has protocols for the increase or decrease of their supply in response to changes in demand.',
  },
  {
    qname: 'mica:SupplyAdjustmentMechanismsExplanatory',
    code: 'G.13',
    parentCode: '',
    label: 'G.13 Supply adjustment mechanisms',
    title: 'Supply adjustment mechanisms',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where the crypto-assets has protocols for the increase or decrease of their supply in response to changes in demand, a description of the functioning of such protocols.',
  },
  {
    qname: 'mica:OtherTokenSchemesDetailsAbstract',
    code: '',
    parentCode: '',
    label: 'Other token schemes details',
    title: 'Other token schemes details',
    abstract: true,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OtherTokenValueProtectionSchemesIndicator',
    code: 'G.14',
    parentCode: '',
    label: 'G.14 Token value protection schemes',
    title: 'Token value protection schemes',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenSchemesDetailsAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the crypto-asset has a protection scheme protecting the value of the crypto-asset.',
  },
  {
    qname: 'mica:DescriptionOfOtherTokenValueProtectionSchemesExplanatory',
    code: 'G.15',
    parentCode: '',
    label: 'G.15 Token value protection schemes description',
    title: 'Token value protection schemes description',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenSchemesDetailsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where the field above is true, a description of the protection schemes protecting the value of the crypto-assets.',
  },
  {
    qname: 'mica:OtherTokenCompensationSchemesIndicator',
    code: 'G.16',
    parentCode: '',
    label: 'G.16 Compensation schemes',
    title: 'Compensation schemes',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenSchemesDetailsAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the crypto-asset has a compensation schemes.',
  },
  {
    qname: 'mica:DescriptionOfOtherTokenCompensationSchemesExplanatory',
    code: 'G.17',
    parentCode: '',
    label: 'G.17 Compensation schemes description',
    title: 'Compensation schemes description',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenSchemesDetailsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Where the field above is true, a description of the compensation schemes.',
  },
  {
    qname: 'mica:ApplicableLawForOtherTokenExplanatory',
    code: 'G.18',
    parentCode: '',
    label: 'G.18 Applicable law',
    title: 'Applicable law',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'The law applicable to the crypto-assets.',
  },
  {
    qname: 'mica:CompetentCourtForOtherTokenExplanatory',
    code: 'G.19',
    parentCode: '',
    label: 'G.19 Competent court',
    title: 'Competent court',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnRightsAndObligationsAttachedToOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    code: '',
    parentCode: '',
    label: 'Part H – Information on underlying technology',
    title: 'Part H – Information on underlying technology',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:DistributedLedgerTechnologyForOtherTokenExplanatory',
    code: 'H.1',
    parentCode: '',
    label: 'H.1 Distributed ledger technology (DTL)',
    title: 'Distributed ledger technology (DTL)',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information on the technology used, including distributed ledger technology.',
  },
  {
    qname: 'mica:ProtocolsAndTechnicalStandardsForOtherTokenExplanatory',
    code: 'H.2',
    parentCode: '',
    label: 'H.2 Protocols and technical standards',
    title: 'Protocols and technical standards',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Information about protocols and technical standards used',
  },
  {
    qname: 'mica:InformationAboutTechnologyUsedForOtherTokenExplanatory',
    code: 'H.3',
    parentCode: '',
    label: 'H.3 Technology used',
    title: 'Technology used',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Other information on the technology used allowing for the holding, storing and transfer of crypto-assets, if relevant.',
  },
  {
    qname: 'mica:ConsensusMechanismForOtherTokenExplanatory',
    code: 'H.4',
    parentCode: '',
    label: 'H.4 Consensus mechanism',
    title: 'Consensus mechanism',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Information on the consensus mechanism, where applicable.',
  },
  {
    qname: 'mica:IncentiveMechanismsAndApplicableFeesForOtherTokenExplanatory',
    code: 'H.5',
    parentCode: '',
    label: 'H.5 Incentive mechanisms and applicable fees',
    title: 'Incentive mechanisms and applicable fees',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information on incentive mechanisms to secure transactions and any fees applicable.',
  },
  {
    qname: 'mica:UseOfDistributedLedgerTechnologyIndicatorForOtherToken',
    code: 'H.6',
    parentCode: '',
    label: 'H.6 Use of distributed ledger technology',
    title: 'Use of distributed ledger technology',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether the crypto-assets are issued, transferred and stored using distributed ledger technology that is operated by the issuer, the offeror or a third-party acting on their behalf.',
  },
  {
    qname: 'mica:DescriptionOfDLTFunctionalityForOtherTokenExplanatory',
    code: 'H.7',
    parentCode: '',
    label: 'H.7 DLT functionality description',
    title: 'DLT functionality description',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'If the DLT is operated by the issuer or a third party acting on the issuer’s behalf, a detailed description of the functioning of such distributed ledger technology.',
  },
  {
    qname: 'mica:OtherTokenAuditDetailsAbstract',
    code: '',
    parentCode: '',
    label: 'Other token audit details',
    title: 'Other token audit details',
    abstract: true,
    depth: 2,
    parent: 'mica:InformationOnUnderlyingTechnologyForOtherTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:AuditIndicatorForOtherToken',
    code: 'H.8',
    parentCode: '',
    label: 'H.8 Audit',
    title: 'Audit',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenAuditDetailsAbstract',
    periodType: 'duration',
    dataType: 'boolean',
    documentation:
      'Indication as to whether an audit of the technology used was conducted.',
  },
  {
    qname: 'mica:AuditOutcomeForOtherTokenExplanatory',
    code: 'H.9',
    parentCode: '',
    label: 'H.9 Audit outcome',
    title: 'Audit outcome',
    abstract: false,
    depth: 3,
    parent: 'mica:OtherTokenAuditDetailsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation: 'Information on the audit outcome of the technology used.',
  },
  {
    qname: 'mica:InformationOnRisksForOtherTokenAbstract',
    code: '',
    parentCode: '',
    label: 'Part I - Information on risks',
    title: 'Part I - Information on risks',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:DescriptionOfOfferrelatedRisksForOtherTokenExplanatory',
    code: 'I.1',
    parentCode: '',
    label: 'I.1 Offer-related risks',
    title: 'Offer-related risks',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the risks associated with the offer to the public of crypto-assets or their admission to trading.',
  },
  {
    qname: 'mica:DescriptionOfIssuerrelatedRisksForOtherTokenExplanatory',
    code: 'I.2',
    parentCode: '',
    label: 'I.2 Issuer-related risks',
    title: 'Issuer-related risks',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      "A description of the risks associated with the issuer, if different from the offeror or person seeking admission to trading, including risks related to the issuer's financial situation, business activities and related sector, legal and regulatory risk, internal control risk, governance risks.",
  },
  {
    qname: 'mica:OtherTokensrelatedRisksExplanatory',
    code: 'I.3',
    parentCode: '',
    label: 'I.3 Other tokens-related risks',
    title: 'Other tokens-related risks',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the risks associated with the crypto-assets.',
  },
  {
    qname: 'mica:ProjectImplementationrelatedRisksExplanatory',
    code: 'I.4',
    parentCode: '',
    label: 'I.4 Project implementation-related risks',
    title: 'Project implementation-related risks',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the risks associated with project implementation.',
  },
  {
    qname: 'mica:DescriptionOfTechnologyrelatedRisksForOtherTokenExplanatory',
    code: 'I.5',
    parentCode: '',
    label: 'I.5 Technology-related risks',
    title: 'Technology-related risks',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'A description of the risks associated with the technology used.',
  },
  {
    qname: 'mica:MitigationMeasuresForTechnologyRiskForOtherTokenExplanatory',
    code: 'I.6',
    parentCode: '',
    label: 'I.6 Mitigation measures',
    title: 'Mitigation measures',
    abstract: false,
    depth: 2,
    parent: 'mica:InformationOnRisksForOtherTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Mitigation measures of the risks associated with the technology, if any.',
  },
  {
    qname:
      'mica:InformationOnSustainabilityIndicatorsInRelationToAdverseImpactOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenAbstract',
    code: '',
    parentCode: '',
    label:
      'Part J - Information on the sustainability indicators in relation to adverse impact on the climate and other environment-related adverse impacts',
    title:
      'Part J - Information on the sustainability indicators in relation to adverse impact on the climate and other environment-related adverse impacts',
    abstract: true,
    depth: 1,
    parent:
      'mica:TemplateForWhitePapersForCryptoassetsOtherThanAssetreferencedTokensOrEmoneyTokensAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenExplanatory',
    code: 'J.1',
    parentCode: '',
    label:
      'J.1 Adverse impacts on climate and other environment-related adverse impacts',
    title:
      'Adverse impacts on climate and other environment-related adverse impacts',
    abstract: false,
    depth: 2,
    parent:
      'mica:InformationOnSustainabilityIndicatorsInRelationToAdverseImpactOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Information referred to in the Annex to Commission Delegated Regulation (XX) [Delegated Regulation (EU) 2024/XXX specifying the content, methodologies and presentation of information in respect of sustainability indicators in relation to adverse impacts on the climate and other environment‐related adverse impacts]',
  },
  {
    qname:
      'mica:MandatoryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    code: '',
    parentCode: 'J.1',
    label:
      'Mandatory information on principal adverse impacts on the climate and other environment-related adverse impacts of the consensus mechanism',
    title:
      'Mandatory information on principal adverse impacts on the climate and other environment-related adverse impacts of the consensus mechanism',
    abstract: true,
    depth: 3,
    parent:
      'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenExplanatory',
    periodType: 'duration',
  },
  {
    qname: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'General information about adverse impacts',
    title: 'General information about adverse impacts',
    abstract: true,
    depth: 4,
    parent:
      'mica:MandatoryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:Name',
    code: 'S.1',
    parentCode: '',
    label: 'S.1 Name',
    title: 'Name',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Name reported in Annex II to Commission Implementing Regulation (EU) 2024/2984, Table 2, fields A.1, B.2 or C.1, Table 3, field A.1, or Table 4, or name of the crypto-asset service provider.',
  },
  {
    qname: 'mica:RelevantLegalEntityIdentifier',
    code: 'S.2',
    parentCode: '',
    label: 'S.2 Relevant legal entity identifier',
    title: 'Relevant legal entity identifier',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Identifier referred to in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, fields A.6 or A.7, B.7 or B.8 or C.6 or C.7, Table 3, fields A.7 and A.8 or Table 4, fields A.7 and A.8 or identifier of the crypto-asset service provider referred to in Article 1 of Commission Delegated Regulation (EU) 2025/305.',
  },
  {
    qname: 'mica:NameOfCryptoAssetSustainability',
    code: 'S.3',
    parentCode: '',
    label: 'S.3 Name of the crypto-asset',
    title: 'Name of the crypto-asset',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'duration',
    dataType: 'string',
    documentation:
      'Name of the crypto-asset, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field D.2, Table 3, field B.1, or Table 4, field B.1 where relevant.',
  },
  {
    qname: 'mica:ConsensusMechanismSustainabilityExplanatory',
    code: 'S.4',
    parentCode: '',
    label: 'S.4 Consensus mechanism',
    title: 'Consensus mechanism',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
  },
  {
    qname: 'mica:IncentiveMechanismsAndApplicableFeesSustainabilityExplanatory',
    code: 'S.5',
    parentCode: '',
    label: 'S.5 Incentive mechanisms and applicable fees',
    title: 'Incentive mechanisms and applicable fees',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Incentive mechanisms to secure transactions and any fees applicable, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field H.5, Table 3, field E.5 or Table 4, field E.6, where relevant.. For persons drawing up a crypto-asset white paper pursuant to Articles 6, 19 or 51 of Regulation (EU) 2023/1114, the information may be provided by including a cross-reference to the aforementioned fields.',
  },
  {
    qname: 'mica:BeginningOfPeriodToWhichDisclosedInformationRelates',
    code: 'S.6',
    parentCode: '',
    label: 'S.6 Beginning of period to which disclosed information relates',
    title: 'Beginning of period to which disclosed information relates',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'Beginning of the period to which the disclosed information relates.',
  },
  {
    qname: 'mica:EndOfPeriodToWhichDisclosedInformationRelates',
    code: 'S.7',
    parentCode: '',
    label: 'S.7 End of period to which disclosed information relates',
    title: 'End of period to which disclosed information relates',
    abstract: false,
    depth: 5,
    parent: 'mica:GeneralInformationAboutAdverseImpactsAbstract',
    periodType: 'instant',
    dataType: 'date',
    documentation:
      'End of the period to which the disclosed information relates.',
  },
  {
    qname: 'mica:MandatoryKeyIndicatorOnEnergyConsumptionAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Mandatory key indicator',
    title: 'Mandatory key indicator',
    abstract: true,
    depth: 4,
    parent:
      'mica:MandatoryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:EnergyConsumption',
    code: 'S.8',
    parentCode: '',
    label: 'S.8 Energy consumption',
    title: 'Energy consumption',
    abstract: false,
    depth: 5,
    parent: 'mica:MandatoryKeyIndicatorOnEnergyConsumptionAbstract',
    periodType: 'duration',
    dataType: 'energy',
    documentation:
      'Total amount of energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in kilowatt-hours per calendar year.',
  },
  {
    qname: 'mica:SourcesAndMethodologiesOnEnergyConsumptionsAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Sources and methodologies',
    title: 'Sources and methodologies',
    abstract: true,
    depth: 4,
    parent:
      'mica:MandatoryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname:
      'mica:DescriptionOfEnergyConsumptionSourcesAndMethodologiesExplanatory',
    code: 'S.9',
    parentCode: '',
    label: 'S.9 Energy consumption sources and methodologies',
    title: 'Energy consumption sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:SourcesAndMethodologiesOnEnergyConsumptionsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in field S.8.',
  },
  {
    qname:
      'mica:SupplementaryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    code: '',
    parentCode: 'J.1',
    label:
      'Supplementary information on principal adverse impacts on climate and other environment-related adverse impacts of the consensus mechanism',
    title:
      'Supplementary information on principal adverse impacts on climate and other environment-related adverse impacts of the consensus mechanism',
    abstract: true,
    depth: 3,
    parent:
      'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenExplanatory',
    periodType: 'duration',
  },
  {
    qname: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Supplementary key indicators',
    title: 'Supplementary key indicators',
    abstract: true,
    depth: 4,
    parent:
      'mica:SupplementaryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:RenewableEnergyConsumptionPercentage',
    code: 'S.10',
    parentCode: '',
    label: 'S.10 Renewable energy consumption',
    title: 'Renewable energy consumption',
    abstract: false,
    depth: 5,
    parent: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    periodType: 'duration',
    dataType: 'percent',
    documentation:
      'Share of energy from renewable sources, used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed as a percentage of the total amount of energy used per calendar year.',
  },
  {
    qname: 'mica:EnergyIntensity',
    code: 'S.11',
    parentCode: '',
    label: 'S.11 Energy intensity',
    title: 'Energy intensity',
    abstract: false,
    depth: 5,
    parent: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    periodType: 'duration',
    dataType: 'energy',
    documentation: 'Average amount of energy used per validated transaction.',
  },
  {
    qname: 'mica:Scope1DLTGHGEmissionsControlled',
    code: 'S.12',
    parentCode: '',
    label: 'S.12 Scope 1 DLT GHG emissions - controlled',
    title: 'Scope 1 DLT GHG emissions - controlled',
    abstract: false,
    depth: 5,
    parent: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    periodType: 'duration',
    dataType: 'ghgEmissions',
    documentation:
      'Scope 1 GHG emissions per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger.',
  },
  {
    qname: 'mica:Scope2DLTGHGEmissionsPurchased',
    code: 'S.13',
    parentCode: '',
    label: 'S.13 Scope 2 DLT GHG emissions - purchased',
    title: 'Scope 2 DLT GHG emissions - purchased',
    abstract: false,
    depth: 5,
    parent: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    periodType: 'duration',
    dataType: 'ghgEmissions',
    documentation:
      'Scope 2 GHG emissions, expressed in tCO2e per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger.',
  },
  {
    qname: 'mica:GHGIntensity',
    code: 'S.14',
    parentCode: '',
    label: 'S.14 GHG intensity',
    title: 'GHG intensity',
    abstract: false,
    depth: 5,
    parent: 'mica:SupplementaryKeyIndicatorsOnEnergyAndGHGEmissionsAbstract',
    periodType: 'duration',
    dataType: 'ghgEmissions',
    documentation:
      'Average GHG emissions (scope 1 and scope 2) per validated transaction.',
  },
  {
    qname: 'mica:KeySourcesAndMethodologiesAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Sources and methodologies',
    title: 'Sources and methodologies',
    abstract: true,
    depth: 4,
    parent:
      'mica:SupplementaryInformationOnPrincipalAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:DescriptionOfKeyEnergySourcesAndMethodologiesExplanatory',
    code: 'S.15',
    parentCode: '',
    label: 'S.15 Key energy sources and methodologies',
    title: 'Key energy sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:KeySourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.10 and S.11.',
  },
  {
    qname: 'mica:DescriptionOfKeyGHGSourcesAndMethodologiesExplanatory',
    code: 'S.16',
    parentCode: '',
    label: 'S.16 Key GHG sources and methodologies',
    title: 'Key GHG sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:KeySourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.12, S.13 and S.14.',
  },
  {
    qname:
      'mica:OptionalInformationOnPrincipalAdverseImpactsOnClimateAndOnOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    code: '',
    parentCode: 'J.1',
    label:
      'Optional information on principal adverse impacts on the climate and on other environment-related adverse impacts of the consensus mechanism',
    title:
      'Optional information on principal adverse impacts on the climate and on other environment-related adverse impacts of the consensus mechanism',
    abstract: true,
    depth: 3,
    parent:
      'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForOtherTokenTokenExplanatory',
    periodType: 'duration',
  },
  {
    qname: 'mica:OptionalIndicatorsAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Optional indicators',
    title: 'Optional indicators',
    abstract: true,
    depth: 4,
    parent:
      'mica:OptionalInformationOnPrincipalAdverseImpactsOnClimateAndOnOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:EnergyMixPercentage',
    code: 'S.17',
    parentCode: '',
    label: 'S.17 Energy mix',
    title: 'Energy mix',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'percent',
    documentation:
      'Description of the relative contributions of each different primary energy source used for the validation of transactions and the maintenance of the integrity of the distributed ledger of transactions, expressed as percentages.',
  },
  {
    qname: 'mica:EnergyUseReductionDetailsAbstract',
    code: 'S.18',
    parentCode: '',
    label: 'S.18 Energy use reduction',
    title: 'Energy use reduction',
    abstract: true,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:EnergyUseReductionTargetAbsoluteValue',
    code: '',
    parentCode: 'S.18',
    label: 'Energy use reduction target (absolute value)',
    title: 'Energy use reduction target (absolute value)',
    abstract: false,
    depth: 6,
    parent: 'mica:EnergyUseReductionDetailsAbstract',
    periodType: 'duration',
    dataType: 'energy',
  },
  {
    qname: 'mica:EnergyUseReductionTargetPercentage',
    code: '',
    parentCode: 'S.18',
    label: 'Energy use reduction target (percentage)',
    title: 'Energy use reduction target (percentage)',
    abstract: false,
    depth: 6,
    parent: 'mica:EnergyUseReductionDetailsAbstract',
    periodType: 'duration',
    dataType: 'percent',
  },
  {
    qname: 'mica:CarbonIntensity',
    code: 'S.19',
    parentCode: '',
    label: 'S.19 Carbon intensity',
    title: 'Carbon intensity',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'decimal',
    documentation:
      'Carbon intensity of the energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger.',
  },
  {
    qname: 'mica:Scope3DLTGHGEmissionsValueChain',
    code: 'S.20',
    parentCode: '',
    label: 'S.20 Scope 3 DLT GHG emissions - value chain',
    title: 'Scope 3 DLT GHG emissions - value chain',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'ghgEmissions',
    documentation:
      'Scope 3 GHG emissions for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year.',
  },
  {
    qname: 'mica:GHGEmissionsReductionTargetsOrCommitmentsExplanatory',
    code: 'S.21',
    parentCode: '',
    label: 'S.21 GHG emissions reduction targets or commitments',
    title: 'GHG emissions reduction targets or commitments',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'GHG emissions reduction targets or commitments, expressed in terms of absolute or relative reduction in GHG emissions over one calendar year.',
  },
  {
    qname: 'mica:GenerationOfWasteElectricalAndElectronicEquipmentWEEE',
    code: 'S.22',
    parentCode: '',
    label:
      'S.22 Generation of waste electrical and electronic equipment (WEEE)',
    title: 'Generation of waste electrical and electronic equipment (WEEE)',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'mass',
    documentation:
      'Total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year.',
  },
  {
    qname: 'mica:NonrecycledWEEEratio',
    code: 'S.23',
    parentCode: '',
    label: 'S.23 Non-recycled WEEE ratio',
    title: 'Non-recycled WEEE ratio',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'percent',
    documentation:
      'Share of the total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger, not recycled per calendar year.',
  },
  {
    qname: 'mica:GenerationOfHazardousWaste',
    code: 'S.24',
    parentCode: '',
    label: 'S.24 Generation of hazardous waste',
    title: 'Generation of hazardous waste',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'mass',
    documentation:
      'Total amount of hazardous waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year.',
  },
  {
    qname: 'mica:GenerationOfWasteAllTypes',
    code: 'S.25',
    parentCode: '',
    label: 'S.25 Generation of waste (all types)',
    title: 'Generation of waste (all types)',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'mass',
    documentation:
      'Total amount of waste generated by the validation of transactions and the maintenance of the integrity of the distributed ledger.',
  },
  {
    qname: 'mica:NonrecycledWasteRatioAllTypes',
    code: 'S.26',
    parentCode: '',
    label: 'S.26 Non-recycled waste ratio (all types)',
    title: 'Non-recycled waste ratio (all types)',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'percent',
    documentation:
      'Share of the total amount of waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger not recycled per calendar year.',
  },
  {
    qname: 'mica:WasteIntensityAllTypes',
    code: 'S.27',
    parentCode: '',
    label: 'S.27 Waste intensity (all types)',
    title: 'Waste intensity (all types)',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'mass',
    documentation: 'Total amount of waste generated per transaction validated.',
  },
  {
    qname: 'mica:WasteReductionTargetsOrCommitmentsAllTypesExplanatory',
    code: 'S.28',
    parentCode: '',
    label: 'S.28 Waste reduction targets or commitments (all types)',
    title: 'Waste reduction targets or commitments (all types)',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Waste reduction targets or commitments, expressed in absolute or relative reduction in waste generation over one calendar year',
  },
  {
    qname: 'mica:ImpactOfUseOfEquipmentOnNaturalResourcesExplanatory',
    code: 'S.29',
    parentCode: '',
    label: 'S.29 Impact of the use of equipment on natural resources',
    title: 'Impact of the use of equipment on natural resources',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Description of the impact on natural resources of the production, the use and the disposal of the devices of the DLT network nodes.',
  },
  {
    qname: 'mica:NaturalResourcesUseReductionTargetsOrCommitmentsExplanatory',
    code: 'S.30',
    parentCode: '',
    label: 'S.30 Natural resources use reduction targets or commitments',
    title: 'Natural resources use reduction targets or commitments',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Natural resources use reduction targets or commitments, expressed in absolute or relative reduction in use of natural resources over one calendar year.',
  },
  {
    qname: 'mica:WaterUse',
    code: 'S.31',
    parentCode: '',
    label: 'S.31 Water use',
    title: 'Water use',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'volume',
    documentation:
      'Total water consumption linked to the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in cubic meters.',
  },
  {
    qname: 'mica:NonRecycledWaterRatio',
    code: 'S.32',
    parentCode: '',
    label: 'S.32 Non recycled water ratio',
    title: 'Non recycled water ratio',
    abstract: false,
    depth: 5,
    parent: 'mica:OptionalIndicatorsAbstract',
    periodType: 'duration',
    dataType: 'percent',
    documentation:
      'Share of the total water consumed not recycled and not reused linked to the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year, expressed as a percentage.',
  },
  {
    qname: 'mica:OtherSourcesAndMethodologiesAbstract',
    code: '',
    parentCode: 'J.1',
    label: 'Sources and and methodologies',
    title: 'Sources and and methodologies',
    abstract: true,
    depth: 4,
    parent:
      'mica:OptionalInformationOnPrincipalAdverseImpactsOnClimateAndOnOtherEnvironmentrelatedAdverseImpactsOfConsensusMechanismAbstract',
    periodType: 'duration',
  },
  {
    qname: 'mica:OtherEnergySourcesAndMethodologiesExplanatory',
    code: 'S.33',
    parentCode: '',
    label: 'S.33 Other energy sources and methodologies',
    title: 'Other energy sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:OtherSourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.17 and S.18.',
  },
  {
    qname: 'mica:OtherGHGSourcesAndMethodologiesExplanatory',
    code: 'S.34',
    parentCode: '',
    label: 'S.34 Other GHG sources and methodologies',
    title: 'Other GHG sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:OtherSourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.19, S.20 and S.21.',
  },
  {
    qname: 'mica:WasteSourcesAndMethodologiesExplanatory',
    code: 'S.35',
    parentCode: '',
    label: 'S.35 Waste sources and methodologies',
    title: 'Waste sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:OtherSourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.22, S.23, S.24, S.25, S.26, S.27 and S.28.',
  },
  {
    qname: 'mica:NaturalResourcesSourcesAndMethodologiesExplanatory',
    code: 'S.36',
    parentCode: '',
    label: 'S.36 Natural resources sources and methodologies',
    title: 'Natural resources sources and methodologies',
    abstract: false,
    depth: 5,
    parent: 'mica:OtherSourcesAndMethodologiesAbstract',
    periodType: 'duration',
    dataType: 'textBlock',
    documentation:
      'Sources and methodologies used in relation to the information reported in fields S.29, S.30, S.31 and S.32.',
  },
]

export const TABLE2_ASSERTIONS: readonly Table2Assertion[] = [
  {
    id: 'A10PresenceRule',
    severity: 'error',
    message: 'The value of "A.10 Response time (days)" must be provided.',
  },
  {
    id: 'A10ValueRangeRule',
    severity: 'error',
    message:
      'The fact value of "A.10 Response time (days)" must be an integer number bewteen 0 and 999.',
  },
  {
    id: 'A11ConditionalRuleA14',
    severity: 'warning',
    message:
      'If "A.11 Parent company" is provided with a fact value, then "A.14 Parent company business activity" should be reported.',
  },
  {
    id: 'A12BusinessAddressPresenceRule',
    severity: 'error',
    message:
      'The value of "A.12 Members of management body / Business address"" must be provided.',
  },
  {
    id: 'A12FunctionPresenceRule',
    severity: 'error',
    message:
      'The value of "A.12 Members of management body / Function" must be provided.',
  },
  {
    id: 'A12IdentityPresenceRule',
    severity: 'error',
    message:
      'The value of "A.12 Members of management body / Identity" must be provided.',
  },
  {
    id: 'A13PresenceRule',
    severity: 'error',
    message: 'The value of "A.13 Business activity" must be provided.',
  },
  {
    id: 'A15ConditionalRuleA16',
    severity: 'error',
    message:
      'If "A.15 Newly established" is set to true, then "A.16 Information about offeror\'s financial condition for past three years" must be provided with a fact value.',
  },
  {
    id: 'A15ConditionalRuleA17',
    severity: 'error',
    message:
      'If "A.15 Newly established" is set to false, then "A.17 Financial condition since registration" must be provided with a fact value.',
  },
  {
    id: 'A15PresenceRule',
    severity: 'error',
    message: 'The value of "A.15 Newly established" must be provided.',
  },
  {
    id: 'A1C1PresenceRule',
    severity: 'error',
    message:
      'It\'s mandatory to report either "A.1 Name" or "C.1 Name", but not both.',
  },
  {
    id: 'A1PresenceRule',
    severity: 'error',
    message: 'The value of "A.1 Name" must be provided.',
  },
  {
    id: 'A5PresenceRule',
    severity: 'error',
    message: 'The value of "A.5 Registration date" must be provided.',
  },
  {
    id: 'A6A7ConditionalRuleC6',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is provided with a fact value or "A.7 Other identifier required pursuant to applicable national law" is provided with a fact value, then "C.6 Legal entity identifier" must not be reported.',
  },
  {
    id: 'A6A7ConditionalRuleC7',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is provided with a fact value or "A.7 Other identifier required pursuant to applicable national law" is provided with a fact value, then "C.7 Other identifier required pursuant to applicable national law" must not be reported.',
  },
  {
    id: 'A6ConditionalRuleA11',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.11 Parent company" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA2',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.2 Legal form" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA3',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.3 Registered address" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA3Country',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.3 Registered address country" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA3Subdivision',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.3 Registered address sub-division" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA4',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.4 Head office" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA4Country',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.4 Head office country" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA4Subdivision',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.4 Head office sub-division" must be reported.',
  },
  {
    id: 'A6ConditionalRuleA7',
    severity: 'error',
    message:
      'If "A.6 Legal entity identifier" is not provided with a fact value, then "A.7 Other identifier required pursuant to applicable national law" must be reported.',
  },
  {
    id: 'A7ConditionalRuleA6',
    severity: 'error',
    message:
      'If "A.7 Other identifier required pursuant to applicable national law" is not provided with a fact value, then "A.6 Legal entity identifier" must be reported.',
  },
  {
    id: 'A8PresenceRule',
    severity: 'warning',
    message: 'The value of "A.8 Contact telephone number" should be provided.',
  },
  {
    id: 'A9PresenceRule',
    severity: 'warning',
    message: 'The value of "A.9 E-mail address" should be provided.',
  },
  {
    id: 'B1B7ConditionalRuleB11',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.11 Business activity" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB4',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.4 Registered address" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB4Country',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.4 Registered address country" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB4Subdivision',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.4 Registered address sub-division" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB5',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.5 Head office" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB5Country',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.5 Head office country" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB5Subdivision',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.5 Head office sub-division" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB8',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.8 Other identifier required pursuant to applicable national law" must be reported.',
  },
  {
    id: 'B1B7ConditionalRuleB9',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.7 Legal entity identifier" is not provided with a fact value, then "B.9 Parent company" should be reported.',
  },
  {
    id: 'B1B8ConditionalRuleB7',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.8 Other identifier required pursuant to applicable national law" is not provided with a fact value, then "B.7 Legal entity identifier" must be reported.',
  },
  {
    id: 'B1B9ConditionalRuleB12',
    severity: 'warning',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true and "B.9 Parent company" is provided with a fact value, then "B.12 Parent company business activity" should be reported.',
  },
  {
    id: 'B1ConditionalRuleB11',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.11 Business activity" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB12',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.12 Parent company business activity" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB3',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.3 Legal form" must not be provided with a fact value.',
  },
  {
    id: 'B1ConditionalRuleB4',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.4 Registered address" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB4Country',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.4 Registered address country" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB4Subdivision',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.4 Registered address sub-division" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB5',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.5 Head office" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB5Country',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.5 Head office country" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB5Subdivision',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.5 Head office sub-division" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB7',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.7 Legal entity identifier" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB8',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.8 Other identifier required pursuant to applicable national law" must not be reported.',
  },
  {
    id: 'B1ConditionalRuleB9',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.9 Parent company" must not be reported.',
  },
  {
    id: 'B1PresenceRule',
    severity: 'error',
    message:
      'The value of "B.1 Issuer different from offeror or person seeking admission to trading" must be provided.',
  },
  {
    id: 'B1falseConditionalRuleB10Address',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.10 Members of management body / Business address" must not be provided.',
  },
  {
    id: 'B1falseConditionalRuleB10Function',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.10 Members of management body / Function" must not be provided.',
  },
  {
    id: 'B1falseConditionalRuleB10Identity',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.10 Members of management body / Identity" must not be provided.',
  },
  {
    id: 'B1falseConditionalRuleB2',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.2 Name" must not be provided with a fact value.',
  },
  {
    id: 'B1falseConditionalRuleB6',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to false, then "B.6 Registration date" must not be reported.',
  },
  {
    id: 'B1trueConditionalRuleB10Address',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true, then "B.10 Members of management body / Business address" must be provided.',
  },
  {
    id: 'B1trueConditionalRuleB10Function',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true, then "B.10 Members of management body / Function" must be provided.',
  },
  {
    id: 'B1trueConditionalRuleB10Identity',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true, then "B.10 Members of management body / Identity" must be provided.',
  },
  {
    id: 'B1trueConditionalRuleB2',
    severity: 'error',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to trading" is set to true, then "B.2 Name" must be provided with a fact value.',
  },
  {
    id: 'B1trueConditionalRuleB6',
    severity: 'warning',
    message:
      'If "B.1 Issuer different from offeror or person seeking admission to tradiing" is set to true, then "B.6 Registration date" should be provided with a fact value.',
  },
  {
    id: 'B7B1ConditionalRuleB3',
    severity: 'error',
    message:
      'If "B.7 Legal entity identifier" is not provided with a fact value and "B.1 Issuer different from offeror or person seeking admission to trading" is set to true, then "B.3 Legal form" must be reported.',
  },
  {
    id: 'C10BusinessAddressPresenceRule',
    severity: 'error',
    message:
      'The value of "C.10 Members of management body member/ Business address" must be provided.',
  },
  {
    id: 'C10FunctionPresenceRule',
    severity: 'error',
    message:
      'The value of "C.10 Members of management body member / Function" must be provided.',
  },
  {
    id: 'C10IdentityPresenceRule',
    severity: 'error',
    message:
      'The value of "C.10 Members of management body / Identity" must be provided.',
  },
  {
    id: 'C11PresenceRule',
    severity: 'error',
    message: 'The value of "C.11 Operator business activity" must be provided.',
  },
  {
    id: 'C13ConditionalRuleC14',
    severity: 'error',
    message:
      'If "C.13 Other persons drawing up the crypto-asset white paper according to Artcile 6(1), second subparagraph, of Regulation (EU) 2023/1114" is provided with a fact value, then "C.14 Reason for drawing the white paper by persons referred to in Article 6(1), second paragraph, of Regulation (EU) 2023/1114" must be reported.',
  },
  {
    id: 'C1PresenceRule',
    severity: 'error',
    message: 'The value of "C.1 Name" must be provided.',
  },
  {
    id: 'C5PresenceRule',
    severity: 'error',
    message: 'The value of "C.5 Registration date" must be provided.',
  },
  {
    id: 'C6C7ConditionalRuleA6',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is provided with a fact value or "C.7 Other identifier required pursuant to applicable national law" is provided with a fact value, then "A.6 Legal entity identifier" must not be reported.',
  },
  {
    id: 'C6C7ConditionalRuleA7',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is provided with a fact value or "C.7 Other identifier required pursuant to applicable national law" is provided with a fact value, then "A.7 Other identifier required pursuant to applicable national law" must not be reported.',
  },
  {
    id: 'C6ConditionalRuleC2',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is provided with a fact value, then "C.2 Legal form" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC3',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.3 Registered address" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC3Country',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.3 Registered address country" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC3Subdivision',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.3 Registered address sub-division" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC4',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.4 Head office" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC4Country',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.4 Head office country" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC4Subdivision',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.4 Head office sub-division" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC7',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.7 Other identifier required pursuant to applicable national law" must be reported.',
  },
  {
    id: 'C6ConditionalRuleC8',
    severity: 'error',
    message:
      'If "C.6 Legal entity identifier" is not provided with a fact value, then "C.8 Parent company" must be reported.',
  },
  {
    id: 'C7ConditionalRuleC6',
    severity: 'error',
    message:
      'If "C.7 Other identifier required pursuant to applicable national law" is not provided with a fact value, then "C.6 Legal entity identifier" must be reported.',
  },
  {
    id: 'C8ConditionalRuleC12',
    severity: 'warning',
    message:
      'If "C.8 Parent company" is provided with a fact value, then "C.12 Parent company business activity" should be reported.',
  },
  {
    id: 'C9PresenceRule',
    severity: 'error',
    message:
      'The value of "C.9 Reason for crypto-asset white paper preparation" must be provided.',
  },
  {
    id: 'D4PresenceRule',
    severity: 'error',
    message:
      'The value of "D.4 Crypto-asset project description" must be provided.',
  },
  {
    id: 'D5BusinessAddressOfPersonPresenceRule',
    severity: 'error',
    message:
      'The value of "D.5 Details of all natural or legal persons involved in implementation of crypto-asset project / Business address of person" must be provided.',
  },
  {
    id: 'D5DomicileOfCompanyPresenceRule',
    severity: 'error',
    message:
      'The value of "D.5 Details of all natural or legal persons involved in implementation of crypto-asset project / Domicile of company" must be provided.',
  },
  {
    id: 'D5NameOfPersonPresenceRule',
    severity: 'error',
    message:
      'The value of "D.5 Details of all natural or legal persons involved in implementation of crypto-asset project / Name of person" must be provided.',
  },
  {
    id: 'D5TypeOfPersonPresenceRule',
    severity: 'error',
    message:
      'The value of "D.5 Details of all natural or legal persons involved in implementation of crypto-asset project / Type of person" must be provided.',
  },
  {
    id: 'D6ConditionalRuleD7',
    severity: 'error',
    message:
      'If "D.6 Utility token classification" is set to true, then "D.7 Key features of goods or services for utility token projects" must be provided with a fact value.',
  },
  {
    id: 'D6PresenceRule',
    severity: 'error',
    message:
      'The value of "D.6 Utility token classification" must be provided.',
  },
  {
    id: 'D8FuturePresenceRule',
    severity: 'warning',
    message:
      'The value of "D.8 Plans for the token / Description of future milestones" should be provided with a fact value.',
  },
  {
    id: 'D8PastPresenceRule',
    severity: 'warning',
    message:
      'The value of "D.8 Plans for the token / Description of past milestones" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE11',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.11 Offer price determination method" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE13',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.13 Targeted holders" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE14',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.14 Holder restrictions" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE15',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.15 Reimbursment notice" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE16',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.16 Refund mechanism" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE17',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.17 Refund timeline" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE18',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.18 Offer phases" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE19',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.19 Early purchase discount" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE20',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.20 Time-limited offer" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE24',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.24 Payment methods for crypto-asset purchase" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE25',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.25 Value transfer methods for reimbursement" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE26',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.26 Right of withdrawal" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE27',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.27 Transfer of purchased other tokens" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE28',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.28 Transfer time schedule" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE29',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.29 Purchaser\'s technical requirements" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE3',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.3 Fund raising target" should be either expressed in currency or unit (and then provided with the DTI value).',
  },
  {
    id: 'E1ConditionalRuleE30',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.30 Other token service provider (CASP) name" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE31',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.31 CASP identifier" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE32',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.32 Placement form" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE33',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.33 Trading plaforms name" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE34',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.34 Trading plaforms market identifier code (MIC)" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE35',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.35 Trading platforms access" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE36',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.36 Involved costs" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE37',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.37 Offer expenses" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE38',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.38 Conflicts of interest" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE39',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.39 Applicable law" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE40',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'ATTR\' value, then "E.40 Competent court" must be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE6',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.6 Oversubscription acceptance" should be provided with a fact value.',
  },
  {
    id: 'E1ConditionalRuleE8',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value, then "E.8 Issue price" must be provided with a fact value.',
  },
  {
    id: 'E1E10TokenConditionalRuleE10Currency',
    severity: 'warning',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value and "E.10 Subscription fee / Fee expressed in digital token identifier" is not provided with a fact value, then "E.10 Subscription fee / Fee expressed in currency" should be provided with a fact value.',
  },
  {
    id: 'E1E10TokenConditionalRuleE10Units',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value and "E.10 Subscription fee / Fee expressed in digital token identifier" is provided with a fact value, then "E.10 Subscription fee / Fee expressed in units" must be provided with a fact value.',
  },
  {
    id: 'E1E10UnitsConditionalRuleE10Token',
    severity: 'error',
    message:
      'If "E.1 Public offering or admission to trading" is set with \'OTPC\' value and "E.10 Subscription fee / Fee expressed in units" is provided with a fact value, then "E.10 Subscription fee / Fee expressed in digital token identifier" must be provided with a fact value.',
  },
  {
    id: 'E1PresenceRule',
    severity: 'error',
    message:
      'The value of "E.1 Public offering and or admission to trading" must be provided.',
  },
  {
    id: 'E20ConditionalRuleE21',
    severity: 'warning',
    message:
      'If "E.20 Time-limited offer" is set to true, then "E.21 Subscription period beginning" should be provided with a fact value.',
  },
  {
    id: 'E20ConditionalRuleE22',
    severity: 'warning',
    message:
      'If "E.20 Time-limited offer" is set to true, then "E.22 Subscription period end" should be provided with a fact value.',
  },
  {
    id: 'E20ConditionalRuleE23',
    severity: 'warning',
    message:
      'If "E.20 Time-limited offer" is set to true, then "E.23 Safeguarding arrangements for offered funds/crypto-assets" should be provided with a fact value.',
  },
  {
    id: 'E22ConditionalRuleE21',
    severity: 'warning',
    message:
      'The "E.22 Subscription period end" should be greater than the "E.21 Subscription period beginning".',
  },
  {
    id: 'E2PresenceRule',
    severity: 'error',
    message:
      'The value of "E.2 Reasons for public offer or admission to trading" must be provided.',
  },
  {
    id: 'E3TokenConditionalRuleE3Units',
    severity: 'error',
    message:
      'If "E.3 Fundraising target / Target expressed in digital token identifier" is provided with a fact value, then "E.3 Fundraising target / Target expressed in units" must be provided with a fact value.',
  },
  {
    id: 'E3UnitsConditionalRuleE3Token',
    severity: 'error',
    message:
      'If "E.3 Fundraising target / Target expressed in units" is provided with a fact value, then "E.3 Fundraising target / Target expressed in digital token identifier" must be provided with a fact value.',
  },
  {
    id: 'E4TokenConditionalRuleE4Units',
    severity: 'error',
    message:
      'If "E.4 Fundraising target / Target expressed in digital token identifier" is provided with a fact value, then "E.4 Fundraising target / Target expressed in units" must be provided with a fact value.',
  },
  {
    id: 'E4UnitsConditionalRuleE4Token',
    severity: 'error',
    message:
      'If "E.4 Maximum subscription goals / Goals expressed in units" is provided with a fact value, then "E.4 Maximum subscription goals / Goals expressed in digital token identifier" must be provided with a fact value.',
  },
  {
    id: 'E5TokenConditionalRuleE5Units',
    severity: 'error',
    message:
      'If "E.5 Maximum subscription goals / Goals expressed in digital token identifier" is provided with a fact value, then "E.5 Maximum subscription goals / Goals expressed in units" must be provided with a fact value.',
  },
  {
    id: 'E5UnitsConditionalRuleE5Token',
    severity: 'error',
    message:
      'If "E.5 Maximum subscription goals / Goals expressed in units" is provided with a fact value, then "E.5 Maximum subscription goals / Goals expressed in digital token identifier" must be provided with a fact value.',
  },
  {
    id: 'E6ConditionalRuleE7',
    severity: 'error',
    message:
      'If "E.6 Oversubscription acceptance" is set to true , then "E.7 Oversubscription allocation" must be provided with a fact value.',
  },
  {
    id: 'E8E9CurrencyConditionalRuleE9Tokens',
    severity: 'error',
    message:
      'If "E.8 Issue price" is provided with a fact value and "E.9 Official currency determining issue price" is not provided with a fact value, then "E.9 Any other tokens determining issue price" must be provided with a fact value.',
  },
  {
    id: 'E8E9TokensConditionalRuleE9Currency',
    severity: 'error',
    message:
      'If "E.8 Issue price" is provided with a fact value and "E.9 Any other tokens determining issue price" is not provided with a fact value, then "E.9 Official currency determining issue price" must be provided with a fact value.',
  },
  {
    id: 'F10PresenceRule',
    severity: 'error',
    message: 'The value of "F.10 Publication date" must be provided.',
  },
  {
    id: 'F11PresenceRule',
    severity: 'error',
    message:
      'The value of "F.11 Information about other services provided by the issuer" must be provided.',
  },
  {
    id: 'F12PresenceRule',
    severity: 'error',
    message:
      'The value of "F.12 Language or languages of white paper" must be provided.',
  },
  {
    id: 'F13ConditionalRuleD2',
    severity: 'error',
    message:
      'If "F.13 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "D.2 Crypto-assets name" must be reported.',
  },
  {
    id: 'F13ConditionalRuleD3',
    severity: 'error',
    message:
      'If "F.13 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "D.3 Abbreviation" must be reported.',
  },
  {
    id: 'F13ConditionalRuleF7',
    severity: 'error',
    message:
      'If "F.13 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "F.7 Commercial name or trading name" must be reported',
  },
  {
    id: 'F13ConditionalRuleH1',
    severity: 'error',
    message:
      'If "F.13 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "H.1 Distributed ledger technology (DTL)" must be reported.',
  },
  {
    id: 'F13PresenceRule',
    severity: 'error',
    message:
      'The value of "F.13 Other token Digital Token Identifier code" must be provided.',
  },
  {
    id: 'F14PresenceRule',
    severity: 'error',
    message:
      'The value of "F.14 Functionally fungible group digital token identifier, where available" must be provided.',
  },
  {
    id: 'F15PresenceRule',
    severity: 'error',
    message: 'The value of "F.15 Voluntary data flag" must be provided.',
  },
  {
    id: 'F16PresenceRule',
    severity: 'error',
    message: 'The value of "F.16 Personal data flag" must be provided.',
  },
  {
    id: 'F17PresenceRule',
    severity: 'error',
    message: 'The value of "F.17 LEI eligibility" must be provided.',
  },
  {
    id: 'F18PresenceRule',
    severity: 'error',
    message: 'The value of "F.18 Home member state" must be provided.',
  },
  {
    id: 'F1PresenceRule',
    severity: 'error',
    message: 'The value of "F.1 Crypto-asset type" must be provided.',
  },
  {
    id: 'F2PresenceRule',
    severity: 'error',
    message: 'The value of "F.2 Crypto-asset functionality" must be provided.',
  },
  {
    id: 'F3PresenceRule',
    severity: 'error',
    message:
      'The value of "F3. Planned application of functionalities" must be provided.',
  },
  {
    id: 'F4PresenceRule',
    severity: 'error',
    message:
      'The value of "F.4 Type of crypto-asset white paper" must be provided.',
  },
  {
    id: 'F5PresenceRule',
    severity: 'error',
    message: 'The value of "F.5 Type of submission" must be provided.',
  },
  {
    id: 'F6PresenceRule',
    severity: 'error',
    message:
      'The value of "F.6 Crypto-asset characteristics" must be provided.',
  },
  {
    id: 'F8PresenceRule',
    severity: 'error',
    message: 'The value of "F.8 Website of the issuer" must be provided.',
  },
  {
    id: 'F9PresenceRule',
    severity: 'error',
    message:
      'The value of "F.9 Starting date of offer to the public or addmission to trading" must be provided.',
  },
  {
    id: 'G11PresenceRule',
    severity: 'error',
    message:
      'The value of "G.11 Crypto-assets transfer restrictions" must be provided.',
  },
  {
    id: 'G12PresenceRule',
    severity: 'error',
    message:
      'The value of "G.12 Supply adjustment protocols" must be provided.',
  },
  {
    id: 'G13PresenceRule',
    severity: 'error',
    message:
      'The value of "G.13 Supply adjustment mechanisms" must be provided.',
  },
  {
    id: 'G14ConditionalRuleG15',
    severity: 'error',
    message:
      'If "G.14 Token value protection schemes" is set to true, then "G.15 Token value protection schemes description" must be provided with a fact value.',
  },
  {
    id: 'G14PresenceRule',
    severity: 'error',
    message:
      'The value of "G.14 Token token value protection schemes" must be provided.',
  },
  {
    id: 'G16ConditionalRuleG17',
    severity: 'error',
    message:
      'If "G.16 Compensation schemes" is set to true, then "G.17 Compensation schemes description" must be provided with a fact value.',
  },
  {
    id: 'G16PresenceRule',
    severity: 'error',
    message: 'The value of "G.16 Compensation schemes" must be provided.',
  },
  {
    id: 'G18PresenceRule',
    severity: 'error',
    message: 'The value of "G.18 Applicable law" must be provided.',
  },
  {
    id: 'G19PresenceRule',
    severity: 'error',
    message: 'The value of "G.19 Competent court" must be provided.',
  },
  {
    id: 'G1PresenceRule',
    severity: 'error',
    message:
      'The value of "G.1 Purchaser rights and obligations" must be provided.',
  },
  {
    id: 'G2PresenceRule',
    severity: 'error',
    message:
      'The value of "G.2 Exercise of rights and obligation" must be provided.',
  },
  {
    id: 'G3PresenceRule',
    severity: 'error',
    message:
      'The value of "G.3 Conditions for modifications of rights and obligations" must be provided.',
  },
  {
    id: 'G4PresenceRule',
    severity: 'error',
    message: 'The value of "G.4 Future public offers" must be provided.',
  },
  {
    id: 'G6ConditionalRuleG7',
    severity: 'error',
    message:
      'If "G.6 Utility token classification" is set to true, then "G.7 Key features of goods or services of utility token" must be provided with a fact value.',
  },
  {
    id: 'G6ConditionalRuleG8',
    severity: 'error',
    message:
      'If "G.6 Utility token classification" is set to true, then "G.8 Utility token redemption" must be provided with a fact value.',
  },
  {
    id: 'G6PresenceRule',
    severity: 'error',
    message:
      'The value of "G.6 Utility token classification" must be provided.',
  },
  {
    id: 'G9ConditionalRuleG10',
    severity: 'error',
    message:
      'If "G.9 Non-trading request" is set to false, then "G.10 Crypto-assets purchase or sale modalities" must be provided with a fact value.',
  },
  {
    id: 'G9PresenceRule',
    severity: 'error',
    message: 'The value of "G.9 Non-trading request" must be provided.',
  },
  {
    id: 'H2PresenceRule',
    severity: 'error',
    message:
      'The value of "H.2 Protocols and technical standards" must be provided.',
  },
  {
    id: 'H3PresenceRule',
    severity: 'error',
    message: 'The value of "H.3 Technology used" must be provided.',
  },
  {
    id: 'H5PresenceRule',
    severity: 'error',
    message:
      'The value of "H.5 Incentive mechanisms and applicable fees" must be provided.',
  },
  {
    id: 'H6ConditionalRuleH7',
    severity: 'error',
    message:
      'If "H.6 Use of distributed ledger technology" is set to true, then "H.7 DLT functionality description" must be provided with a fact value.',
  },
  {
    id: 'H6PresenceRule',
    severity: 'error',
    message:
      'The value of "H.6 Use of distributed ledger technology" must be provided.',
  },
  {
    id: 'H8ConditionalRuleH9',
    severity: 'error',
    message:
      'If "H.8 Audit" is set to true, then "H.9 Audit outcome" must be provided with a fact value.',
  },
  {
    id: 'H8PresenceRule',
    severity: 'error',
    message: 'The value of "H.8 Audit" must be provided.',
  },
  {
    id: 'I00PresenceRule',
    severity: 'error',
    message: 'The value of "00 Table of contents" must be provided.',
  },
  {
    id: 'I01PresenceRule',
    severity: 'error',
    message: 'The value of "01 Date of notification" must be provided.',
  },
  {
    id: 'I02PresenceRule',
    severity: 'error',
    message:
      'The value of "02 Statement in accordance with Article 6(3) of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I03PresenceRule',
    severity: 'error',
    message:
      'The value of "03 Compliance statement in accordance with Article 6(6) of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I04PresenceRule',
    severity: 'error',
    message:
      'The value of "04 Statement in accordance with Article 6(5), points (a), (b), (c), of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I05PresenceRule',
    severity: 'error',
    message:
      'The value of "05 Statemenet in accordance with Article 6(5), point (d), of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I06PresenceRule',
    severity: 'error',
    message:
      'The value of "06 Statement in accordance with Article 6(5), points (e) and (f), of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I07PresenceRule',
    severity: 'error',
    message:
      'The value of "07 Warning in accordance with Article 6(7), second subparagraph, of Regulation (EU) 2023/1114" must be provided.',
  },
  {
    id: 'I08PresenceRule',
    severity: 'error',
    message:
      'The value of "08 Characteristics of the crypto-asset" must be provided.',
  },
  {
    id: 'I09PresenceRule',
    severity: 'error',
    message:
      'The value of "09 Further information about utility tokens" must be provided.',
  },
  {
    id: 'I10PresenceRule',
    severity: 'error',
    message:
      'The value of "10 Key information about the offer to the public or admission to trading" must be provided.',
  },
  {
    id: 'I1PresenceRule',
    severity: 'error',
    message: 'The value of "I.1 Offer-related risks" must be provided.',
  },
  {
    id: 'I2PresenceRule',
    severity: 'error',
    message: 'The value of "I.2 Issuer-related risks" must be provided.',
  },
  {
    id: 'I3PresenceRule',
    severity: 'error',
    message: 'The value of "I.3 Crypto-assets-related risks" must be provided.',
  },
  {
    id: 'I4PresenceRule',
    severity: 'error',
    message:
      'The value of "I4 Project implementation-related risks" must be provided.',
  },
  {
    id: 'I5PresenceRule',
    severity: 'error',
    message: 'The value of "I.5 Technology-related risks" must be provided.',
  },
  {
    id: 'PartAConditionalRulePartC',
    severity: 'error',
    message:
      'It\'s mandatory to report either "Part A" or "Part C", but not both.',
  },
  {
    id: 'S1PresenceRule',
    severity: 'error',
    message: 'The value of "S.1 Name" must be provided.',
  },
  {
    id: 'S2PresenceRule',
    severity: 'error',
    message:
      'The value of "S.2 Relevant legal entity identifier" must be provided.',
  },
  {
    id: 'S3PresenceRule',
    severity: 'error',
    message: 'The value of "S.3 Name of the crypto-asset" must be provided.',
  },
  {
    id: 'S4PresenceRule',
    severity: 'error',
    message: 'The value of "S.4 Consensus mechanism" must be provided.',
  },
  {
    id: 'S5PresenceRule',
    severity: 'error',
    message:
      'The value of "S.5 Incentive mechanisms and applicable fees" must be provided.',
  },
  {
    id: 'S6PresenceRule',
    severity: 'error',
    message:
      'The value of "S.6 Beginning of period to which disclosed information relates" must be provided.',
  },
  {
    id: 'S7PresenceRule',
    severity: 'error',
    message:
      'The value of "S.7 End of period to which disclosed information relates" must be provided.',
  },
  {
    id: 'S8PresenceRule',
    severity: 'error',
    message: 'The value of "S.8 Energy consumption" must be provided.',
  },
  {
    id: 'S9PresenceRule',
    severity: 'error',
    message:
      'The value of "S.9 Energy consumption sources and methodologies" must be provided.',
  },
]
