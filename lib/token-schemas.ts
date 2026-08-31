// Generated from the supplied ESMA SCWP Table 3 and Table 4 workbooks.
// The workbooks are reference data only; this file contains no executable workbook content.
import type { TokenOption, TokenSchema } from './types/token'

export const TOKEN_SCHEMAS: Record<'ART' | 'EMT', TokenSchema> = {
  ART: {
    tokenType: 'ART',
    code: 'ART',
    name: 'Asset-referenced token',
    fullName: 'Asset-referenced tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing assets or rights.',
    tableNumber: 3,
    schemaRef:
      'https://www.esma.europa.eu/taxonomy/mica/2025-03-31/mica_entry_table_3.xsd',
    sections: [
      {
        id: 'generalInfo',
        label: 'General information',
        shortLabel: 'General',
        description: 'Notification details and mandatory MiCA statements',
        groups: [
          {
            fields: [
              {
                id: 'art.7',
                row: 7,
                label: 'I.00 Table of content',
                type: 'booleanTrue',
                qname: 'mica:TableOfContentForAssetReferencedTokenWhitePaper',
                required: true,
                hidden: true,
                description: 'Table of contents',
                requirement:
                  'The value of "I.00 Table of content" must be provided.',
                fixedValue: 'true',
                unitRef: 'true',
              },
              {
                id: 'art.8',
                row: 8,
                label: 'I.01 Date of notification',
                type: 'date',
                qname:
                  'mica:DateOfNotificationForAssetreferencedTokenWhitePaper',
                required: true,
                description: 'Date of notification',
                requirement:
                  'The value of "I.01 Date of notification" must be provided.',
              },
              {
                id: 'art.9',
                row: 9,
                label:
                  'I.02 Statement in accordance with Article 19(4), points (a) to (e), of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname: 'mica:StatementOnValueAndTransferabilityRisks',
                required: true,
                description:
                  '‘The asset-referenced token referred to in this crypto-asset white paper may lose its value in part or in full, may not always be transferable and may not be liquid.\nThe asset-refenced token referred to in this crypto-asset white paper is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.’',
                requirement:
                  'The value of "I.02 Statement in accordance with Article 19(4), points (a) to (e), of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'The asset-referenced token referred to in this crypto-asset white paper may lose its value in part or in full, may not always be transferable and may not be liquid.\n\nThe asset-refenced token referred to in this crypto-asset white paper is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.',
                unitRef: 'true',
              },
              {
                id: 'art.10',
                row: 10,
                label:
                  'I.03 Compliance statement in accordance with Article 19(5) of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname:
                  'mica:ComplianceStatementOnInformationIntegrityForAssetreferencedTokenWhitePaper',
                required: true,
                description:
                  '‘This crypto-asset white paper complies with Title III of Regulation (EU) 2023/1114 of the European Parliament and of the Council and to the best of the knowledge of the management body, the information presented in this crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.’',
                requirement:
                  'The value of "I.03 Compliance statement in accordance with Article 19(5) of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'This crypto-asset white paper complies with Title III of Regulation (EU) 2023/1114 of the European Parliament and of the Council and to the best of the knowledge of the management body, the information presented in this crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import',
                unitRef: 'true',
              },
            ],
          },
        ],
      },
      {
        id: 'summary',
        label: 'SUMMARY',
        shortLabel: 'Summary',
        description:
          'Plain-language characteristics, redemption rights and offer information',
        groups: [
          {
            fields: [
              {
                id: 'art.12',
                row: 12,
                label:
                  'I.04 Warning in accordance with Article 19(6), second subparagraph, of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname:
                  'mica:WarningOnSummaryLimitationsAndOfferConditionsForAssetreferencedTokenWhitePaper',
                required: true,
                description:
                  '‘Warning\nThis summary should be read as an introduction to the crypto-asset white paper.\nThe prospective holder should base any decision to purchase this asset-referenced token on the content of the crypto-asset white paper as a whole and not on the summary alone.\nThe offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.\nThis crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.’',
                requirement:
                  'The value of "I.04 Warning in accordance with Article 19(6), second subpargraph, of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'Warning\n\nThis summary should be read as an introduction to the crypto-asset white paper.\n\nThe prospective holder should base any decision to purchase this asset-referenced token on the content of the crypto-asset white paper as a whole and not on the summary alone.\n\nThe offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.\n\nThis crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.',
                unitRef: 'true',
              },
              {
                id: 'art.13',
                row: 13,
                label: 'I.05 Characteristics of the crypto-asset',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfCharacteristicsOfAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'A brief, clear and non-technical description of the characteristics of the asset-referenced token concerned in order to help prospective holders of that asset-referenced token make an informed decision',
                requirement:
                  'The value of "I.05 Characteristics of the crypto-asset" must be provided.',
              },
              {
                id: 'art.14',
                row: 14,
                label: 'I.06 Right of redemption',
                type: 'textBlock',
                qname:
                  'mica:RightOfRedemptionForAssetreferencedTokenWhitePaperExplanatory',
                required: true,
                description:
                  '‘The holders of asset-referenced tokens have a right of redemption at any time’\nDescription of the conditions for such redemption',
                requirement:
                  'The value of "I.06 Right of redemption" must be provided.',
              },
              {
                id: 'art.15',
                row: 15,
                label:
                  'I.07 Key information about the offer to the public and or admission to trading',
                type: 'textBlock',
                qname:
                  'mica:KeyInformationAboutOfferToPublicAndOrAdmissionToTradingExplanatory',
                required: true,
                description:
                  'Key information about the offer to the public of the asset-referenced token or the intended admission to trading of the asset-referenced token',
                requirement:
                  'The value of "I.07 Key information about offer to public and or admission to trading" must be provided.',
              },
            ],
          },
        ],
      },
      {
        id: 'partA',
        label: 'Part A – Information about issuer of asset-referenced token',
        shortLabel: 'Part A',
        description: 'Issuer identity, governance and authorisation',
        groups: [
          {
            fields: [
              {
                id: 'art.17',
                row: 17,
                label: 'A.1 Statutory Name',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersStatutoryName',
                required: true,
                description: 'Statutory name',
                requirement:
                  'The value of "A.1 Statutory name" must be provided.',
              },
              {
                id: 'art.18',
                row: 18,
                label: 'A.2 Trading name',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersTradingName',
                required: true,
                description: 'Trading name',
                requirement:
                  'The value of "A.2 Trading name" must be provided.',
              },
              {
                id: 'art.19',
                row: 19,
                label: 'A.3 Legal form',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersLegalForm',
                required: false,
                description:
                  'Field to be filled in only if an LEI is not provided in field A.7\nLegal form',
                requirement:
                  'If "A.7 Legal entity identifier" is not provided with a fact value, then "A.3 Legal form" must be reported.',
              },
            ],
          },
          {
            title: 'A.4 Registered address',
            fields: [
              {
                id: 'art.21',
                row: 21,
                label: 'Registered addess',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersRegisteredAddress',
                required: false,
              },
              {
                id: 'art.22',
                row: 22,
                label: 'Country',
                type: 'enumeration',
                qname: 'mica:AssetreferencedTokenIssuersRegisteredCountry',
                required: false,
                optionSet: 'Country',
              },
              {
                id: 'art.23',
                row: 23,
                label: 'Sub-division',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenIssuersRegisteredCountrySubdivision',
                required: false,
              },
            ],
          },
          {
            title: 'A.5 Head office',
            fields: [
              {
                id: 'art.25',
                row: 25,
                label: 'Head office',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersHeadOffice',
                required: false,
              },
              {
                id: 'art.26',
                row: 26,
                label: 'Country',
                type: 'enumeration',
                qname: 'mica:AssetreferencedTokenIssuersHeadOfficeCountry',
                required: false,
                optionSet: 'Country',
              },
              {
                id: 'art.27',
                row: 27,
                label: 'Sub-division',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenIssuersHeadOfficeCountrySubdivision',
                required: false,
              },
              {
                id: 'art.28',
                row: 28,
                label: 'A.6 Registration date',
                type: 'date',
                qname: 'mica:AssetreferencedTokenIssuersRegistrationDate',
                required: true,
                description: 'Date of the registration',
                requirement:
                  'The value of "A.6 Registration date" must be provided.',
              },
              {
                id: 'art.29',
                row: 29,
                label: 'A.7 Legal entity identifier',
                type: 'lei',
                qname: 'mica:AssetreferencedTokenIssuersLegalEntityIdentifier',
                required: false,
                description: 'Legal entity identifier of the issuer',
                requirement:
                  'If "A.8 Other identifier required pursuant to applicable national law" is not provided with a fact value, then "A.7 Legal entity identifier" must be reported.',
              },
              {
                id: 'art.30',
                row: 30,
                label:
                  'A.8 Other identifier required pursuant to applicable national law',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenIssuersOtherIdentifierRequiredPursuantToApplicableNationalLaw',
                required: false,
                description:
                  'National identifier based on the nationality of the issuer, if required under the applicable national law.\nThis field only applies to entities for which a national identifieris required under applicable national law.',
                requirement:
                  'If "A.7 Legal entity identifier" is not provided with a fact value, then "A.8 Other identifier required pursuant to applicable national law" must be reported.',
              },
              {
                id: 'art.31',
                row: 31,
                label: 'A.9 Parent company',
                type: 'text',
                qname:
                  'mica:IdentificationOfAssetreferenceTokenIssuersParentCompany',
                required: false,
                description:
                  'Field to be filled in only if an LEI is not provided in field A.7\nWhere applicable, the name of the parent company',
                requirement:
                  'If "A.7 Legal entity identifier" is provided with a fact value, then "A.9 Parent company" should not be reported.\nIf "A.9 Parent company" is provided with fact value, "A.12 Parent company business activity" should also be provided with fact value.',
              },
            ],
          },
          {
            title: 'A.10 Members of management body',
            fields: [
              {
                id: 'art.34',
                row: 34,
                label: 'Identity',
                type: 'text',
                qname:
                  'mica:IdentityOfIssuersManagementBodyMemberForAssetreferencedToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForAssetreferencedToken',
                  },
                ],
              },
              {
                id: 'art.35',
                row: 35,
                label: 'Business address',
                type: 'text',
                qname:
                  'mica:BusinessAddressOfIssuersManagementBodyMemberForAssetreferencedToken',
                required: true,
                optionSet: 'Country',
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForAssetreferencedToken',
                  },
                ],
              },
              {
                id: 'art.36',
                row: 36,
                label: 'Function',
                type: 'text',
                qname:
                  'mica:FunctionOfIssuersManagementBodyMemberForAssetreferencedToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMemberForAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForAssetreferencedToken',
                  },
                ],
              },
            ],
            repeatable: {
              key: 'mica:LineIdentifierForIssuersManagementBodyMemberForAssetreferencedTokenTypedAxis',
              itemLabel: 'Member',
              minimumItems: 1,
              initialItems: 1,
            },
          },
          {
            fields: [
              {
                id: 'art.41',
                row: 41,
                label: 'A.11 Business activity',
                type: 'textBlock',
                qname:
                  'mica:AssetreferencedTokensIssuersBusinessActivityExplanatory',
                required: true,
                description: 'Business or professional activity of the issuer,',
                requirement:
                  'The value of "A.11 Business activity" must be provided.',
              },
              {
                id: 'art.42',
                row: 42,
                label: 'A.12 Parent company business activity',
                type: 'textBlock',
                qname:
                  'mica:ParentCompanyBusinessActivityOfAssetreferencedTokenIssuerSideExplanatory',
                required: false,
                description:
                  'Business or professional activity of the parent company (if applicable)',
              },
              {
                id: 'art.43',
                row: 43,
                label: 'A.13 Newly established',
                type: 'boolean',
                qname:
                  'mica:NewlyEstablishedAssetreferencedTokenIssuersIndicator',
                required: true,
                description:
                  'Indication as to whether the issuer has been established for the past three years',
                requirement:
                  'The value of "A.13 Newly established" must be provided.',
              },
              {
                id: 'art.44',
                row: 44,
                label: 'A.14 Financial condition for the past three years',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutAssetreferencedTokenIssuersFinancialConditionForPastThreeYearsExplanatory',
                required: false,
                description:
                  'Financial condition of the issuer over the past three years.\nThis shall be assessed based on a fair review of the development and performance of the business of the issuer and of its position for each year and interim period for which historical financial information is required, including the causes of material changes.\nThe review shall be a balanced and comprehensive analysis of the development and performance of the business of the issuer and of its position, consistent with the size and complexity of the business.',
                requirement:
                  'If "A.13 Newly established" is set to true, then "A.14 Financial condition for past three years" must be provided with a fact value.',
              },
              {
                id: 'art.45',
                row: 45,
                label: 'A.15 Financial condition since registration',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutAssetreferencedTokenIssuersFinancialConditionSinceRegistrationExplanatory',
                required: false,
                description:
                  'Where the issuer has not been established for the past three years, its financial condition since the date of its registration.\nThis shall be assessed based on a fair review of the development and performance of the business of the issuer and of its position for each year and interim period for which historical financial information is required, including the causes of material changes.\nThe review shall be a balanced and comprehensive analysis of the development and performance of the business of the issuer and of its position, consistent with the size and complexity of the business.',
                requirement:
                  'If "A.13 Newly established" is set to false, then "A.15 Financial condition since registration" must be provided with a fact value.',
              },
              {
                id: 'art.46',
                row: 46,
                label: 'A.16 Governance arrangements',
                type: 'textBlock',
                qname: 'mica:GovernanceArrangementsExplanatory',
                required: true,
                description:
                  'A detailed description of the issuer’s governance arrangements',
                requirement:
                  'The value of "A.16 Governance arrangements" must be provided.',
              },
              {
                id: 'art.47',
                row: 47,
                label: 'A.17 Exemption from authorisation',
                type: 'enumeration',
                qname: 'mica:ExemptionFromAuthorisation',
                required: true,
                description:
                  'Indication of whether the issuer of asset-referenced tokens is exempted from authorisation',
                requirement:
                  'The value of "A17 Exemption from authorisation" must be provided.',
                optionSet: 'ExemptionFromAuthorisation',
              },
              {
                id: 'art.48',
                row: 48,
                label: 'A.18 Authorisation as issuer of asset-referenced token',
                type: 'text',
                qname:
                  'mica:AuthorisationAsIssuerOfAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'If not exempted from authorisation, details about the authorisation as an issuer of an asset-referenced token',
                requirement:
                  'If "A.17 Exemption from authorisation" is set with \'NOEX\' value, then "A.18 Authorisation as issuer of asset-referenced token" must be provided with a fact value.',
              },
              {
                id: 'art.49',
                row: 49,
                label: 'A.19 Authorisation authority',
                type: 'enumeration',
                qname:
                  'mica:AuthorisationAuthorityForAssetreferencedTokenIssuer',
                required: false,
                description:
                  'Name of the competent authority that granted the authorisation as issuer of asset-referenced tokens',
                requirement:
                  'If "A.17 Exemption from authorisation" is set with \'NOEX\' value, then "A.19 Authorisation authority" must be provided with a fact value.',
                optionSet: 'CompetentAuthority',
              },
              {
                id: 'art.50',
                row: 50,
                label: 'A.20 Competent authority for credit institutions',
                type: 'enumeration',
                qname: 'mica:CompetentAuthorityForCreditInstitutions',
                required: false,
                description:
                  'For credit institutions, name of the competent authority of the home Member State',
                requirement:
                  'If "A.17 Exemption from authorisation" is set with \'EX17\' value, then "A.20 Competent authority for credit institutions" must be provided with a fact value.',
                optionSet: 'CompetentAuthority',
              },
              {
                id: 'art.51',
                row: 51,
                label: 'A.21 Issuance of other crypto-assets',
                type: 'boolean',
                qname:
                  'mica:IssuanceOfOtherTokenForAssetreferencedTokenIssuerIndicator',
                required: true,
                description:
                  'Indication of whether the issuer of the asset-referenced token also issues other crypto-assets',
                requirement:
                  'The value of "A.21 Issuance of other crypto-assets" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.52',
                row: 52,
                label: 'A.22 Activities related to other crypto-assets',
                type: 'boolean',
                qname:
                  'mica:ActivitiesRelatedToOtherCryptoassetsIndicatorForAssetreferencedTokenIssuer',
                required: false,
                description:
                  'Indication of whether the issuer of the asset-referenced token also has activities related to other crypto-assets',
                requirement:
                  'If "A.21 Issuance of other crypto-assets" is set to true, then "A.22 Activities related to other crypto-assets" must be provided with a fact value.',
                optionSet: 'Boolean',
              },
            ],
          },
          {
            title: 'Asset-referenced token issuer and DLT business association',
            fields: [
              {
                id: 'art.54',
                row: 54,
                label:
                  'A.23 Connection between the issuer and the entity running the DLT',
                type: 'boolean',
                qname:
                  'mica:ConnectionBetweenAssetreferencedTokenIssuerAndEntityRunningDLTIndicator',
                required: true,
                description:
                  'Indication of whether there is any connection between the issuer and the entity running the distributed ledger technology used to issue the crypto-asset, including if the protocols are run or controlled by a person closely connected to the project participants',
                requirement:
                  'The value of "A.23 Connection between the issuer and entity running DLT" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.55',
                row: 55,
                label:
                  'A.24 Description of the connection between the issuer and the entity running the DLT',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfConnectionBetweenAssetreferencedTokenIssuerAndEntityRunningDLTExplanatory',
                required: false,
                description:
                  'Description of the connection between the issuer and entity running the distributed ledger technology used to issue the crypto-asset, including if the protocols are run or controlled by a person closely connected to the project participants',
                requirement:
                  'If "A.23 Connection between the issuer and the entity running the DLT" is set to true, then "A.24 Description of the connection between the issuer and the entity running the DLT" must be provided with a fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partB',
        label: 'Part B - Information about asset-referenced token',
        shortLabel: 'Part B',
        description:
          'Token identity, contributors and regulatory classification',
        groups: [
          {
            fields: [
              {
                id: 'art.64',
                row: 64,
                label: 'B.1 Asset-referenced token name',
                type: 'text',
                qname: 'mica:AssetreferencedTokenName',
                required: false,
                description:
                  'Field to be filled in only if a DTI is not provided in field B.15\nName of the asset-referenced token',
                requirement:
                  'If "B.15 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "B.1 Asset-referenced token name" must be reported.',
              },
              {
                id: 'art.65',
                row: 65,
                label: 'B.2 Token abbreviation',
                type: 'text',
                qname: 'mica:AssetreferencedTokenAbbreviation',
                required: false,
                description:
                  'Field to be filled in only if a DTI is not provided in field B.15\nAbbreviation or ticker handler of the asset-referenced token',
                requirement:
                  'If "B.15 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "B.2 Token abbreviation" must be reported.',
              },
            ],
          },
          {
            title:
              'B.3 Details of all natural or legal persons involved in the operationalisation of the asset-referenced token',
            fields: [
              {
                id: 'art.68',
                row: 68,
                label: 'Type of person',
                type: 'enumeration',
                qname:
                  'mica:TypeOfPersonInvolvedInImplementationOfAssetreferencedToken',
                required: true,
                optionSet: 'TypeOfperson',
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedToken',
                  },
                ],
              },
              {
                id: 'art.69',
                row: 69,
                label: 'Name of person',
                type: 'text',
                qname:
                  'mica:NameOfPersonInvolvedInImplementationOfAssetreferencedToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedToken',
                  },
                ],
              },
              {
                id: 'art.70',
                row: 70,
                label: 'Business address of person',
                type: 'text',
                qname:
                  'mica:BusinessAddressOfPersonInvolvedInImplementationOfAssetreferencedToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedToken',
                  },
                ],
              },
              {
                id: 'art.71',
                row: 71,
                label: 'Domicile of company',
                type: 'enumeration',
                qname:
                  'mica:DomicileOfCompanyOfPersonInvolvedInImplementationOfAssetreferencedToken',
                required: true,
                optionSet: 'Country',
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedToken',
                  },
                ],
              },
            ],
            repeatable: {
              key: 'mica:LineIdentifierForPersonsInvolvedInOperationalisationOfAssetreferencedTokenTypedAxis',
              itemLabel: 'Person',
              minimumItems: 1,
              initialItems: 1,
            },
          },
          {
            fields: [
              {
                id: 'art.77',
                row: 77,
                label: 'B.4 Third-party roles',
                type: 'textBlock',
                qname: 'mica:ThirdpartyRolesExplanatory',
                required: true,
                description:
                  'A description of the role, responsibility and accountability of any third-party entities referred to in Article 34(5), first subparagraph, point (h), of Regulation (EU) 2023/1114',
                requirement:
                  'The value of "B.4 Third-party roles" must be provided.',
              },
            ],
          },
          {
            title: 'B.5 Plans for the token',
            fields: [
              {
                id: 'art.79',
                row: 79,
                label: 'Past milestones',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfPastMilestonesForAssetreferencedTokenExplanatory',
                required: false,
              },
              {
                id: 'art.80',
                row: 80,
                label: 'Future milestones',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfFutureMilestonesForAssetreferencedTokenExplanatory',
                required: false,
              },
              {
                id: 'art.81',
                row: 81,
                label: 'B.6 Resource allocation',
                type: 'text',
                qname:
                  'mica:ResourceAllocationForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where applicable, information about resources already allocated to the project',
              },
            ],
          },
          {
            title:
              'A description of the characteristics of the asset referenced token, including the data necessary for classification of the crypto-asset white paper in the register referred to in Article 109 of Regulation (EU) 2023/1114, as specified in accordance with paragraph 8 of that Article',
            fields: [
              {
                id: 'art.83',
                row: 83,
                label: 'B.7 Type of white paper',
                type: 'enumeration',
                qname: 'mica:AssetreferencedTokenTypeOfWhitePaper',
                required: true,
                description: 'The type of white paper notified',
                requirement:
                  'The value of "B.7 Type of white paper" must be provided.',
                optionSet: 'AssetreferencedTokenWhitePaper',
              },
              {
                id: 'art.84',
                row: 84,
                label: 'B.8 Type of submission',
                type: 'enumeration',
                qname: 'mica:AssetreferencedTokenTypeOfSubmission',
                required: true,
                description: 'Type of submission',
                requirement:
                  'The value of "B.8 Type of submission" must be provided.',
                optionSet: 'SubmissionType',
              },
              {
                id: 'art.85',
                row: 85,
                label: 'B.9 Crypto-asset characteristics',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfAssetreferencedTokenCharacteristicsExplanatory',
                required: true,
                description:
                  'A description of the characteristics of the asset referenced token being offered or admitted to trading',
                requirement:
                  'The value of "B.9 Crypto-asset characteristics" must be provided.',
              },
              {
                id: 'art.86',
                row: 86,
                label: 'B.10 Website of the issuer',
                type: 'text',
                qname: 'mica:AssetreferencedTokenIssuersWebsite',
                required: true,
                description: 'Website of the issuer',
                requirement:
                  'The value of "B.10 Website of the issuer" must be provided.',
              },
              {
                id: 'art.87',
                row: 87,
                label:
                  'B.11 Starting date of offer to the public or admission to trading',
                type: 'date',
                qname: 'mica:AssetreferencedTokenOfferStartingDate',
                required: true,
                description:
                  'Starting date or, if not available at the time of the notification by the competent authority, the intended starting date of offer to the public or admission to trading',
                requirement:
                  'The value of "B.11 Starting date of offert to the public or admission to trading" must be provided.',
              },
              {
                id: 'art.88',
                row: 88,
                label: 'B.12 Publication date',
                type: 'date',
                qname: 'mica:AssetreferencedTokenWhitePaperPublicationDate',
                required: true,
                description:
                  'Effective or intended publication date of the white paper or of the modified white paper',
                requirement:
                  'The value of "B.12 Publication date" must be provided.',
              },
              {
                id: 'art.89',
                row: 89,
                label: 'B.13 Any other services provided by issuer',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutOtherServicesProvidedByAssetreferencedTokenIssuerExplanatory',
                required: true,
                description:
                  'Any other services provided by the issuer not covered by Regulation (EU) 2023/1114, with a reference to the applicable Union or national legal acts regulating those services',
                requirement:
                  'The value of "B.13 Any other services provided by issuer" must be provided.',
              },
              {
                id: 'art.90',
                row: 90,
                label: 'B.14 Language or languages of white paper',
                type: 'text',
                qname:
                  'mica:InformationAboutLanguagesUsedInAssetreferencedTokenWhitePaper',
                required: true,
                description:
                  'Language or languages in which the crypto-asset white paper is drafted\nWhen multiple languages have been used, this field shall be reported as many times as necessary',
                requirement:
                  'The value of "B.14 Language or languages of white paper" must be provided.',
              },
              {
                id: 'art.91',
                row: 91,
                label:
                  'B.15 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available',
                type: 'text',
                qname: 'mica:AssetreferencedTokenDigitalTokenIdentifierCode',
                required: true,
                description:
                  'Code used to uniquely identify the crypto-asset or each of the several crypto assets to which the crypto-asset white paper relates, where available',
                requirement:
                  'The value of "B.15 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where availlable" must be provided.',
              },
              {
                id: 'art.92',
                row: 92,
                label:
                  'B.16 Functionally fungible group digital token identifier, where available',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenFunctionallyFungibleGroupDigitalTokenIdentifier',
                required: true,
                description:
                  'Code used to uniquely identify the functionally fungible group to which the digital asset belongs (i.e., common to each of the several assets to which the white paper relates, i.e. Code used to identify the white paper ISO 24165 DTI of type = 3 (i.e., functionally fungible group), where available',
                requirement:
                  'The value of "B.16 Functionally fungible group digital token identifier, where available" must be provided.',
              },
              {
                id: 'art.93',
                row: 93,
                label: 'B.17 Personal data flag',
                type: 'boolean',
                qname: 'mica:AssetreferencedTokenPersonalDataFlagIndicator',
                required: true,
                description:
                  'Flag indicating if the submitted white paper contains personal data',
                requirement:
                  'The value of "B.17 Personal data flag" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.94',
                row: 94,
                label: 'B.18 LEI eligibility',
                type: 'boolean',
                qname: 'mica:LEIEligibilityIndicatorForAssetreferencedToken',
                required: true,
                description:
                  'Indication that the issuer is eligible for a Legal Entity Identifier',
                requirement:
                  'The value of "B.18 LEI eligibility" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.95',
                row: 95,
                label: 'B.19 Home member state',
                type: 'enumeration',
                qname: 'mica:AssetreferencedTokenHomeMemberState',
                required: true,
                description:
                  'Home Member State as defined in Article 3(1), point (33), of Regulation (EU) 2023/1114',
                requirement:
                  'The value of "B.19 Home member state" must be provided.',
                optionSet: 'HomeMemberState',
              },
              {
                id: 'art.96',
                row: 96,
                label: 'B.20 Host member states #1',
                type: 'enumerationSet',
                qname: 'mica:AssetreferencedTokenHostMemberStates',
                required: false,
                description:
                  'Host Member State as defined in Article 3(1), point (34), of Regulation (EU) 2023/1114',
                optionSet: 'HostMemberState',
              },
            ],
          },
        ],
      },
      {
        id: 'partC',
        label:
          'Part C - Information about offer to public of asset-referenced token or its admission to trading',
        shortLabel: 'Part C',
        description: 'Public offer or admission to trading',
        groups: [
          {
            fields: [
              {
                id: 'art.99',
                row: 99,
                label: 'C.1 Public offering or admission to trading',
                type: 'enumeration',
                qname:
                  'mica:PublicOfferingOrAdmissionToTradingForAssetreferencedToken',
                required: true,
                description:
                  'Indication as to whether the crypto-asset white paper concerns an offer to the public of the asset-referenced token or its admission to trading',
                requirement:
                  'The value of "C.1 Public offering or admission to trading" must be provided.',
                optionSet: 'AdmissionOffer',
              },
            ],
          },
          {
            title: 'C.2 Fundraising target',
            fields: [
              {
                id: 'art.101',
                row: 101,
                label: 'Target expressed in currency',
                type: 'monetary',
                qname:
                  'mica:FundraisingTargetForAssetreferencedTokenExpressedInCurrency',
                required: false,
                optionSet: 'CurrencyCode',
                defaultUnit: 'EUR',
                unitRef: 'iso4217:EUR',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.102',
                row: 102,
                label: 'Target expressed in units',
                type: 'decimal',
                qname:
                  'mica:FundraisingTargetForAssetreferencedTokenExpressedInUnits',
                required: false,
                unitRef: 'xbrli:pure',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.103',
                row: 103,
                label: 'Target expressed in digital token identifier',
                type: 'text',
                qname:
                  'mica:FundraisingTargetForAssetreferencedTokenExpressedInUnitsDigitalTokenIdentifier',
                required: false,
              },
            ],
          },
          {
            title: 'C.3 Minimum subscription goals',
            fields: [
              {
                id: 'art.105',
                row: 105,
                label: 'Goals expressed in currency',
                type: 'monetary',
                qname:
                  'mica:MinimumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInCurrency',
                required: false,
                optionSet: 'CurrencyCode',
                defaultUnit: 'EUR',
                unitRef: 'iso4217:EUR',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.106',
                row: 106,
                label: 'Goals expressed in units',
                type: 'decimal',
                qname:
                  'mica:MinimumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInUnits',
                required: false,
                unitRef: 'xbrli:pure',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.107',
                row: 107,
                label: 'Goals expressed in digital token identifier',
                type: 'text',
                qname:
                  'mica:MinimumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInUnitsDigitalTokenIdentifier',
                required: false,
              },
            ],
          },
          {
            title: 'C.4 Maximum subscription goals',
            fields: [
              {
                id: 'art.109',
                row: 109,
                label: 'Goals expressed in currency',
                type: 'monetary',
                qname:
                  'mica:MaximumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInCurrency',
                required: false,
                optionSet: 'CurrencyCode',
                defaultUnit: 'EUR',
                unitRef: 'iso4217:EUR',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.110',
                row: 110,
                label: 'Goals expressed in units',
                type: 'decimal',
                qname:
                  'mica:MaximumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInUnits',
                required: false,
                unitRef: 'xbrli:pure',
                decimals: 'INF',
                scale: '0',
              },
              {
                id: 'art.111',
                row: 111,
                label: 'Goals expressed in digital token identifier',
                type: 'text',
                qname:
                  'mica:MaximumSubscriptionGoalsForAssetReferencedTokenOfferExpressedInUnitsDigitalTokenIdentifier',
                required: false,
              },
              {
                id: 'art.112',
                row: 112,
                label: 'C.5 Oversubscription acceptance',
                type: 'boolean',
                qname:
                  'mica:OversubscriptionAcceptanceForAssetreferencedTokenIndicator',
                required: false,
                description:
                  'Indication whether oversubscriptions are accepted',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.5 Oversubscription acceptance" must be provided with a fact value.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.113',
                row: 113,
                label: 'C.6 Oversubscription allocation',
                type: 'text',
                qname:
                  'mica:OversubscriptionAllocationForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where oversubscriptions are accepted, description of how they are allocated',
                requirement:
                  'If "C.5 Oversubscription acceptance" is set to true, then "C.6 Oversubscription allocation" must be provided with a fact value.',
              },
              {
                id: 'art.114',
                row: 114,
                label: 'C.7 Token offering or trading quantity',
                type: 'integer',
                qname: 'mica:AssetreferencedTokenOfferingOrTradingQuantity',
                required: false,
                description:
                  'Where applicable, the total number of units of the asset-referenced token to be offered or admitted to trading',
                unitRef: 'xbrli:pure',
                decimals: '0',
                scale: '0',
              },
              {
                id: 'art.115',
                row: 115,
                label: 'C.8 Targeted holders',
                type: 'enumeration',
                qname: 'mica:TargetedHoldersForAssetreferencedToken',
                required: false,
                description:
                  'Indication of the prospective holders targeted by the offer to the public of the asset-referenced token or admission of such asset-referenced token to trading',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.8 Targeted holders" must be provided with a fact value.',
                optionSet: 'TargetedHolder',
              },
              {
                id: 'art.116',
                row: 116,
                label: 'C.9 Holders restrictions',
                type: 'text',
                qname:
                  'mica:HoldersRestrictionsForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Indication of any restriction as regards the type of holders for the asset-referenced token',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.9 Holder restrictions" must be provided with a fact value.',
              },
              {
                id: 'art.117',
                row: 117,
                label: 'C.10 Reimbursement notice',
                type: 'booleanTrue',
                qname: 'mica:ReimbursementNoticeForAssetreferencedTokenOffer',
                required: false,
                description:
                  '‘Purchasers participating in the offer to the public of this asset-referenced token will be able to be reimbursed if the minimum target subscription goal is not reached at the end of the offer to the public, if they exercise the right to withdrawal provided for in Article 13 of Regulation (EU) 2023/1114 of the European Parliament and of the Council or if the offer is cancelled’',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.10 Reimbursement notice" must be provided with a fact value.',
                fixedValue:
                  'Purchasers participating in the offer to the public of this asset-referenced token will be able to be reimbursed if the minimum target subscription goal is not reached at the end of the offer to the public, if they exercise the right to withdrawal provided for in Article 13 of Regulation (EU) 2023/1114 of the European Parliament and of the Council or if the offer is cancelled',
                unitRef: 'true',
              },
              {
                id: 'art.118',
                row: 118,
                label: 'C.11 Refund timeline',
                type: 'text',
                qname:
                  'mica:RefundTimelineForAssetreferencedTokenOfferExplanatory',
                required: false,
                description:
                  'Expected timeline of when such refunds will be completed',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.11 Refund timeline" must be provided with a fact value.',
              },
              {
                id: 'art.119',
                row: 119,
                label: 'C.12 Explicit consequences',
                type: 'textBlock',
                qname: 'mica:InformationAboutOfExplicitConsequencesExplanatory',
                required: false,
                description:
                  'Description of the consequences of exceeding a maximum target subscription goal',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.12 Explicit consequences" must be provided with a fact value.',
              },
              {
                id: 'art.120',
                row: 120,
                label: 'C.13 Offer phases',
                type: 'textBlock',
                qname: 'mica:InformationAboutOfferPhasesExplanatory',
                required: false,
                description:
                  'Information about the various phases of the offer to the public of the asset-referenced token',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.13 Offer phases" should be provided with a fact value.',
              },
              {
                id: 'art.121',
                row: 121,
                label: 'C.14 Early purchase discount',
                type: 'textBlock',
                qname:
                  'mica:DisclosureOfEarlyPurchaseDiscountForAssetreferencedTokenOfferExplanatory',
                required: false,
                description:
                  'Information on discounted purchase price for early purchasers of the asset-referenced token (pre-public sales) and in the case of discounted purchase price for some purchasers, an explanation as to why the purchase prices may be different and a description of the impact on the other investors',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.14 Early purchase discount" should be provided with a fact value.',
              },
              {
                id: 'art.122',
                row: 122,
                label: 'C.15 Time-limited offer',
                type: 'boolean',
                qname:
                  'mica:TimelimitedOfferForAssetreferencedTokenOfferIndicator',
                required: false,
                description: 'Indication whether the offer is time-limited',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.15 Time-limited offer" should be provided with a fact value.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.123',
                row: 123,
                label: 'C.16 Subscription period beginning',
                type: 'date',
                qname:
                  'mica:SubscriptionPeriodBeginningForAssetreferencedTokenOffer',
                required: false,
                description:
                  'For time-limited offers, the beginning of the subscription period during which the offer to the public is open',
                requirement:
                  'If "C.15 Time-limited offer" is set to true, then "C.16 Subscription period start" should be provided with a fact value.',
              },
              {
                id: 'art.124',
                row: 124,
                label: 'C.17 Subscription period end',
                type: 'date',
                qname: 'mica:SubscriptionPeriodEndForAssetreferencedTokenOffer',
                required: false,
                description:
                  'For time-limited offers, the end of the subscription period during which the offer to the public is open',
                requirement:
                  'If "C.15 Time-limited offer" is set to true, then "C.17 Subscription period end" should be provided with a fact value.\nThe "C.17 Subscription period end" should be greater than the "C.16 Subscription period beginning"',
              },
              {
                id: 'art.125',
                row: 125,
                label: 'C.18 Token purchase or redemption payment',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutAssetreferencedTokenPurchaseOrRedemptionPaymentExplanatory',
                required: false,
                description:
                  'Methods of payment to purchase and to redeem the asset-referenced token offered',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.18 Token purchase or redemption payment" must be provided with a fact value.',
              },
              {
                id: 'art.126',
                row: 126,
                label: 'C.19 Token transfer',
                type: 'text',
                qname: 'mica:AssetreferencedTokenTransferExplanatory',
                required: false,
                description:
                  'Information on the method and time schedule of transferring the purchased asset-referenced token to the holders',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.19 Token transfer" must be provided with a fact value.',
              },
              {
                id: 'art.127',
                row: 127,
                label: 'C.20 Purchasers technical requirements',
                type: 'textBlock',
                qname:
                  'mica:AssetreferencedTokenPurchasersTechnicalRequirementsExplanatory',
                required: false,
                description:
                  'Information about technical requirements that the purchaser is required to fulfil to hold the asset-referenced token',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.20 Purchasers technical requirements" must be provided with a fact value.',
              },
            ],
          },
          {
            title: 'Crypto-asset services provider characteristics',
            fields: [
              {
                id: 'art.129',
                row: 129,
                label: 'C.21 CASP name',
                type: 'text',
                qname:
                  'mica:NameOfOtherTokenServiceProviderForAssetreferencedToken',
                required: false,
                description:
                  'Where applicable, the name of the crypto-asset service provider in charge of the placing of asset-referenced tokens',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.21 CASP name" must be provided with a fact value.',
              },
              {
                id: 'art.130',
                row: 130,
                label: 'C.22 CASP identifier',
                type: 'lei',
                qname:
                  'mica:OtherTokenServiceProviderIdentifierForAssetreferencedToken',
                required: false,
                description:
                  'The legal entity identifier of the crypto-asset service provider in charge of the placing of asset-referenced tokens',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.22 CASP identifier" must be provided with a fact value.',
              },
              {
                id: 'art.131',
                row: 131,
                label: 'C.23 Placement form',
                type: 'enumeration',
                qname: 'mica:PlacementFormForAssetreferencedToken',
                required: false,
                description:
                  'Where applicable, the form of such placement (with or without a firm commitment basis)',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'OTPC\' value, then "C.23 Placement form" must be provided with a fact value.',
                optionSet: 'PlacementForm',
              },
            ],
          },
          {
            title: "Trading platform's characteristics",
            fields: [
              {
                id: 'art.133',
                row: 133,
                label: 'C.24 Trading platforms name',
                type: 'text',
                qname: 'mica:TradingPlatformsNameForAssetreferencedToken',
                required: false,
                description:
                  'Where applicable, the name of the trading platforms for crypto-assets where admission to trading is sought',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.24 Trading platforms name" must be provided with a fact value.',
              },
              {
                id: 'art.134',
                row: 134,
                label: 'C.25 Trading platforms market identifier code (MIC)',
                type: 'text',
                qname:
                  'mica:TradingPlatformsIdentifierCodeForAssetreferencedToken',
                required: false,
                description:
                  'Segment MIC for the trading platform operated by the CASP, where available, otherwise operating MIC.',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.25 Trading platforms identifier code (MIC)" must be provided with a fact value.',
              },
              {
                id: 'art.135',
                row: 135,
                label: 'C.26 Trading platforms access',
                type: 'text',
                qname:
                  'mica:TradingPlatformsAccessForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where applicable, information about how investors can access such trading platforms',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.26 Trading platforms platforms access" should be provided with a fact value.',
              },
              {
                id: 'art.136',
                row: 136,
                label: 'C.27 Involved costs',
                type: 'text',
                qname: 'mica:InvolvedCostsForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where applicable, information about the costs involved for accessing the trading platform for investors',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.27 Involved costs" should be provided with a fact value.',
              },
              {
                id: 'art.137',
                row: 137,
                label: 'C.28 Offer expenses',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfOfferexpensesForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Expenses related to the offer to the public of the asset-referenced token, in an official currency or any other crypto-assets. If more than one type of expense, expenses should be presented in a tabular format.',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.28 Offer expenses" must be provided with a fact value.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.138',
                row: 138,
                label: 'C.29 Conflicts of interest',
                type: 'text',
                qname:
                  'mica:InformationAboutPotentialConflictsOfInterestForAssetreferencedTokenOfferExplanatory',
                required: false,
                description:
                  'Potential conflicts of interest of the persons involved in the offer to the public or admission to trading, arising in relation to the offer or admission to trading',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.29 Conflicts of interest" must be provided with a fact value.',
              },
              {
                id: 'art.139',
                row: 139,
                label: 'C.30 Applicable law',
                type: 'textBlock',
                qname:
                  'mica:ApplicableLawForAssetreferencedTokenOfferExplanatory',
                required: false,
                description:
                  'The law applicable to the offer to the public of the asset-referenced token',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.30 Applicable law" must be provided with a fact value.',
              },
              {
                id: 'art.140',
                row: 140,
                label: 'C.31 Competent court',
                type: 'textBlock',
                qname:
                  'mica:CompetentCourtForAssetreferencedTokenOfferExplanatory',
                required: false,
                description: 'Competent court',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.31 Competent court" must be provided with a fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partD',
        label:
          'Part D - Information on the rights and obligations attached to the asset-referenced token',
        shortLabel: 'Part D',
        description:
          'Rights, obligations, redemption and protection arrangements',
        groups: [
          {
            fields: [
              {
                id: 'art.142',
                row: 142,
                label: 'D.1 Token functionalities',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfAssetreferencedTokenFunctionalitiesExplanatory',
                required: true,
                description:
                  'A description of the functionality of the asset-referenced token being offered or admitted to trading',
                requirement:
                  'The value of "D.1 Token functionalities" must be provided.',
              },
              {
                id: 'art.143',
                row: 143,
                label: 'D.2 Planned functional use',
                type: 'date',
                qname: 'mica:PlannedFunctionalUse',
                required: true,
                description:
                  'Information about when the functionalities are planned to apply',
                requirement:
                  'The value of "D.2 Planned functional use" must be provided.',
              },
              {
                id: 'art.144',
                row: 144,
                label: 'D.3 Purchaser rights and obligations',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutPurchasersRightsAndObligationsExplanatory',
                required: true,
                description:
                  'A description of the rights and obligations, if any, of the purchaser',
                requirement:
                  'The value of "D.3 Purchases rights and obligations" must be provided.',
              },
              {
                id: 'art.145',
                row: 145,
                label: 'D.4 Rights exercise procedure',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutRightsExerciseProcedureExplanatory',
                required: true,
                description:
                  'A description of the procedure and conditions for the exercise of those rights',
                requirement:
                  'The value of "D.4 Rights exercise procedure" must be provided.',
              },
              {
                id: 'art.146',
                row: 146,
                label:
                  'D.5 Conditions for modifications of rights and obligations',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutRightsAndObligationsModificationConditionsExplanatory',
                required: true,
                description:
                  'A description of the conditions under which the rights and obligations may be modified',
                requirement:
                  'The value of "D.5 Conditions for modifications of rights and obligations" must be provided.',
              },
              {
                id: 'art.147',
                row: 147,
                label: 'D.6 Future public offers',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutFuturePublicOffersForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where applicable, information on the future offers to the public of the asset-referenced token by the issuer',
              },
              {
                id: 'art.148',
                row: 148,
                label: 'D.7 Issuer retained units',
                type: 'integer',
                qname: 'mica:IssuerRetainedUnits',
                required: false,
                description:
                  'Where applicable, information on the number of units of the asset-referenced token retained by the issuer itself',
                unitRef: 'xbrli:pure',
                decimals: '0',
                scale: '0',
              },
              {
                id: 'art.149',
                row: 149,
                label: 'D.8 Non-trading request',
                type: 'boolean',
                qname:
                  'mica:NontradingRequestIndicatorRelatedToAssetreferencedToken',
                required: true,
                description:
                  'Indication as to whether an admission to trading is sought',
                requirement:
                  'The value of "D.8 Non-trading request" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.150',
                row: 150,
                label: 'D.9 Token purchase or sale modalities',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenPurchaseOrSaleModalitiesExplanatory',
                required: false,
                description:
                  'Where an admission to trading is not sought, information on how and where the asset-referenced token can be purchased or sold after the offer to the public',
                requirement:
                  'If "D.8 Non-trading request" is set to false, then "D.9 Token purchase or sale modalities" must be provided with a fact value.',
              },
              {
                id: 'art.151',
                row: 151,
                label: 'D.10 Token transfer restrictions',
                type: 'text',
                qname:
                  'mica:AssetreferencedTokenTransferRestrictionsExplanatory',
                required: true,
                description:
                  'Any restrictions on the transferability of the asset-referenced token that is being offered or admitted to trading',
                requirement:
                  'The value of "D.10 Token transfer restrictions" must be provided.',
              },
              {
                id: 'art.152',
                row: 152,
                label: 'D.11 Supply adjustment protocols',
                type: 'boolean',
                qname:
                  'mica:SupplyAdjustmentProtocolsIndicatorForAssetReferencedToken',
                required: true,
                description:
                  'Indication as to whether the asset-referenced token has protocols for the increase or decrease of their supply in response to changes in demand',
                requirement:
                  'The value of "D.11 Supply adjustment protocols" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.153',
                row: 153,
                label: 'D.12 Supply adjustment mechanisms',
                type: 'text',
                qname:
                  'mica:SupplyAdjustmentMechanismsForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Where the asset-referenced token has protocols for the increase or decrease of their supply in response to changes in demand, a description of the functioning of such protocols',
                requirement:
                  'If "D.11 Supply adjustments protocols" is set to true, then "D.12 Supply adjustment mechanisms" must be provided with a fact value.',
              },
            ],
          },
          {
            title: 'Asset-referenced token schemes details',
            fields: [
              {
                id: 'art.155',
                row: 155,
                label: 'D.13 Token value protection schemes',
                type: 'boolean',
                qname:
                  'mica:AssetreferencedTokenValuesProtectionSchemesIndicator',
                required: true,
                description:
                  'Indication as to whether the asset-referenced token has a protection scheme protecting the value of the asset-referenced token',
                requirement:
                  'The value of "D.13 Token value protection schemes" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.156',
                row: 156,
                label: 'D.14 Token value protection schemes description',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfAssetreferencedTokenValuesProtectionSchemesExplanatory',
                required: false,
                description:
                  'Where yes in the field D.13, a description of the protection schemes protecting the value of the asset-referenced token',
                requirement:
                  'If "D.13 Token value protection schemes" is set to true, then "D.14 Token value protection schemes description" must be provided with a fact value.',
              },
              {
                id: 'art.157',
                row: 157,
                label: 'D.15 Compensation schemes',
                type: 'boolean',
                qname: 'mica:AssetreferencedTokenCompensationSchemesIndicator',
                required: true,
                description:
                  'Indication as to whether the asset-referenced token has a compensation scheme',
                requirement:
                  'The value of "D.15 Token compensation schemes" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.158',
                row: 158,
                label: 'D.16 Compensation schemes description',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfAssetreferencedTokenCompensationSchemesExplanatory',
                required: false,
                description:
                  'Where yes in the field D.15, a description of compensation schemes',
                requirement:
                  'If "D.15 Compensation schemes" is set to true, then "D.16 Compensation schemes description" must be provided with a fact value.',
              },
              {
                id: 'art.159',
                row: 159,
                label: 'D.17 Nature and enforceability of rights',
                type: 'textBlock',
                qname: 'mica:NatureAndEnforceabilityOfRightsExplanatory',
                required: true,
                description:
                  'Information on the nature and enforceability of rights, including permanent rights of redemption and any claims that holders and any legal or natural person as referred to in Article 39(2) of Regulation (EU) 2023/1114, may have against the issuer, including information on how such rights will be treated in the case of insolvency procedures and whether different rights are allocated to different holders and the non-discriminatory reasons for such different treatment',
                requirement:
                  'The value of "D.17 Nature and enforceability of rights" must be provided.',
              },
              {
                id: 'art.160',
                row: 160,
                label: 'D.18 Referenced assets description',
                type: 'textBlock',
                qname: 'mica:ReferencedAssetsDescriptionExplanatory',
                required: true,
                description:
                  'Detailed description of the claim that the asset-referenced token represents for holders, including a description of each referenced asset including the ISIN code where available and specified proportions of each of those assets',
                requirement:
                  'The value of "D.18 Referenced assets description" must be provided.',
              },
              {
                id: 'art.161',
                row: 161,
                label: 'D.19 Referenced assets proportions',
                type: 'text',
                qname: 'mica:ReferencedAssetsProportionsExplanatory',
                required: true,
                description:
                  'Description of the amount of the claim and the reserve of asset',
                requirement:
                  'The value of "D.19 Referenced assets proportions" must be provided.',
              },
              {
                id: 'art.162',
                row: 162,
                label: 'D.20 Value-claim-reserve interrelation',
                type: 'text',
                qname: 'mica:ValueclaimreserveInterrelationExplanatory',
                required: true,
                description:
                  'Relation between the value of the referenced assets and the amount of the claim and the reserve of assets',
                requirement:
                  'The value of "D.20 Value-claim-reserve interrelation" must be provided.',
              },
              {
                id: 'art.163',
                row: 163,
                label: 'D.21 Transparent claim valuation',
                type: 'text',
                qname: 'mica:TransparentClaimValuationExplanatory',
                required: true,
                description:
                  'Description how a fair and transparent valuation of components of the claim is undertaken, which identifies, where relevant, independent parties',
                requirement:
                  'The value of "D.21 Transparent claim valuation" must be provided.',
              },
              {
                id: 'art.164',
                row: 164,
                label:
                  'D.22 Other details about the claim the asset referenced token represents over referenced assets',
                type: 'textBlock',
                qname:
                  'mica:OtherDetailsAboutClaimAssetReferencedTokenRepresentsOverReferencedAssetsExplanatory',
                required: false,
                description:
                  'Additional details describing the claim that the asset-referenced token represents for the holders',
              },
              {
                id: 'art.165',
                row: 165,
                label: 'D.23 Liquidity arrangements',
                type: 'text',
                qname: 'mica:InformationAboutLiquidityArrangementsExplanatory',
                required: false,
                description:
                  'Where applicable, information on the arrangements put in place by the issuer to ensure the liquidity of the asset-referenced token',
                requirement:
                  'If "D.23 Liquidity arrangements" is provided with fact value, "D.24 Liquidity providers" must also be provided with fact value.',
              },
              {
                id: 'art.166',
                row: 166,
                label: 'D.24 Liquidity providers',
                type: 'text',
                qname: 'mica:InformationAboutLiquidityProvidersExplanatory',
                required: false,
                description:
                  'Where applicable, the name of the entities in charge of ensuring liquidity',
              },
              {
                id: 'art.167',
                row: 167,
                label: 'D.25 Complaint submission contact',
                type: 'text',
                qname: 'mica:ComplaintSubmissionContactForAssetreferencedToken',
                required: true,
                description: 'Contact details for submitting complaints',
                requirement:
                  'The value of "D.25 Complaint submission contact" must be provided.',
              },
              {
                id: 'art.168',
                row: 168,
                label: 'D.26 Complaints handling procedures',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutComplaintsHandlingProceduresForAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'Description of the complaints-handling procedures',
                requirement:
                  'The value of "D.26 Complaints handling procedures" must be provided.',
              },
              {
                id: 'art.169',
                row: 169,
                label: 'D.27 Dispute resolution mechanism',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutDisputeResolutionMechanismForAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'Description of any dispute resolution mechanism or redress procedure established by the issuer of the asset-referenced token',
                requirement:
                  'The value of "D.27 Dispute resolution mechanism" must be provided.',
              },
              {
                id: 'art.170',
                row: 170,
                label: 'D.28 Holder rights in default or insolvency',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutHolderRightsInDefaultOrInsolvencyExplanatory',
                required: true,
                description:
                  'A description of the rights of the holders when the issuer is not able to fulfil its obligations, including in insolvency',
                requirement:
                  'The value of "D.28 Holder rights in default or insolvency" must be provided.',
              },
              {
                id: 'art.171',
                row: 171,
                label: 'D.29 Rights in recovery plan implementation',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutRightsInRecoveryPlanImplementationExplanatory',
                required: true,
                description:
                  'A description of the rights in the context of the implementation of the recovery plan',
                requirement:
                  'The value of "D.29 Rights in recovery plan implementation" must be provided.',
              },
              {
                id: 'art.172',
                row: 172,
                label: 'D.30 Rights in redemption plan implementation',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutRightsInRedemptionPlanImplementationExplanatory',
                required: true,
                description:
                  'A description of the rights in the context of the implementation of the redemption plan',
                requirement:
                  'The value of "D.30 Rights in redemption plan implementation" must be provided.',
              },
              {
                id: 'art.173',
                row: 173,
                label: 'D.31 Redemption form',
                type: 'textBlock',
                qname: 'mica:InformationAboutRedemptionFormExplanatory',
                required: true,
                description:
                  'Detailed information on how the asset-referenced token is redeemed',
                requirement:
                  'The value of "D.31 Redemption form" must be provided.',
              },
              {
                id: 'art.174',
                row: 174,
                label: 'D.32 Redemption form options',
                type: 'boolean',
                qname: 'mica:RedemptionFormOptionsIndicator',
                required: true,
                description:
                  'Indication whether the holder will be able to choose the form of redemption',
                requirement:
                  'The value of "D.32 Redemption form options" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.175',
                row: 175,
                label: 'D.33 Transference form options',
                type: 'boolean',
                qname: 'mica:TransferenceFormOptionsIndicator',
                required: true,
                description:
                  'Indication as to whether the holder will be able to choose the form of transference',
                requirement:
                  'The value of "D.33 Transference form options" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.176',
                row: 176,
                label: 'D.34 Form of transference',
                type: 'text',
                qname: 'mica:InformationAboutFormOfTransferenceExplanatory',
                required: false,
                description: 'Form of transference',
                requirement:
                  'If "D.33 Transference form options" is set to true, then "D.34 Form of transference" must be provided with a fact value.',
              },
              {
                id: 'art.177',
                row: 177,
                label: 'D.35 Redemption currency',
                type: 'enumeration',
                qname: 'mica:RedemptionCurrency',
                required: true,
                description: 'The official currency of redemption',
                requirement:
                  'The value of "D.35 Redemption currency" must be provided.',
                optionSet: 'Currency',
              },
              {
                id: 'art.178',
                row: 178,
                label: 'D.36 Applicable law',
                type: 'textBlock',
                qname: 'mica:ApplicableLawForAssetreferencedTokenExplanatory',
                required: true,
                description: 'The law applicable to the asset-referenced token',
                requirement:
                  'The value of "D.36 Applicable law" must be provided.',
              },
              {
                id: 'art.179',
                row: 179,
                label: 'D.37 Competent court',
                type: 'textBlock',
                qname: 'mica:CompetentCourtForAssetreferencedTokenExplanatory',
                required: true,
                description: 'Competent court',
                requirement:
                  'The value of "D.37 Competent court" must be provided.',
              },
            ],
          },
        ],
      },
      {
        id: 'partE',
        label: 'Part E - Information on the underlying technology',
        shortLabel: 'Part E',
        description: 'Underlying technology and audit information',
        groups: [
          {
            fields: [
              {
                id: 'art.181',
                row: 181,
                label: 'E.1 Distributed ledger technology',
                type: 'text',
                qname:
                  'mica:DistributedLedgerTechnologyForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Fill in the field only if a DTI is not provided in field B.15\nInformation on the distributed ledger technology',
                requirement:
                  'If "B.15 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "E.1 Distributed ledger technology" must be reported.',
              },
              {
                id: 'art.182',
                row: 182,
                label: 'E.2 Protocols and technical standards',
                type: 'textBlock',
                qname:
                  'mica:ProtocolsAndTechnicalStandardsForAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'Information on the protocols and technical standards used, allowing for the holding, storing and transfer of the asset-referenced token',
                requirement:
                  'The value of "E.2 Protocols and technical standards" must be provided.',
              },
              {
                id: 'art.183',
                row: 183,
                label: 'E.3 Technology used',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutTechnologyUsedForAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'Other information on the technology used allowing for the holding, storing and transfer of asset-referenced tokens, if relevant',
                requirement:
                  'The value of "E.3 Technology used" must be provided.',
              },
              {
                id: 'art.184',
                row: 184,
                label: 'E.4 Consensus mechanism',
                type: 'text',
                qname:
                  'mica:ConsensusMechanismForAssetreferencedTokenExplanatory',
                required: false,
                description: 'The consensus mechanism, where applicable',
              },
              {
                id: 'art.185',
                row: 185,
                label: 'E.5 Incentive mechanisms and applicable fees',
                type: 'text',
                qname:
                  'mica:IncentiveMechanismsAndApplicableFeesForAssetreferencedTokenExplanatory',
                required: true,
                description:
                  'Incentive mechanisms to secure transactions and any fees applicable',
                requirement:
                  'The value of "E.5 Incentive mechanisms and applicable fees" must be provided.',
              },
              {
                id: 'art.186',
                row: 186,
                label: 'E.6 Use of distributed ledger technology',
                type: 'boolean',
                qname:
                  'mica:UseOfDistributedLedgerTechnologyForAssetreferencedTokenIndicator',
                required: true,
                description:
                  'Indication as to whether the asset-referenced tokens are issued, transferred and stored using distributed ledger technology that is operated by the issuer or a third-party acting on the issuer’s behalf',
                requirement:
                  'The value of "E.6 Use of distributed ledger technology" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.187',
                row: 187,
                label: 'E.7 DLT functionality description',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfDLTFunctionalityForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'If the DLT is operated by the issuer or a third party acting on the issuer’s behalf, a detailed description of the functioning of such distributed ledger technology',
                requirement:
                  'If "E.6 Use of distributed ledger technology" is set to true, then "E.7 DLT functionality description" must be provided with a fact value.',
              },
            ],
          },
          {
            title: "Asset-referenced token's audit details",
            fields: [
              {
                id: 'art.189',
                row: 189,
                label: 'E.8 Audit',
                type: 'boolean',
                qname: 'mica:AuditIndicatorForAssetreferencedToken',
                required: true,
                description:
                  'Indication as to whether an audit of the technology used was conducted',
                requirement: 'The value of "E.8 Audit" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.190',
                row: 190,
                label: 'E.9 Audit outcome',
                type: 'textBlock',
                qname: 'mica:AuditOutcomeForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'If an audit was conducted, information on the outcome of the audit of the technology used',
                requirement:
                  'If "E.8 Audit" is set to true, then "E.9 Audit outcome" must be provided with a fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partF',
        label: 'Part F - Information on the risks',
        shortLabel: 'Part F',
        description: 'Risk disclosures and mitigation measures',
        groups: [
          {
            fields: [
              {
                id: 'art.192',
                row: 192,
                label: 'F.1 Risks related to asset reserve',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfRisksRelatedToAssetReserveExplanatory',
                required: true,
                description:
                  'The risks related to the reserve of assets, when the issuer is not able to fulfil its obligations',
                requirement:
                  'The value of "F.1 Risks related to asset reserve" must be provided.',
              },
              {
                id: 'art.193',
                row: 193,
                label: 'F.2 Issuer-related risks',
                type: 'textBlock',
                qname: 'mica:DescriptionOfIssuerrelatedRisksExplanatory',
                required: true,
                description:
                  'A description of the risks associated with the issuer of the asset-referenced token',
                requirement:
                  'The value of "F.2 Issuer-related risks" must be provided.',
              },
              {
                id: 'art.194',
                row: 194,
                label: 'F.3 Offer-related risks',
                type: 'textBlock',
                qname: 'mica:DescriptionOfOfferrelatedRisksExplanatory',
                required: true,
                description:
                  'A description of the risks associated with the offer to the public of the asset-referenced token or its admission to trading',
                requirement:
                  'The value of "F.3 Offer-related risks" must be provided.',
              },
              {
                id: 'art.195',
                row: 195,
                label: 'F.4 Token-related risks',
                type: 'textBlock',
                qname: 'mica:DescriptionOfTokenrelatedRisksExplanatory',
                required: true,
                description:
                  'Description of the risks associated with the asset-referenced token, in particular with regard to the asset referenced',
                requirement:
                  'The value of "F.4 Token-related risks" must be provided.',
              },
              {
                id: 'art.196',
                row: 196,
                label:
                  'F.5 Risks related to operationalisation of the asset-referenced token project',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfRisksRelatedToOperationalisationOfAssetreferencedTokenProjectExplanatory',
                required: true,
                description:
                  'A description of the risks associated with the operationalisation of the asset-referenced token project',
                requirement:
                  'The value of "F.5 Risks related to operationalisation of asset-referenced token project" must be provided.',
              },
              {
                id: 'art.197',
                row: 197,
                label: 'F.6 Technology-related risks',
                type: 'textBlock',
                qname: 'mica:DescriptionOfTechnologyrelatedRisksExplanatory',
                required: true,
                description:
                  'Description of the risks associated with the technology used',
                requirement:
                  'The value of "F.6 Technology-related risks" must be provided.',
              },
              {
                id: 'art.198',
                row: 198,
                label: 'F.7 Mitigation measures',
                type: 'text',
                qname:
                  'mica:MitigationMeasuresForTechnologyRiskForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Mitigation measures of the risks associated with the technology used, if any',
              },
            ],
          },
        ],
      },
      {
        id: 'partG',
        label: 'Part G - Information on the reserve of assets',
        shortLabel: 'Part G',
        description: 'Reserve assets, custody and value-alignment mechanisms',
        groups: [
          {
            fields: [
              {
                id: 'art.200',
                row: 200,
                label: 'G.1 Value alignment mechanism',
                type: 'textBlock',
                qname: 'mica:ValueAlignmentMechanismExplanatory',
                required: true,
                description:
                  'Detailed description of the mechanism aimed at aligning the value of the reserve of assets with the claim associated with the asset-referenced token, including legal and technical aspects',
                requirement:
                  'The value of "G.1 Value alignment mechanism" must be provided.',
              },
              {
                id: 'art.201',
                row: 201,
                label: 'G.2 Asset reserve description',
                type: 'textBlock',
                qname: 'mica:AssetReserveDescriptionExplanatory',
                required: true,
                description:
                  'Detailed description of the reserve of assets and their composition',
                requirement:
                  'The value of "G.2 Asset reserve description" must be provided.',
              },
              {
                id: 'art.202',
                row: 202,
                label: 'G.3 Token issuance and redemption mechanisms',
                type: 'textBlock',
                qname: 'mica:TokenIssuanceAndRedemptionMechanismsExplanatory',
                required: true,
                description:
                  'A description of the mechanisms through which asset-referenced tokens are issued and redeemed',
                requirement:
                  'The value of "G.3 Token issuance and redemption mechanisms" must be provided.',
              },
              {
                id: 'art.203',
                row: 203,
                label: 'G.4 Investment of reserve of assets',
                type: 'boolean',
                qname: 'mica:InvestmentOfReserveOfAssetsIndicator',
                required: true,
                description:
                  'Information on whether a part of the reserve assets are invested',
                requirement:
                  'The value of "G.4 Investment of reserve of assets" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'art.204',
                row: 204,
                label: 'G.5 Reserve asset investment policy',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfReserveAssetInvestmentPolicyExplanatory',
                required: false,
                description:
                  'If a part of the reserve assets are invested, a description of the investment policy for the reserve assets',
                requirement:
                  'If "G.4 Investment of reserve of assets" is set to true, then "G.5 Reserve asset investment policy" must be provided with a fact value.',
              },
              {
                id: 'art.205',
                row: 205,
                label: 'G.6 Reserve asset custody arrangements',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfReserveAssetCustodyArrangementsExplanatory',
                required: true,
                description:
                  'Description of the custody arrangements for the reserve assets, including their segregation',
                requirement:
                  'The value of "G.6 Reserve asset custody arrangements" must be provided.',
              },
            ],
          },
          {
            title: 'Custodian service providers characteristics',
            fields: [
              {
                id: 'art.207',
                row: 207,
                label: 'G.7 Custodian service providers',
                type: 'textBlock',
                qname: 'mica:CustodianServiceProvidersExplanatory',
                required: true,
                description:
                  'Name of crypto-asset service providers providing custody and administration of crypto-assets on behalf of clients, credit institutions, or investment firms appointed as custodians of the reserve assets',
                requirement:
                  'The value of "G.7 Custodian service providers" must be provided.',
              },
              {
                id: 'art.208',
                row: 208,
                label: 'G.8 Custodian service providers',
                type: 'lei',
                qname: 'mica:CustodianServiceProvidersIdentification',
                required: true,
                description:
                  'LEI of the CASP providing custody and administration of crypto-assets on behalf of clients, credit institutions, or investment firms appointed as custodians of the reserve assets',
                requirement:
                  'The value of "G.8 Custodian service providers" must be provided.',
              },
            ],
          },
        ],
      },
      {
        id: 'partH',
        label:
          'Part H - Information on the sustainability indicators in relation to adverse impact on the climate and other environment-related adverse impacts',
        shortLabel: 'Part H',
        description: 'Environmental and sustainability indicators',
        groups: [
          {
            fields: [
              {
                id: 'art.210',
                row: 210,
                label:
                  'H.1 Adverse impacts on climate and other environment-related adverse impacts',
                type: 'textBlock',
                qname:
                  'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForAssetreferencedTokenExplanatory',
                required: false,
                description:
                  'Include information referred to Commission Delegated Regulation establishing technical standards adopted pursuant to Article 6(12), fourth subparagraph, Article 19(11), fourth subparagraph, Article 51(15), fourth subparagraph, and Article 66(6), fourth subparagraph of Regulation (EU) 2023/1114 of the European Parliament and of the Council',
              },
            ],
          },
          {
            title: 'General information about adverse impacts',
            fields: [
              {
                id: 'art.213',
                row: 213,
                label: 'S.1 Name',
                type: 'text',
                qname: 'mica:Name',
                required: true,
                description:
                  'Name reported in Annex II to Commission Implementing Regulation (EU) 2024/2984 (1), Table 2, fields A.1, B.2 or C.1, Table 3, field A.1, or Table 4, or name of the crypto-asset service provider',
                requirement: 'The value of "S.1 Name" must be provided.',
              },
              {
                id: 'art.214',
                row: 214,
                label: 'S.2 Relevant legal entity identifier',
                type: 'text',
                qname: 'mica:RelevantLegalEntityIdentifier',
                required: true,
                description:
                  'Identifier referred to in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, fields A.6 or A.7, B.7 or B.8 or C.6 or C.7, Table 3, fields A.7 and A.8 or Table 4, fields A.7 and A.8 or identifier of the crypto-asset service provider referred to in Article 1 of Commission Delegated Regulation (EU) 2025/305 (2)',
                requirement:
                  'The value of "S.2 Relevant legal entity identifier" must be provided.',
              },
              {
                id: 'art.215',
                row: 215,
                label: 'S.3 Name of the crypto-asset',
                type: 'text',
                qname: 'mica:NameOfCryptoAssetSustainability',
                required: true,
                description:
                  'Name of the crypto-asset, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field D.2, Table 3, field B.1, or Table 4, field B.1 where relevant',
                requirement:
                  'The value of "S.3 "Name of crypto-asset" must be provided.',
              },
              {
                id: 'art.216',
                row: 216,
                label: 'S.4 Consensus mechanism',
                type: 'text',
                qname: 'mica:ConsensusMechanismSustainabilityExplanatory',
                required: true,
                description:
                  'The consensus mechanism, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field H.4, Table 3, field E.4, or Table 4, field E.5, where relevant, including the information referred to in Article 6(1), point (b), of this Regulation.',
                requirement:
                  'The value of "S.4 Consensus mechanism" must be provided.',
              },
              {
                id: 'art.217',
                row: 217,
                label: 'S.5 Incentive mechanisms and applicable fees',
                type: 'text',
                qname:
                  'mica:IncentiveMechanismsAndApplicableFeesSustainabilityExplanatory',
                required: true,
                description:
                  'Incentive mechanisms to secure transactions and any fees applicable, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field H.5, Table 3, field E.5 or Table 4, field E.6, where relevant.\nFor persons drawing up a crypto-asset white paper pursuant to Articles 6, 19 or 51 of Regulation (EU) 2023/1114, the information may be provided by including a cross-reference to the aforementioned fields.',
                requirement:
                  'The value of "S.5 Incentive mechanisms and applicable fees" must be provided.',
              },
              {
                id: 'art.218',
                row: 218,
                label:
                  'S.6 Beginning of period to which disclosed information relates',
                type: 'date',
                qname:
                  'mica:BeginningOfPeriodToWhichDisclosedInformationRelates',
                required: true,
                description:
                  'Start date of the period covered by the disclosed information',
                requirement:
                  'The value of "S.6 Beginning of period to which disclosure relates" must be provided.',
              },
              {
                id: 'art.219',
                row: 219,
                label:
                  'S.7 End of period to which disclosed information relates',
                type: 'date',
                qname: 'mica:EndOfPeriodToWhichDisclosedInformationRelates',
                required: true,
                description:
                  'End date of the period covered by the disclosed information',
                requirement:
                  'The value of "S.7 End of period to which disclosure relates" must be provided.',
              },
            ],
          },
          {
            title: 'Mandatory key indicator',
            fields: [
              {
                id: 'art.221',
                row: 221,
                label: 'S.8 Energy consumption',
                type: 'energy',
                qname: 'mica:EnergyConsumption',
                required: true,
                description:
                  'Total amount of energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in kilowatt-hours per calendar year',
                requirement:
                  'The value of "S.8 Energy consumption" must be provided.',
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'art.223',
                row: 223,
                label: 'S.9 Energy consumption sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfEnergyConsumptionSourcesAndMethodologiesExplanatory',
                required: true,
                description:
                  'Sources and methodologies used in relation to the information reported in field S.8',
                requirement:
                  'The value of "S.9 Energy consumption sources and methodologies" must be provided.',
              },
            ],
          },
          {
            title: 'Supplementary key indicators',
            fields: [
              {
                id: 'art.226',
                row: 226,
                label: 'S.10 Renewable energy consumption',
                type: 'percent',
                qname: 'mica:RenewableEnergyConsumptionPercentage',
                required: false,
                description:
                  'Share of energy from renewable sources, used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed as a percentage of the total amount of energy used per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'art.227',
                row: 227,
                label: 'S.11 Energy intensity',
                type: 'energy',
                qname: 'mica:EnergyIntensity',
                required: false,
                description:
                  'Average amount of energy used per validated transaction',
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
              {
                id: 'art.228',
                row: 228,
                label: 'S.12 Scope 1 DLT GHG emissions - controlled',
                type: 'ghgEmissions',
                qname: 'mica:Scope1DLTGHGEmissionsControlled',
                required: false,
                description:
                  'Scope 1 GHG emissions per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'art.229',
                row: 229,
                label: 'S.13 Scope 2 DLT GHG emissions - purchased',
                type: 'ghgEmissions',
                qname: 'mica:Scope2DLTGHGEmissionsPurchased',
                required: false,
                description:
                  'Scope 2 GHG emissions, expressed in tCO2e per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'art.230',
                row: 230,
                label: 'S.14 GHG intensity',
                type: 'ghgEmissions',
                qname: 'mica:GHGIntensity',
                required: false,
                description:
                  'Average GHG emissions (scope 1 and scope 2) per validated transaction',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'art.232',
                row: 232,
                label: 'S.15 Key energy sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfKeyEnergySourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.10 and S.11',
              },
              {
                id: 'art.233',
                row: 233,
                label: 'S.16 Key GHG sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfKeyGHGSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.12, S.13 and S.14',
              },
            ],
          },
          {
            title: 'Optional indicators',
            fields: [
              {
                id: 'art.236',
                row: 236,
                label: 'S. 17 Energy mix',
                type: 'percent',
                qname: 'mica:EnergyMixPercentage',
                required: false,
                description:
                  'Description of the relative contributions of each different primary energy source used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed as percentages',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
            ],
          },
          {
            title: 'S.18 Energy use reduction',
            fields: [
              {
                id: 'art.238',
                row: 238,
                label: 'Energy use reduction target (absolute value)',
                type: 'energy',
                qname: 'mica:EnergyUseReductionTargetAbsoluteValue',
                required: false,
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
              {
                id: 'art.239',
                row: 239,
                label: 'Energy use reduction target (percentage)',
                type: 'percent',
                qname: 'mica:EnergyUseReductionTargetPercentage',
                required: false,
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'art.240',
                row: 240,
                label: 'S.19 Carbon intensity (kgCO2e/kWh)',
                type: 'decimal',
                qname: 'mica:CarbonIntensity',
                required: false,
                description:
                  'Carbon intensity of the energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'xbrli:pure',
                decimals: 'INF',
                scale: 0,
              },
              {
                id: 'art.241',
                row: 241,
                label: 'S.20 Scope 3 DLT GHG emissions - value chain',
                type: 'ghgEmissions',
                qname: 'mica:Scope3DLTGHGEmissionsValueChain',
                required: false,
                description:
                  'Scope 3 GHG emissions for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'art.242',
                row: 242,
                label: 'S.21 GHG emissions reduction targets or commitments',
                type: 'textBlock',
                qname:
                  'mica:GHGEmissionsReductionTargetsOrCommitmentsExplanatory',
                required: false,
                description:
                  'GHG emissions reduction targets or commitments, expressed in terms of absolute or relative reduction in GHG emissions over one calendar year',
              },
              {
                id: 'art.243',
                row: 243,
                label:
                  'S.22 Generation of waste electrical and electronic equipment (WEEE)',
                type: 'mass',
                qname:
                  'mica:GenerationOfWasteElectricalAndElectronicEquipmentWEEE',
                required: false,
                description:
                  'Total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'art.244',
                row: 244,
                label: 'S.23 Non-recycled WEEE ratio',
                type: 'percent',
                qname: 'mica:NonrecycledWEEEratio',
                required: false,
                description:
                  'Share of the total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger, not recycled per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'art.245',
                row: 245,
                label: 'S.24 Generation of hazardous waste',
                type: 'mass',
                qname: 'mica:GenerationOfHazardousWaste',
                required: false,
                description:
                  'Total amount of hazardous waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'art.246',
                row: 246,
                label: 'S.25 Generation of waste (all types)',
                type: 'mass',
                qname: 'mica:GenerationOfWasteAllTypes',
                required: false,
                description:
                  'Total amount of waste generated by the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'art.247',
                row: 247,
                label: 'S.26 Non-recycled waste ratio (all types)',
                type: 'percent',
                qname: 'mica:NonrecycledWasteRatioAllTypes',
                required: false,
                description:
                  'Share of the total amount of waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger not recycled per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'art.248',
                row: 248,
                label: 'S.27 Waste intensity (all types)',
                type: 'mass',
                qname: 'mica:WasteIntensityAllTypes',
                required: false,
                description:
                  'Total amount of waste generated per transaction validated',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'art.249',
                row: 249,
                label:
                  'S.28 Waste reduction targets or commitments (all types)',
                type: 'textBlock',
                qname:
                  'mica:WasteReductionTargetsOrCommitmentsAllTypesExplanatory',
                required: false,
                description:
                  'Waste reduction targets or commitments, expressed in absolute or relative reduction in waste generation over one calendar year',
              },
              {
                id: 'art.250',
                row: 250,
                label: 'S.29 Impact of use of equipment on natural resources',
                type: 'textBlock',
                qname:
                  'mica:ImpactOfUseOfEquipmentOnNaturalResourcesExplanatory',
                required: false,
                description:
                  'Description of the impact on natural resources of the production, the use and the disposal of the devices of the DLT network nodes',
              },
              {
                id: 'art.251',
                row: 251,
                label:
                  'S.30 Natural resources use reduction targets or commitments',
                type: 'textBlock',
                qname:
                  'mica:NaturalResourcesUseReductionTargetsOrCommitmentsExplanatory',
                required: false,
                description:
                  'Natural resources use reduction targets or commitments, expressed in absolute or relative reduction in use of natural resources over one calendar year',
              },
              {
                id: 'art.252',
                row: 252,
                label: 'S.31 Water use',
                type: 'volume',
                qname: 'mica:WaterUse',
                required: false,
                description:
                  'Total water consumption linked to the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in cubic meters',
                unitRef: 'utr:m3',
                decimals: 4,
                scale: 0,
              },
              {
                id: 'art.253',
                row: 253,
                label: 'S.32 Non recycled water ratio',
                type: 'percent',
                qname: 'mica:NonRecycledWaterRatio',
                required: false,
                description:
                  'Share of the total water consumed not recycled and not reused linked to the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year, expressed as a percentage',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'art.255',
                row: 255,
                label: 'S.33 Other energy sources and methodologies',
                type: 'textBlock',
                qname: 'mica:OtherEnergySourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.17 and S.18',
              },
              {
                id: 'art.256',
                row: 256,
                label: 'S.34 Other GHG sources and methodologies',
                type: 'textBlock',
                qname: 'mica:OtherGHGSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.19, S.20 and S.21',
              },
              {
                id: 'art.257',
                row: 257,
                label: 'S.35 Waste sources and methodologies',
                type: 'textBlock',
                qname: 'mica:WasteSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.22, S.23, S.24, S.25, S.26, S.27 and S.28',
              },
              {
                id: 'art.258',
                row: 258,
                label: 'S.36 Natural resources sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:NaturalResourcesSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.29, S.30, S.31 and S.32',
              },
            ],
          },
        ],
      },
    ],
    primaryNameField: 'art.64',
    fallbackNameField: 'art.215',
    abbreviationField: 'art.65',
    leiField: 'art.29',
    alternateIdentifierField: 'art.30',
    notificationDateField: 'art.8',
    submissionTypeField: 'art.84',
  },
  EMT: {
    tokenType: 'EMT',
    code: 'EMT',
    name: 'E-money token',
    fullName: 'E-money tokens',
    description:
      'Tokens that aim to maintain a stable value by referencing one official currency.',
    tableNumber: 4,
    schemaRef:
      'https://www.esma.europa.eu/taxonomy/mica/2025-03-31/mica_entry_table_4.xsd',
    sections: [
      {
        id: 'generalInfo',
        label: 'General information',
        shortLabel: 'General',
        description: 'Notification details and mandatory MiCA statements',
        groups: [
          {
            fields: [
              {
                id: 'emt.7',
                row: 7,
                label: 'I.00 Table of content',
                type: 'booleanTrue',
                qname: 'mica:TableOfContentForEmoneyTokenWhitePaper',
                required: true,
                hidden: true,
                description: 'Table of contents',
                requirement:
                  'The value of "I.00 Table of content" must be provided.',
                fixedValue: 'true',
                unitRef: 'true',
              },
              {
                id: 'emt.8',
                row: 8,
                label: 'I.01 Date of notification',
                type: 'date',
                qname: 'mica:DateOfNotificationForEmoneyTokenWhitePaper',
                required: true,
                description: 'Date of notification',
                requirement:
                  'The value of "I.01 Date of notification" must be provided.',
              },
              {
                id: 'emt.9',
                row: 9,
                label:
                  'I.02 Statement in accordance with Article 51(3) of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname:
                  'mica:StatementOnIssuerResponsibilityForWhitePaperContent',
                required: true,
                description:
                  '‘This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The issuer of the crypto-asset is solely responsible for the content of this crypto-asset white paper.’',
                requirement:
                  'The value of "I.02 Statement in accordance with Article 51(3) of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'This crypto-asset white paper has not been approved by any competent authority in any Member State of the European Union. The issuer of the crypto-asset is solely responsible for the content of this crypto-asset white paper.',
                unitRef: 'true',
              },
              {
                id: 'emt.10',
                row: 10,
                label:
                  'I.03 Compliance statement in accordance with Article 51(5) of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname: 'mica:ComplianceStatementOnInformationAccuracy',
                required: true,
                description:
                  '‘This crypto-asset white paper complies with Title IV of Regulation (EU) 2023/1114 of the European Parliament and of the Council and to the best of the knowledge of the management body, the information presented in this crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.’',
                requirement:
                  'The value of "I.03 Compliance statement in accordance with Article 51(5) of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'This crypto-asset white paper complies with Title IV of Regulation (EU) 2023/1114 of the European Parliament and of the Council and to the best of the knowledge of the management body, the information presented in this crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.',
                unitRef: 'true',
              },
              {
                id: 'emt.11',
                row: 11,
                label:
                  'I.04 Warning in accordance with Article 51(4), points (a) and (b), of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname:
                  'mica:WarningOnSummaryLimitationsAndOfferConditionsForEmoneyTokenWhitePaper',
                required: true,
                description:
                  '‘This e-money token is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.’',
                requirement:
                  'The value of "I.04 Warning in accordance with Article 51(4), points (a) and (b), of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'This e-money token is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.',
                unitRef: 'true',
              },
            ],
          },
        ],
      },
      {
        id: 'summary',
        label: 'SUMMARY',
        shortLabel: 'Summary',
        description:
          'Plain-language characteristics, redemption rights and offer information',
        groups: [
          {
            fields: [
              {
                id: 'emt.13',
                row: 13,
                label:
                  'I.05 Warning in accordance with Article 51(6), second subparagraph of Regulation (EU) 2023/1114',
                type: 'booleanTrue',
                qname: 'mica:ClarificationRegardingEmoneyTokenOfferTerms',
                required: true,
                description:
                  '‘Warning\nThis summary should be read as an introduction to the crypto-asset white paper.\nThe prospective holder should base any decision to purchase this e-money token on the content of the crypto-asset white paper as a whole and not on the summary alone.\nThe offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and that any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.\nThis crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.’',
                requirement:
                  'The value of "I.05 Warning in accordance with Article 51(6), second subparagraph of Regulation (EU) 2023/1114" must be provided.',
                fixedValue:
                  'Warning\n\nThis summary should be read as an introduction to the crypto-asset white paper.\n\nThe prospective holder should base any decision to purchase this e-money token on the content of the crypto-asset white paper as a whole and not on the summary alone.\n\nThe offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and that any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.\n\nThis crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.',
                unitRef: 'true',
              },
              {
                id: 'emt.14',
                row: 14,
                label: 'I.06 Characteristics of the crypto-asset',
                type: 'textBlock',
                qname: 'mica:CharacteristicsOfEmoneyTokenExplanatory',
                required: true,
                description:
                  'A brief, clear and non-technical description of the characteristics of the crypto-assets concerned in order to help prospective holders of the crypto-asset make an informed decision',
                requirement:
                  'The value of "I.06 Characteristics of the crypto-asset" must be provided.',
              },
              {
                id: 'emt.15',
                row: 15,
                label: 'I.07 Right of redemption',
                type: 'textBlock',
                qname:
                  'mica:RightOfRedemptionForEmoneyTokenWhitePaperExplanatory',
                required: true,
                description:
                  '‘The holders of this e-money token have a right of redemption at any time and at par value.’\nDescription of the conditions for such redemption.',
                requirement:
                  'The value of "I.07 Right of redemption" must be provided.',
              },
              {
                id: 'emt.16',
                row: 16,
                label:
                  'I.08 Key information about the offer and/ or admission to trading',
                type: 'textBlock',
                qname:
                  'mica:KeyInformationAboutOfferToPublicAndOrAdmissionToTradingForEmoneyTokenWhitePaperExplanatory',
                required: true,
                description:
                  'Key information about the offer to the public of the e-money token or the intended admission to trading of such e-money token.',
                requirement:
                  'The value of "I.08 Key information about offer to public and or admission to trading" must be provided.',
              },
            ],
          },
        ],
      },
      {
        id: 'partA',
        label: 'Part A - Information about the issuer of the e-money token',
        shortLabel: 'Part A',
        description: 'Issuer identity, authorisation and related activities',
        groups: [
          {
            fields: [
              {
                id: 'emt.18',
                row: 18,
                label: 'A.1 Statutory name',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersStatutoryName',
                required: true,
                description: 'Statutory Name',
                requirement:
                  'The value of "A.1 Statutory name" must be provided.',
              },
              {
                id: 'emt.19',
                row: 19,
                label: 'A.2 Trading name',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersTradingName',
                required: true,
                description: 'Trading Name',
                requirement:
                  'The value of "A.2 Trading name" must be provided.',
              },
              {
                id: 'emt.20',
                row: 20,
                label: 'A.3 Legal form',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersLegalForm',
                required: false,
                description:
                  'Fill in the field only if LEI is not provided in field A.7. Legal form',
                requirement:
                  'If "A.7 Legal entity identifier" is not provided with a fact value, then "A.3 Legal form" must be reported.',
              },
            ],
          },
          {
            title: 'A.4 Registered address',
            fields: [
              {
                id: 'emt.22',
                row: 22,
                label: 'Registered addess',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersRegisteredAddress',
                required: false,
              },
              {
                id: 'emt.23',
                row: 23,
                label: 'Country',
                type: 'enumeration',
                qname: 'mica:EmoneyTokenIssuersRegisteredCountry',
                required: false,
                optionSet: 'Country',
              },
              {
                id: 'emt.24',
                row: 24,
                label: 'Sub-division',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersRegisteredCountrySubdivision',
                required: false,
              },
            ],
          },
          {
            title: 'A.5 Head office',
            fields: [
              {
                id: 'emt.26',
                row: 26,
                label: 'Head office',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersHeadOffice',
                required: false,
              },
              {
                id: 'emt.27',
                row: 27,
                label: 'Country',
                type: 'enumeration',
                qname: 'mica:EmoneyTokenIssuersHeadOfficeCountry',
                required: false,
                optionSet: 'Country',
              },
              {
                id: 'emt.28',
                row: 28,
                label: 'Sub-division',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersHeadOfficeCountrySubdivision',
                required: false,
              },
              {
                id: 'emt.29',
                row: 29,
                label: 'A.6 Registration date',
                type: 'date',
                qname: 'mica:EmoneyTokenIssuersRegistrationDate',
                required: true,
                description: 'Date of the registration',
                requirement:
                  'The value of "A.6 Registration date" must be provided.',
              },
              {
                id: 'emt.30',
                row: 30,
                label: 'A.7 Legal entity identifier',
                type: 'lei',
                qname: 'mica:EmoneyTokenIssuersLegalEntityIdentifier',
                required: false,
                description:
                  'Legal entity identifier of the issuer, where available',
                requirement:
                  'If "A.8 Other identifier required pursuant to applicable national law" is not provided with a fact value, then "A.7 Legal entity identifier" must be reported.',
              },
              {
                id: 'emt.31',
                row: 31,
                label:
                  'A.8 Another identifier required pursuant to applicable law',
                type: 'text',
                qname:
                  'mica:EmoneyTokenIssuersAnotherIdentifierRequiredPursuantToApplicableLaw',
                required: false,
                description:
                  'National identifier based on the nationality of the issuer, if required under the applicable national law.\nThis field only applies to entities for which a national identifier is required under applicable national law.',
                requirement:
                  'If "A.7 Legal entity identifier" is not provided with a fact value, then "A.8 Other identifier required pursuant to applicable national law" must be reported.',
              },
              {
                id: 'emt.32',
                row: 32,
                label: 'A.9 Contact telephone number',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersContactNumber',
                required: false,
                description: 'Contact telephone number of the issuer',
                requirement:
                  'The value of "A.9 Contact telephone number" should be reported.',
              },
              {
                id: 'emt.33',
                row: 33,
                label: 'A.10 E-mail address',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersEmailAddress',
                required: false,
                description: 'E-mail address of the issuer',
                requirement:
                  'The value of "A.10 E-mail address" should be reported.',
              },
              {
                id: 'emt.34',
                row: 34,
                label: 'A.11 Response time (days)',
                type: 'integer',
                qname: 'mica:EmoneyTokenIssuersResponseTimeDays',
                required: true,
                description:
                  'Period of days within which an investor via that telephone number or email address will receive an answer',
                requirement:
                  'The value of "A.11 Response time (days)" must be provided.\nThe fact value of "A.11 Response time (days)" must be an integer number bewteen 0 and 999.',
                unitRef: 'xbrli:pure',
                decimals: '0',
                scale: '0',
              },
              {
                id: 'emt.35',
                row: 35,
                label: 'A.12 Parent company',
                type: 'text',
                qname: 'mica:IdentificationOfEmoneyTokenIssuersParentCompany',
                required: false,
                description:
                  'Fill in the field only if an LEI is not provided in field A.7. Where applicable, the name of the parent company',
                requirement:
                  'If "A.7 Legal entity identifier" is not provided with a fact value, then "A.12 Parent company" must be reported.\nIf "A.12 Parent company" is provided with fact value, "A.15 Parent company business activity" should also be provided with fact value.',
              },
            ],
          },
          {
            title: 'A.13 Members of the management body',
            fields: [
              {
                id: 'emt.38',
                row: 38,
                label: 'Identity',
                type: 'text',
                qname:
                  'mica:IdentityOfIssuersManagementBodyMemberForEmoneyToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMembersForEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForEmoneyToken',
                  },
                ],
              },
              {
                id: 'emt.39',
                row: 39,
                label: 'Business address',
                type: 'text',
                qname:
                  'mica:BusinessAddressOfIssuersManagementBodyMemberForEmoneyToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMembersForEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForEmoneyToken',
                  },
                ],
              },
              {
                id: 'emt.40',
                row: 40,
                label: 'Function',
                type: 'text',
                qname:
                  'mica:FunctionOfIssuersManagementBodyMemberForEmoneyToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForIssuersManagementBodyMembersForEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForIssuersManagementBodyMemberForEmoneyToken',
                  },
                ],
              },
            ],
            repeatable: {
              key: 'mica:LineIdentifierForIssuersManagementBodyMembersForEmoneyTokenTypedAxis',
              itemLabel: 'Member',
              minimumItems: 1,
              initialItems: 1,
            },
          },
          {
            fields: [
              {
                id: 'emt.45',
                row: 45,
                label: 'A.14 Business activity',
                type: 'textBlock',
                qname: 'mica:EmoneyTokenIssuersBusinessActivityExplanatory',
                required: true,
                description:
                  'Business or professional activity of the issuer, including principal activities and principal markets',
                requirement:
                  'The value of "A.14 Business activity" must be provided.',
              },
              {
                id: 'emt.46',
                row: 46,
                label: 'A.15 Parent company business activity',
                type: 'textBlock',
                qname:
                  'mica:ParentCompanyBusinessActivityOfEmoneyTokenIssuerSideExplanatory',
                required: false,
                description:
                  'Business or professional activity of the parent company (if applicable), including principal activities and principal markets',
              },
              {
                id: 'emt.47',
                row: 47,
                label: 'A.16 Conflicts of interest',
                type: 'text',
                qname:
                  'mica:InformationAboutPotentialConflictsOfInterestForEmoneyTokenExplanatory',
                required: true,
                description: 'Potential conflicts of interest',
                requirement:
                  'The value of "A.16 Conflicts of interest" must be provided.',
              },
              {
                id: 'emt.48',
                row: 48,
                label: 'A.17 Issuance of other crypto-assets',
                type: 'boolean',
                qname: 'mica:IssuanceOfOtherTokenForEmoneyTokenIssuerIndicator',
                required: true,
                description:
                  'Indication of whether the issuer of the e-money token also issues other crypto-assets',
                requirement:
                  'The value of "A.17 Issuance of other crypto-assets" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.49',
                row: 49,
                label: 'A.18 Activities related to other crypto-assets',
                type: 'boolean',
                qname:
                  'mica:ActivitiesRelatedToOtherCryptoassetsIndicatorForEmoneyTokenIssuer',
                required: true,
                description:
                  'Indication of whether the issuer of the e-money token also has activities related to other crypto-assets.',
                requirement:
                  'The value of "A.18 Activities related to other crypto-assets" must be provided.',
                optionSet: 'Boolean',
              },
            ],
          },
          {
            title: 'E-money token issuer and DLT business association',
            fields: [
              {
                id: 'emt.51',
                row: 51,
                label:
                  'A.19 Connection between the issuer and the entity running the DLT',
                type: 'boolean',
                qname:
                  'mica:ConnectionBetweenEmoneyTokenIssuerAndEntityRunningDLTIndicator',
                required: true,
                description:
                  'Indication of whether there is any connection between the issuer and the entity running the distributed ledger technology used to issue the crypto-asset, including if the protocols are run or controlled by a person closely connected to the project participants',
                requirement:
                  'The value of "A.19 Connection between the issuer and entity running DLT" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.52',
                row: 52,
                label:
                  'A.20 Description of the connection between the issuer and the entity running the DLT',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfConnectionBetweenEmoneyTokenIssuerAndEntityRunningDLTExplanatory',
                required: true,
                description:
                  'Description of the connection between the issuer and entity running the distributed ledger technology used to issue the crypto-asset, including if the protocols are run or controlled by a person closely connected to the project participants',
                requirement:
                  'The value of "A.20 Description of connection between the issuer and entity running DLT" must be provided.',
              },
              {
                id: 'emt.53',
                row: 53,
                label: 'A.21 Newly established',
                type: 'boolean',
                qname: 'mica:NewlyEstablishedEmoneyTokenIssuersIndicator',
                required: true,
                description:
                  'Indication as to whether the issuer has been established for the past three years',
                requirement:
                  'The value of "A.21 Newly established" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.54',
                row: 54,
                label: 'A.22 Financial condition for the past three years',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutEmoneyTokenIssuersFinancialConditionForPastThreeYearsExplanatory',
                required: false,
                description:
                  'Financial condition of the issuer over the past three years.\nThis shall be assessed based on a fair review of the development and performance of the business of the issuer and of its position for each year and interim period for which historical financial information is required, including the causes of material changes.\nThe review shall be a balanced and comprehensive analysis of the development and performance of the business of the issuer and of its position, consistent with the size and complexity of the business.\nThe analysis shall include both financial and, where appropriate, non-financial Key Performance Indicators relevant to the particular business.\nThe analysis shall, where appropriate, include references to, and additional explanations of, amounts reported in the annual financial statements (when available), information regarding unusual or infrequent events or new developments, materially affecting the income from operations and indicate the extent to which income was so affected, information concerning capital resources (both short term and long term) and an explanation of the sources and amounts of and a narrative description of the cash flows.',
                requirement:
                  'If "A.21 Newly established" is set to true, then "A.22 Financial condition for past three years" must be provided with a fact value.',
              },
              {
                id: 'emt.55',
                row: 55,
                label: 'A.23 Financial condition since registration',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutEmoneyTokenIssuersFinancialConditionSinceRegistrationExplanatory',
                required: false,
                description:
                  'Where the issuer has not been established for the past three years, its financial condition since the date of its registration.\nThis shall be assessed based on a fair review of the development and performance of the business of the issuer and of its position for each year and interim period for which historical financial information is required, including the causes of material changes.\nThe review shall be a balanced and comprehensive analysis of the development and performance of the business of the issuer and of its position, consistent with the size and complexity of the business.\nThe analysis shall include both financial and, where appropriate, non-financial Key Performance Indicators relevant to the particular business.\nThe analysis shall, where appropriate, include references to, and additional explanations of, amounts reported in the annual financial statements (when available), information regarding unusual or infrequent events or new developments, materially affecting the income from operations and indicate the extent to which income was so affected, information concerning capital resources (both short term and long term) and an explanation of the sources and amounts of and a narrative description of the cash flows.',
                requirement:
                  'If "A.21 Newly established" is set to false, then "A.23 Financial condition since registration" must be provided with a fact value.',
              },
              {
                id: 'emt.56',
                row: 56,
                label: 'A.24 Exemption from authorisation',
                type: 'boolean',
                qname:
                  'mica:ExemptionFromAuthorisationIndicatorForEmoneyTokenIssuer',
                required: true,
                description:
                  'Indication of whether the issuer of e-money token is exempted from authorisation in accordance with Article 48(4) and (5) of Regulation (EU) 2023/1114',
                requirement:
                  'The value of "A.24 Exemption from authorisation" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.57',
                row: 57,
                label: 'A.25 E-money token authorisation',
                type: 'text',
                qname: 'mica:EmoneyTokenAuthorisationExplanatory',
                required: false,
                description:
                  'If not exempted from authorisation in accordance with Article 48(4) and (5) of Regulation (EU) 2023/1114, details about the authorisation as an issuer of an e-money token',
                requirement:
                  'If "A.24 Exemption from authorisation" is set to false, then "A.25 E-money token authorisation" must be provided with a fact value.',
              },
              {
                id: 'emt.58',
                row: 58,
                label: 'A.26 Authorisation authority',
                type: 'enumeration',
                qname: 'mica:AuthorisationAuthorityForEmoneyTokenIssuer',
                required: false,
                description:
                  'Name of the competent authority that granted the authorisation',
                requirement:
                  'If "A.24 Exemption from authorisation" is set to false, then "A.26 Authorisation authority" must be provided with a fact value.',
                optionSet: 'CompetentAuthority',
              },
            ],
          },
          {
            title:
              'Information on whether persons other than issuer are involved',
            fields: [
              {
                id: 'emt.60',
                row: 60,
                label:
                  'A.27 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114',
                type: 'lei',
                qname:
                  'mica:InformationAboutPersonsOtherThanEmoneyTokenIssuerOfferingToPublicOrSeekingAdmissionToTradingOfEmoneyToken',
                required: false,
                description:
                  'Where different from the issuer, indication of the identity of the person offering to the public or seeking admission to trading of the e-money token',
                requirement:
                  'If "A.29 Reason for offering to the public or seeking admission to trading of the e-money token" is provided with fact value and "A.28 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" is not provided with a fact value, then "A.27 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" must be provided with fact value.',
              },
              {
                id: 'emt.61',
                row: 61,
                label:
                  'A.28 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114',
                type: 'text',
                qname:
                  'mica:InformationAboutPersonsOtherThanEmoneyTokenIssuerOfferingToPublicOrSeekingAdmissionToTradingOfEmoneyTokenAnotherIdentifier',
                required: false,
                description:
                  'Field to be filled in only if a legal entity identifier is not provided in field A.27\nNational identifier based on the nationality of the person other than the issuer offering to the public or seeking admission to trading of the e-money token, if required under the applicable national law.\nThis field only applies to entities for which a national identifier is required in accordance with applicable national law.',
                requirement:
                  'If "A.29 Reason for offering to the public or seeking admission to trading of the e-money token" is provided with fact value and "A.27 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" is not provided with a fact value, then "A.28 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" must be provided with fact value.',
              },
              {
                id: 'emt.62',
                row: 62,
                label:
                  'A.29 Reason for offering to the public or seeking admission to trading of the e-money token',
                type: 'textBlock',
                qname: 'mica:ReasonForOfferingEmoneyTokenExplanatory',
                required: false,
                description:
                  'Where the offeror or the person seeking admission to trading is different from the issuer, reason for offering to the public or seeking admission to trading of the e-money token',
                requirement:
                  'If "A.28 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" is provided with fact value or "A.27 Persons other than the issuer offering to the public or seeking admission to trading of the e-money token in accordance with Article 51(1), second subparagraph, of Regulation (EU) 2023/1114" is provided with a fact value, then "A.29 Reason for offering to the public or seeking admission to trading of the e-money token" must be provided with fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partB',
        label: 'Part B - Information about the e-money token',
        shortLabel: 'Part B',
        description:
          'Token identity, contributors and regulatory classification',
        groups: [
          {
            fields: [
              {
                id: 'emt.64',
                row: 64,
                label: 'B.1 Name',
                type: 'text',
                qname: 'mica:EmoneyTokensName',
                required: false,
                description:
                  'Field to be filled in only if a DTI is not provided in field B.12\ne-money token name',
                requirement:
                  'If "B.12 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "B.1 Name" must be reported.',
              },
              {
                id: 'emt.65',
                row: 65,
                label: 'B.2 Abbreviation',
                type: 'text',
                qname: 'mica:EmoneyTokensAbbreviation',
                required: false,
                description:
                  'Field to be filled in only if a DTI is not provided in field B.12\ne-token abbreviation',
                requirement:
                  'If "B.12 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "B.2 Abbreviation" must be reported.',
              },
            ],
          },
          {
            title:
              'B.3 Details of all natural or legal persons involved in design and development',
            fields: [
              {
                id: 'emt.68',
                row: 68,
                label: 'Type of person',
                type: 'enumeration',
                qname: 'mica:TypeOfPersonInvolvedInImplementationOfEmoneyToken',
                required: true,
                optionSet: 'TypeOfperson',
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyToken',
                  },
                ],
              },
              {
                id: 'emt.69',
                row: 69,
                label: 'Name of person',
                type: 'text',
                qname: 'mica:NameOfPersonInvolvedInImplementationOfEmoneyToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyToken',
                  },
                ],
              },
              {
                id: 'emt.70',
                row: 70,
                label: 'Business address of person',
                type: 'text',
                qname:
                  'mica:BusinessAddressOfPersonInvolvedInImplementationOfEmoneyToken',
                required: true,
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyToken',
                  },
                ],
              },
              {
                id: 'emt.71',
                row: 71,
                label: 'Domicile of company',
                type: 'enumeration',
                qname:
                  'mica:DomicileOfCompanyOfPersonInvolvedInImplementationOfEmoneyToken',
                required: true,
                optionSet: 'Country',
                dimensions: [
                  {
                    axis: 'mica:LineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyTokenTypedAxis',
                    member: '1',
                    typedDomain:
                      'mica:lineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyToken',
                  },
                ],
              },
            ],
            repeatable: {
              key: 'mica:LineIdentifierForPersonsInvolvedInDesignAndDevelopmentOfEmoneyTokenTypedAxis',
              itemLabel: 'Person',
              minimumItems: 1,
              initialItems: 1,
            },
          },
          {
            title:
              'A description of the characteristics of the e-money token, including the data necessary for classification of the crypto-asset white paper in the register referred to in Article 109, as specified in accordance with paragraph 8 of that Article',
            fields: [
              {
                id: 'emt.78',
                row: 78,
                label: 'B.4 Type of white paper',
                type: 'enumeration',
                qname: 'mica:EmoneyTokenTypeOfWhitePaper',
                required: true,
                description: 'The type of white paper notified.',
                requirement:
                  'The value of "B.4 Type of white paper" must be provided.',
                optionSet: 'EmoneyTokenWhitePaper',
              },
              {
                id: 'emt.79',
                row: 79,
                label: 'B.5 Type of submission',
                type: 'enumeration',
                qname: 'mica:EmoneyTokenTypeOfSubmission',
                required: true,
                description: 'Type of submission',
                requirement:
                  'The value of "B.5 Type of submission" must be provided.',
                optionSet: 'SubmissionType',
              },
              {
                id: 'emt.80',
                row: 80,
                label: 'B.6 Crypto-asset characteristics',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfEmoneyTokenCharacteristicsExplanatory',
                required: true,
                description:
                  'A description of the characteristics of the e-money token',
                requirement:
                  'The value of "B.6 Crypto-asset characteristics" must be provided.',
              },
              {
                id: 'emt.81',
                row: 81,
                label: 'B.7 Website of the issuer',
                type: 'text',
                qname: 'mica:EmoneyTokenIssuersWebsite',
                required: true,
                description: 'Website of the issuer',
                requirement:
                  'The value of "B.7 Website of the issuer" must be provided.',
              },
              {
                id: 'emt.82',
                row: 82,
                label:
                  'B.8 Starting date of offer to the public or admission to trading',
                type: 'date',
                qname: 'mica:EmoneyTokenOfferStartingDate',
                required: true,
                description:
                  'Starting date or, if not available at the time of the notification by the competent authority, the intended starting date of offer to the public or admission to trading.',
                requirement:
                  'The value of "B.8 Starting date of offer to the public or admission to trading" must be provided.',
              },
              {
                id: 'emt.83',
                row: 83,
                label: 'B.9 Publication date',
                type: 'date',
                qname: 'mica:EmoneyTokenWhitePaperPublicationDate',
                required: true,
                description:
                  'Effective or intended publication date of the white paper or of the modified white paper',
                requirement:
                  'The value of "B.9 Publication date" must be provided.',
              },
              {
                id: 'emt.84',
                row: 84,
                label: 'B.10 Any other services provided by the issuer',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutOtherServicesProvidedByEmoneyTokenIssuerExplanatory',
                required: true,
                description:
                  'Any other services provided by the issuer not covered by Regulation (EU) 2023/1114, with a reference to the applicable Union or national legal acts regulating those services',
                requirement:
                  'The value of "B.10 Any other services provided by the issuer" must be provided.',
              },
              {
                id: 'emt.85',
                row: 85,
                label: 'B.11 Language or languages of white paper',
                type: 'text',
                qname:
                  'mica:InformationAboutLanguagesUsedInEmoneyTokenWhitePaper',
                required: true,
                description:
                  'Language or languages in which the crypto-asset white paper is drafted\nWhen multiple languages have been used, this field shall be reported as many times as necessary',
                requirement:
                  'The value of "B.11 Language or languages of white papers" must be provided.',
              },
              {
                id: 'emt.86',
                row: 86,
                label:
                  'B.12 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available',
                type: 'text',
                qname: 'mica:EmoneyTokenDigitalTokenIdentifierCode',
                required: true,
                description:
                  'Code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available',
                requirement:
                  'The value of "B.12 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" must be provided.',
              },
              {
                id: 'emt.87',
                row: 87,
                label:
                  'B.13 Functionally fungible group digital token identifier, where available',
                type: 'text',
                qname:
                  'mica:EmoneyTokenFunctionallyFungibleGroupDigitalTokenIdentifier',
                required: true,
                description:
                  'Code used to uniquely identify the functionally fungible group to which the digital asset belongs (i.e., common to each of the several assets to which the white paper relates, i.e. Code used to identify the white paper ISO 24165 DTI of type = 3 (i.e., functionally fungible group), where available',
                requirement:
                  'The value of "B.13 Functionally fungible group digital token identifier, where applicable" must be provided.',
              },
              {
                id: 'emt.88',
                row: 88,
                label: 'B.14 Personal data flag',
                type: 'boolean',
                qname: 'mica:EmoneyTokenPersonalDataFlagIndicator',
                required: true,
                description:
                  'Flag indicating if the submitted white paper contains personal data',
                requirement:
                  'The value of "B.14 Personal data flag" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.89',
                row: 89,
                label: 'B.15 LEI eligibility',
                type: 'boolean',
                qname: 'mica:LEIEligibilityIndicatorForEmoneyToken',
                required: true,
                description:
                  'Indication that the issuer is eligible for a Legal Entity Identifier',
                requirement:
                  'The value of "B.15 LEI eligibility" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.90',
                row: 90,
                label: 'B.16 Home member state',
                type: 'enumeration',
                qname: 'mica:EmoneyTokenHomeMemberState',
                required: true,
                description:
                  'Home Member State as defined in Article 3(1), point 33, of Regulation (EU) 2023/1114',
                requirement:
                  'The value of "B.16 Home member state" must be provided.',
                optionSet: 'HomeMemberState',
              },
              {
                id: 'emt.91',
                row: 91,
                label: 'B.17 Host member states #1',
                type: 'enumerationSet',
                qname: 'mica:EmoneyTokenHostMemberStates',
                required: false,
                description:
                  'Host Member State as defined in Article 3(1), point (34), of Regulation (EU) 2023/1114',
                optionSet: 'HostMemberState',
              },
            ],
          },
        ],
      },
      {
        id: 'partC',
        label:
          'Part C - Information about the offer to the public of the e-money token or its admission to trading',
        shortLabel: 'Part C',
        description: 'Public offer or admission to trading',
        groups: [
          {
            fields: [
              {
                id: 'emt.94',
                row: 94,
                label: 'C.1 Public offering or trading',
                type: 'enumeration',
                qname: 'mica:PublicOfferingOrAdmissionToTradingForEmoneyToken',
                required: true,
                description:
                  'Indication as to whether the crypto-asset white paper concerns an offer to the public of the e-money token or an admission to its trading',
                requirement:
                  'The value of "C.1 Public offering or admission to trading" must be provided.',
                optionSet: 'AdmissionOffer',
              },
              {
                id: 'emt.95',
                row: 95,
                label: 'C.2 Number of units',
                type: 'integer',
                qname: 'mica:NumberOfUnits',
                required: false,
                description:
                  'Where applicable, the total number of units of the e-money token to be offered to the public or admitted to trading',
                unitRef: 'xbrli:pure',
                decimals: '0',
                scale: '0',
              },
            ],
          },
          {
            title: 'Trading platforms characteristics',
            fields: [
              {
                id: 'emt.97',
                row: 97,
                label: 'C.3 Trading platforms name',
                type: 'text',
                qname: 'mica:TradingplatformsNameForEmoneyToken',
                required: false,
                description:
                  'Where applicable, the name of the trading platforms for crypto-assets where admission to trading is sought',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.3 Trading platforms name" must be provided with a fact value.',
              },
              {
                id: 'emt.98',
                row: 98,
                label: 'C.4 Trading platforms market identifier code (MIC)',
                type: 'text',
                qname:
                  'mica:TradingPlatformsMarketIdentifierCodeForEmoneyToken',
                required: false,
                description:
                  'Segment MIC for the trading platform operated by the CASP, where available, otherwise operating MIC',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.4 Trading platforms market identifier code (MIC)" must be provided with a fact value.',
              },
              {
                id: 'emt.99',
                row: 99,
                label: 'C.5 Applicable law',
                type: 'textBlock',
                qname: 'mica:ApplicableLawForEmoneyTokenOfferExplanatory',
                required: false,
                description:
                  'The law applicable to the offer to the public of the e-money token',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.5 Applicable law" must be provided with a fact value.',
              },
              {
                id: 'emt.100',
                row: 100,
                label: 'C.6 Competent court',
                type: 'textBlock',
                qname: 'mica:CompetentCourtForEmoneyTokenOfferExplanatory',
                required: false,
                description: 'Competent court',
                requirement:
                  'If "C.1 Public offering or admission to trading" is set with \'ATTR\' value, then "C.6 Competent court" must be provided with a fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partD',
        label:
          'Part D - Information on the rights and obligations attached to e-money tokens',
        shortLabel: 'Part D',
        description:
          'Rights, obligations, redemption and protection arrangements',
        groups: [
          {
            fields: [
              {
                id: 'emt.102',
                row: 102,
                label: 'D.1 Holder’s rights and obligations',
                type: 'text',
                qname:
                  'mica:InformationAboutHoldersRightsAndObligationsExplanatory',
                required: true,
                description:
                  'A detailed description of the rights and obligations, if any, that the holder of the e-money token has, including the right of redemption at par value as well as the procedure and conditions for the exercise of those rights',
                requirement:
                  'The value of "D.1 Holder’s rights and obligations" must be provided.',
              },
              {
                id: 'emt.103',
                row: 103,
                label:
                  'D.2 Conditions of modifications of rights and obligations',
                type: 'text',
                qname:
                  'mica:InformationAboutConditionsOfModificationsOfRightsAndObligationsExplanatory',
                required: true,
                description:
                  'Description of the conditions under which the rights and obligations may be modified',
                requirement:
                  'The value of "D.2 Conditions of modifications of rights and obligations" must be provided.',
              },
              {
                id: 'emt.104',
                row: 104,
                label: 'D.3 Description of the rights of the holders',
                type: 'textBlock',
                qname: 'mica:DescriptionOfRightsOfHoldersExplanatory',
                required: true,
                description:
                  'Description of the rights of the holders when the issuer is not able to fulfil its obligations, including in insolvency',
                requirement:
                  'The value of "D.3 Description of rights of holders" must be provided.',
              },
              {
                id: 'emt.105',
                row: 105,
                label: 'D.4 Rights in implementation of recovery plan',
                type: 'textBlock',
                qname: 'mica:RightsInImplementationOfRecoveryPlanExplanatory',
                required: true,
                description:
                  'Description of rights in the context of the implementation of the recovery plan',
                requirement:
                  'The value of "D.4 Rights in implementation of recovery plan" must be provided.',
              },
              {
                id: 'emt.106',
                row: 106,
                label: 'D.5 Rights in implementation of redemption plan',
                type: 'textBlock',
                qname: 'mica:RightsInImplementationOfRedemptionPlanExplanatory',
                required: true,
                description:
                  'Description of the rights in the context of the implementation of the redemption plan',
                requirement:
                  'The value of "D.5 Rights in implementation of redemption plan" must be provided.',
              },
              {
                id: 'emt.107',
                row: 107,
                label: 'D.6 Complaint submission contact',
                type: 'text',
                qname: 'mica:ComplaintSubmissionContactForEmoneyToken',
                required: true,
                description: 'Contact details for submitting complaints',
                requirement:
                  'The value of "D.6 Complaint submission contact" must be provided.',
              },
              {
                id: 'emt.108',
                row: 108,
                label: 'D.7 Complaints handling procedures',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutComplaintsHandlingProceduresForEmoneyTokenExplanatory',
                required: true,
                description:
                  'Description of the complaints-handling procedures',
                requirement:
                  'The value of "D.7 Complaints handling procedures" must be provided.',
              },
              {
                id: 'emt.109',
                row: 109,
                label: 'D.8 Dispute resolution mechanism',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutDisputeResolutionMechanismForEmoneyTokenExplanatory',
                required: true,
                description:
                  'Description of any dispute resolution mechanism or redress procedure established by the issuer of the e-money token',
                requirement:
                  'The value of "D.8 Dispute resolution mechanism" must be provided.',
              },
            ],
          },
          {
            title: 'E-money token schemes details',
            fields: [
              {
                id: 'emt.111',
                row: 111,
                label: 'D.9 Token value protection schemes',
                type: 'boolean',
                qname: 'mica:TokenValueProtectionSchemesIndicator',
                required: true,
                description:
                  'Indication as to whether the crypto-asset has a protection scheme protecting the value of the crypto-asset',
                requirement:
                  'The value of "D.9 Token value protection schemes" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.112',
                row: 112,
                label: 'D.10 Token value protection schemes description',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfTokenValuesProtectionSchemesExplanatory',
                required: false,
                description:
                  'Where field D.9 is true, a description of protection schemes protecting the value of the crypto-asset and of compensation schemes',
                requirement:
                  'If "D.9 Token value protection schemes" is set to true, then "D.10 Token value protection schemes description" must be provided with a fact value.',
              },
              {
                id: 'emt.113',
                row: 113,
                label: 'D.11 Compensation schemes',
                type: 'boolean',
                qname: 'mica:CompensationSchemesIndicator',
                required: true,
                description:
                  'Indication as to whether the crypto-asset has a compensation scheme',
                requirement:
                  'The value of "D.11 Compensation schemes" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.114',
                row: 114,
                label: 'D.12 Compensation schemes description',
                type: 'textBlock',
                qname: 'mica:DescriptionOfCompensationSchemesExplanatory',
                required: false,
                description:
                  'Where field D.11 is true, a description of compensation schemes',
                requirement:
                  'If "D.11 Compensation schemes" is set to true, then "D.12 Compensation schemes description" must be provided with a fact value.',
              },
              {
                id: 'emt.115',
                row: 115,
                label: 'D.13 Applicable law',
                type: 'textBlock',
                qname: 'mica:ApplicableLawForEmoneyTokenExplanatory',
                required: true,
                description: 'The law applicable to the e-money token',
                requirement:
                  'The value of "D.13 Applicable law" must be provided.',
              },
              {
                id: 'emt.116',
                row: 116,
                label: 'D.14 Competent court',
                type: 'textBlock',
                qname: 'mica:CompetentCourtForEmoneyTokenExplanatory',
                required: true,
                description: 'Competent court',
                requirement:
                  'The value of "D.14 Competent court" must be provided.',
              },
            ],
          },
        ],
      },
      {
        id: 'partE',
        label: 'Part E - Information on the underlying technology',
        shortLabel: 'Part E',
        description: 'Underlying technology and audit information',
        groups: [
          {
            fields: [
              {
                id: 'emt.118',
                row: 118,
                label: 'E.1 Distributed ledger technology',
                type: 'text',
                qname:
                  'mica:DistributedLedgerTechnologyForEmoneyTokenExplanatory',
                required: false,
                description:
                  'Field to be filled in only if a DTI is not provided in field B.13\nInformation on the distributed ledger technology',
                requirement:
                  'If "B.12 Digital token identifier code used to uniquely identify the crypto-asset or each of the several crypto assets to which the white paper relates, where available" is not provided with a fact value, then "E.1 Distributed ledger technology" must be reported.',
              },
              {
                id: 'emt.119',
                row: 119,
                label: 'E.2 Protocols and technical standards',
                type: 'textBlock',
                qname:
                  'mica:ProtocolsAndTechnicalStandardsForEmoneyTokenExplanatory',
                required: true,
                description:
                  'Information on the protocols and technical standards used, allowing for the holding, storing and transfer of e-money token',
                requirement:
                  'The value of "E.2 Protocols and technical standards" must be provided.',
              },
              {
                id: 'emt.120',
                row: 120,
                label: 'E.3 Technology used',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutTechnologyUsedForEmoneyTokenExplanatory',
                required: true,
                description:
                  'Other information on the technology used allowing for the holding, storing and transfer of e-money tokens, if relevant',
                requirement:
                  'The value of "E.3 Technology used" must be provided.',
              },
              {
                id: 'emt.121',
                row: 121,
                label: 'E.4 Purchaser’s technical requirements',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutPurchasersTechnicalRequirementsExplanatory',
                required: true,
                description:
                  'Information about the technical requirements that the purchaser has to fulfil to gain control over the e-money token',
                requirement:
                  'The value of "E.4 Purchaser\'s technical requirements" must be provided.',
              },
              {
                id: 'emt.122',
                row: 122,
                label: 'E.5 Consensus mechanism',
                type: 'text',
                qname: 'mica:ConsensusMechanismForEmoneyTokenExplanatory',
                required: false,
                description: 'The consensus mechanism, where applicable',
              },
              {
                id: 'emt.123',
                row: 123,
                label: 'E.6 Incentive mechanisms and applicable fees',
                type: 'text',
                qname:
                  'mica:IncentiveMechanismsAndApplicableFeesForEmoneyTokenExplanatory',
                required: true,
                description:
                  'Incentive mechanisms to secure transactions and any fees applicable',
                requirement:
                  'The value of "E.6 Incentive mechanisms and applicable fees" must be provided.',
              },
              {
                id: 'emt.124',
                row: 124,
                label: 'E.7 Use of distributed ledger technology',
                type: 'boolean',
                qname:
                  'mica:UseOfDistributedLedgerTechnologyForEmoneyTokenIndicator',
                required: true,
                description:
                  'Indication as to whether the e-money tokens are issued, transferred and stored using distributed ledger technology that is operated by the issuer or a third-party acting on the issuer’s behalf',
                requirement:
                  'The value of "E.7 Use of distributed ledger technology" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.125',
                row: 125,
                label: 'E.8 DLT functionality description',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfDLTFunctionalityForEmoneyTokenExplanatory',
                required: false,
                description:
                  'If the DLT is operated by the issuer or a third party acting on the issuer’s behalf, a detailed description of the functioning of such distributed ledger technology',
                requirement:
                  'If "E.7 Use of distributed ledger technology" is set to true, then "E.8 DLT functionality description" must be provided with a fact value.',
              },
            ],
          },
          {
            title: "E-money token's audit details",
            fields: [
              {
                id: 'emt.127',
                row: 127,
                label: 'E.9 Audit',
                type: 'boolean',
                qname: 'mica:AuditIndicatorForEmoneyToken',
                required: true,
                description:
                  'Indication as to whether an audit of the technology used was conducted',
                requirement: 'The value of "E.9 Audit" must be provided.',
                optionSet: 'Boolean',
              },
              {
                id: 'emt.128',
                row: 128,
                label: 'E.10 Audit outcome',
                type: 'textBlock',
                qname: 'mica:AuditOutcomeForEmoneyTokenExplanatory',
                required: false,
                description:
                  'If an audit was conducted, information on the outcome of the audit of the technology used',
                requirement:
                  'If "E.9 Audit" is set to true, then "E.10 Audit outcome" must be provided with a fact value.',
              },
            ],
          },
        ],
      },
      {
        id: 'partF',
        label: 'Part F - Information on the risks',
        shortLabel: 'Part F',
        description: 'Risk disclosures and mitigation measures',
        groups: [
          {
            fields: [
              {
                id: 'emt.130',
                row: 130,
                label: 'F.1 Issuer-related risks',
                type: 'textBlock',
                qname: 'mica:InformationAboutIssuerrelatedRisksExplanatory',
                required: true,
                description:
                  'A description of the risks associated with the issuer of the e-money token',
                requirement:
                  'The value of "F.1 Issuer-related risks" must be provided.',
              },
              {
                id: 'emt.131',
                row: 131,
                label: 'F.2 Token-related risks',
                type: 'textBlock',
                qname: 'mica:InformationAboutTokenrelatedRisksExplanatory',
                required: true,
                description:
                  'A description of the risks associated with the e-money token',
                requirement:
                  'The value of "F.2 Token-related risks" must be provided.',
              },
              {
                id: 'emt.132',
                row: 132,
                label: 'F.3 Technology-related risks',
                type: 'textBlock',
                qname: 'mica:InformationAboutTechnologyrelatedRisksExplanatory',
                required: true,
                description:
                  'Description of the risks associated with the technology used',
                requirement:
                  'The value of "F.3 Technology-related risks" must be provided.',
              },
              {
                id: 'emt.133',
                row: 133,
                label: 'F.4 Mitigation measures',
                type: 'textBlock',
                qname:
                  'mica:InformationAboutMitigationMeasuresForTechnologyRiskForEmoneyTokenExplanatory',
                required: false,
                description:
                  'Mitigation measures of the risks associated with the technology used, if any',
              },
            ],
          },
        ],
      },
      {
        id: 'partG',
        label:
          'Part G - Information on the sustainability indicators in relation to adverse impact on the climate and other environment-related adverse impacts',
        shortLabel: 'Part G',
        description: 'Environmental and sustainability indicators',
        groups: [
          {
            fields: [
              {
                id: 'emt.135',
                row: 135,
                label:
                  'G.1 Adverse impacts on climate and other environment-related adverse impacts',
                type: 'textBlock',
                qname:
                  'mica:InformationOnAdverseImpactsOnClimateAndOtherEnvironmentrelatedAdverseImpactsForEmoneyTokenExplanatory',
                required: false,
                description:
                  'Include the information referred to Commission Delegated Regulation establishing technical standards adopted pursuant to Article 6(12), fourth subparagraph, Article 19(11), fourth subparagraph, Article 51(15), fourth subparagraph, and Article 66(6), fourth subparagraph of Regulation (EU) 2023/1114 of the European Parliament and of the Council',
              },
            ],
          },
          {
            title: 'General information about adverse impacts',
            fields: [
              {
                id: 'emt.138',
                row: 138,
                label: 'S.1 Name',
                type: 'text',
                qname: 'mica:Name',
                required: true,
                description:
                  'Name reported in Annex II to Commission Implementing Regulation (EU) 2024/2984 (1), Table 2, fields A.1, B.2 or C.1, Table 3, field A.1, or Table 4, or name of the crypto-asset service provider',
                requirement: 'The value of "S.1 Name" must be provided.',
              },
              {
                id: 'emt.139',
                row: 139,
                label: 'S.2 Relevant legal entity identifier',
                type: 'text',
                qname: 'mica:RelevantLegalEntityIdentifier',
                required: true,
                description:
                  'Identifier referred to in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, fields A.6 or A.7, B.7 or B.8 or C.6 or C.7, Table 3, fields A.7 and A.8 or Table 4, fields A.7 and A.8 or identifier of the crypto-asset service provider referred to in Article 1 of Commission Delegated Regulation (EU) 2025/305 (2)',
                requirement:
                  'The value of "S.2 Relevant legal entity identifier" must be provided.',
              },
              {
                id: 'emt.140',
                row: 140,
                label: 'S.3 Name of the crypto-asset',
                type: 'text',
                qname: 'mica:NameOfCryptoAssetSustainability',
                required: true,
                description:
                  'Name of the crypto-asset, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field D.2, Table 3, field B.1, or Table 4, field B.1 where relevant',
                requirement:
                  'The value of "S.3 Name of crypto-asset" must be provided.',
              },
              {
                id: 'emt.141',
                row: 141,
                label: 'S.4 Consensus mechanism',
                type: 'text',
                qname: 'mica:ConsensusMechanismSustainabilityExplanatory',
                required: true,
                description:
                  'The consensus mechanism, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field H.4, Table 3, field E.4, or Table 4, field E.5, where relevant, including the information referred to in Article 6(1), point (b), of this Regulation.',
                requirement:
                  'The value of "S.4 Consensus mechanism" must be provided.',
              },
              {
                id: 'emt.142',
                row: 142,
                label: 'S.5 Incentive mechanisms and applicable fees',
                type: 'text',
                qname:
                  'mica:IncentiveMechanismsAndApplicableFeesSustainabilityExplanatory',
                required: true,
                description:
                  'Incentive mechanisms to secure transactions and any fees applicable, as reported in Annex II to Implementing Regulation (EU) 2024/2984, Table 2, field H.5, Table 3, field E.5 or Table 4, field E.6, where relevant.\nFor persons drawing up a crypto-asset white paper pursuant to Articles 6, 19 or 51 of Regulation (EU) 2023/1114, the information may be provided by including a cross-reference to the aforementioned fields.',
                requirement:
                  'The value of "S.5 Incentive mechanisms and applicable fees" must be provided.',
              },
              {
                id: 'emt.143',
                row: 143,
                label:
                  'S.6 Beginning of period to which disclosed information relates',
                type: 'date',
                qname:
                  'mica:BeginningOfPeriodToWhichDisclosedInformationRelates',
                required: true,
                description:
                  'Start date of the period covered by the disclosed information',
                requirement:
                  'The value of "S.6 Beginning of period to which disclosure relates" must be provided.',
              },
              {
                id: 'emt.144',
                row: 144,
                label:
                  'S.7 End of period to which disclosed information relates',
                type: 'date',
                qname: 'mica:EndOfPeriodToWhichDisclosedInformationRelates',
                required: true,
                description:
                  'End date of the period covered by the disclosed information',
                requirement:
                  'The value of "S.7 End of period to which disclosure relates" must be provided.',
              },
            ],
          },
          {
            title: 'Mandatory key indicator',
            fields: [
              {
                id: 'emt.146',
                row: 146,
                label: 'S.8 Energy consumption',
                type: 'energy',
                qname: 'mica:EnergyConsumption',
                required: true,
                description:
                  'Total amount of energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in kilowatt-hours per calendar year',
                requirement:
                  'The value of "S.8 Energy consumption" must be provided.',
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'emt.148',
                row: 148,
                label: 'S.9 Energy consumption sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfEnergyConsumptionSourcesAndMethodologiesExplanatory',
                required: true,
                description:
                  'Sources and methodologies used in relation to the information reported in field S.8',
                requirement:
                  'The value of "S.9 Energy consumption sources and methodologies" must be provided.',
              },
            ],
          },
          {
            title: 'Supplementary key indicators',
            fields: [
              {
                id: 'emt.151',
                row: 151,
                label: 'S.10 Renewable energy consumption',
                type: 'percent',
                qname: 'mica:RenewableEnergyConsumptionPercentage',
                required: false,
                description:
                  'Share of energy from renewable sources, used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed as a percentage of the total amount of energy used per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'emt.152',
                row: 152,
                label: 'S.11 Energy intensity',
                type: 'energy',
                qname: 'mica:EnergyIntensity',
                required: false,
                description:
                  'Average amount of energy used per validated transaction',
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
              {
                id: 'emt.153',
                row: 153,
                label: 'S.12 Scope 1 DLT GHG emissions - controlled',
                type: 'ghgEmissions',
                qname: 'mica:Scope1DLTGHGEmissionsControlled',
                required: false,
                description:
                  'Scope 1 GHG emissions per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'emt.154',
                row: 154,
                label: 'S.13 Scope 2 DLT GHG emissions - purchased',
                type: 'ghgEmissions',
                qname: 'mica:Scope2DLTGHGEmissionsPurchased',
                required: false,
                description:
                  'Scope 2 GHG emissions, expressed in tCO2e per calendar year for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'emt.155',
                row: 155,
                label: 'S.14 GHG intensity',
                type: 'ghgEmissions',
                qname: 'mica:GHGIntensity',
                required: false,
                description:
                  'Average GHG emissions (scope 1 and scope 2) per validated transaction',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'emt.157',
                row: 157,
                label: 'S.15 Key energy sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfKeyEnergySourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.10 and S.11',
              },
              {
                id: 'emt.158',
                row: 158,
                label: 'S.16 Key GHG sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:DescriptionOfKeyGHGSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.12, S.13 and S.14',
              },
            ],
          },
          {
            title: 'Optional indicators',
            fields: [
              {
                id: 'emt.161',
                row: 161,
                label: 'S. 17 Energy mix',
                type: 'percent',
                qname: 'mica:EnergyMixPercentage',
                required: false,
                description:
                  'Description of the relative contributions of each different primary energy source used for the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed as percentages',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
            ],
          },
          {
            title: 'S.18 Energy use reduction',
            fields: [
              {
                id: 'emt.163',
                row: 163,
                label: 'Energy use reduction target (absolute value)',
                type: 'energy',
                qname: 'mica:EnergyUseReductionTargetAbsoluteValue',
                required: false,
                unitRef: 'utr:kWh',
                decimals: 2,
                scale: 3,
              },
              {
                id: 'emt.164',
                row: 164,
                label: 'Energy use reduction target (percentage)',
                type: 'percent',
                qname: 'mica:EnergyUseReductionTargetPercentage',
                required: false,
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'emt.165',
                row: 165,
                label: 'S.19 Carbon intensity (kgCO2e/kWh)',
                type: 'decimal',
                qname: 'mica:CarbonIntensity',
                required: false,
                description:
                  'Carbon intensity of the energy used for the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'xbrli:pure',
                decimals: 'INF',
                scale: 0,
              },
              {
                id: 'emt.166',
                row: 166,
                label: 'S.20 Scope 3 DLT GHG emissions - value chain',
                type: 'ghgEmissions',
                qname: 'mica:Scope3DLTGHGEmissionsValueChain',
                required: false,
                description:
                  'Scope 3 GHG emissions for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:tCO2e',
                decimals: 0,
                scale: 0,
              },
              {
                id: 'emt.167',
                row: 167,
                label: 'S.21 GHG emissions reduction targets or commitments',
                type: 'textBlock',
                qname:
                  'mica:GHGEmissionsReductionTargetsOrCommitmentsExplanatory',
                required: false,
                description:
                  'GHG emissions reduction targets or commitments, expressed in terms of absolute or relative reduction in GHG emissions over one calendar year',
              },
              {
                id: 'emt.168',
                row: 168,
                label:
                  'S.22 Generation of waste electrical and electronic equipment (WEEE)',
                type: 'mass',
                qname:
                  'mica:GenerationOfWasteElectricalAndElectronicEquipmentWEEE',
                required: false,
                description:
                  'Total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'emt.169',
                row: 169,
                label: 'S.23 Non-recycled WEEE ratio',
                type: 'percent',
                qname: 'mica:NonrecycledWEEEratio',
                required: false,
                description:
                  'Share of the total amount of WEEE generated for the validation of transactions and the maintenance of the integrity of the distributed ledger, not recycled per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'emt.170',
                row: 170,
                label: 'S.24 Generation of hazardous waste',
                type: 'mass',
                qname: 'mica:GenerationOfHazardousWaste',
                required: false,
                description:
                  'Total amount of hazardous waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'emt.171',
                row: 171,
                label: 'S.25 Generation of waste (all types)',
                type: 'mass',
                qname: 'mica:GenerationOfWasteAllTypes',
                required: false,
                description:
                  'Total amount of waste generated by the validation of transactions and the maintenance of the integrity of the distributed ledger',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'emt.172',
                row: 172,
                label: 'S.26 Non-recycled waste ratio (all types)',
                type: 'percent',
                qname: 'mica:NonrecycledWasteRatioAllTypes',
                required: false,
                description:
                  'Share of the total amount of waste generated for the validation of transactions and the maintenance of the integrity of the distributed ledger not recycled per calendar year',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
              {
                id: 'emt.173',
                row: 173,
                label: 'S.27 Waste intensity (all types)',
                type: 'mass',
                qname: 'mica:WasteIntensityAllTypes',
                required: false,
                description:
                  'Total amount of waste generated per transaction validated',
                unitRef: 'utr:t',
                decimals: 2,
                scale: 0,
              },
              {
                id: 'emt.174',
                row: 174,
                label:
                  'S.28 Waste reduction targets or commitments (all types)',
                type: 'textBlock',
                qname:
                  'mica:WasteReductionTargetsOrCommitmentsAllTypesExplanatory',
                required: false,
                description:
                  'Waste reduction targets or commitments, expressed in absolute or relative reduction in waste generation over one calendar year',
              },
              {
                id: 'emt.175',
                row: 175,
                label: 'S.29 Impact of use of equipment on natural resources',
                type: 'textBlock',
                qname:
                  'mica:ImpactOfUseOfEquipmentOnNaturalResourcesExplanatory',
                required: false,
                description:
                  'Description of the impact on natural resources of the production, the use and the disposal of the devices of the DLT network nodes',
              },
              {
                id: 'emt.176',
                row: 176,
                label:
                  'S.30 Natural resources use reduction targets or commitments',
                type: 'textBlock',
                qname:
                  'mica:NaturalResourcesUseReductionTargetsOrCommitmentsExplanatory',
                required: false,
                description:
                  'Natural resources use reduction targets or commitments, expressed in absolute or relative reduction in use of natural resources over one calendar year',
              },
              {
                id: 'emt.177',
                row: 177,
                label: 'S.31 Water use',
                type: 'volume',
                qname: 'mica:WaterUse',
                required: false,
                description:
                  'Total water consumption linked to the validation of transactions and the maintenance of the integrity of the distributed ledger, expressed in cubic meters',
                unitRef: 'utr:m3',
                decimals: 4,
                scale: 0,
              },
              {
                id: 'emt.178',
                row: 178,
                label: 'S.32 Non recycled water ratio',
                type: 'percent',
                qname: 'mica:NonRecycledWaterRatio',
                required: false,
                description:
                  'Share of the total water consumed not recycled and not reused linked to the validation of transactions and the maintenance of the integrity of the distributed ledger per calendar year, expressed as a percentage',
                unitRef: 'xbrli:pure',
                decimals: 4,
                scale: -2,
              },
            ],
          },
          {
            title: 'Sources and methodologies',
            fields: [
              {
                id: 'emt.180',
                row: 180,
                label: 'S.33 Other energy sources and methodologies',
                type: 'textBlock',
                qname: 'mica:OtherEnergySourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.17 and S.18',
              },
              {
                id: 'emt.181',
                row: 181,
                label: 'S.34 Other GHG sources and methodologies',
                type: 'textBlock',
                qname: 'mica:OtherGHGSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.19, S.20 and S.21',
              },
              {
                id: 'emt.182',
                row: 182,
                label: 'S.35 Waste sources and methodologies',
                type: 'textBlock',
                qname: 'mica:WasteSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.22, S.23, S.24, S.25, S.26, S.27 and S.28',
              },
              {
                id: 'emt.183',
                row: 183,
                label: 'S.36 Natural resources sources and methodologies',
                type: 'textBlock',
                qname:
                  'mica:NaturalResourcesSourcesAndMethodologiesExplanatory',
                required: false,
                description:
                  'Sources and methodologies used in relation to the information reported in fields S.29, S.30, S.31 and S.32',
              },
            ],
          },
        ],
      },
    ],
    primaryNameField: 'emt.64',
    fallbackNameField: 'emt.140',
    abbreviationField: 'emt.65',
    leiField: 'emt.30',
    alternateIdentifierField: 'emt.31',
    notificationDateField: 'emt.8',
    submissionTypeField: 'emt.79',
  },
}

export const TOKEN_ENUM_OPTIONS: Record<string, TokenOption[]> = {
  ExemptionFromAuthorisation: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NoExemptionExemptionFromAuthorisation',
      name: 'No exemption',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ExemptionInAccordanceWithArticle17ExemptionFromAuthorisation',
      name: 'Exemption in accordance with Article 17',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ExemptionInAccordanceWithArticle16ExemptionFromAuthorisation',
      name: 'Exemption in accordance with Article 16',
    },
  ],
  AssetreferencedTokenWhitePaper: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AssetreferencedTokenWhitePaper',
      name: 'Asset-referenced token white paper',
    },
  ],
  EmoneyTokenWhitePaper: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EmoneyTokenWhitePaper',
      name: 'E-money token white paper',
    },
  ],
  HomeMemberState: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustriaMemberState',
      name: 'Austria',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BelgiumMemberState',
      name: 'Belgium',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BulgariaMemberState',
      name: 'Bulgaria',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatiaMemberState',
      name: 'Croatia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CyprusMemberState',
      name: 'Cyprus',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CzechiaMemberState',
      name: 'Czechia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DenmarkMemberState',
      name: 'Denmark',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EstoniaMemberState',
      name: 'Estonia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinlandMemberState',
      name: 'Finland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FranceMemberState',
      name: 'France',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GermanyMemberState',
      name: 'Germany',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GreeceMemberState',
      name: 'Greece',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#HungaryMemberState',
      name: 'Hungary',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IcelandMemberState',
      name: 'Iceland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IrelandMemberState',
      name: 'Ireland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ItalyMemberState',
      name: 'Italy',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LatviaMemberState',
      name: 'Latvia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LiechtensteinMemberState',
      name: 'Liechtenstein',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LithuaniaMemberState',
      name: 'Lithuania',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LuxembourgMemberState',
      name: 'Luxembourg',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#MaltaMemberState',
      name: 'Malta',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NetherlandsMemberState',
      name: 'Netherlands',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NorwayMemberState',
      name: 'Norway',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PolandMemberState',
      name: 'Poland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PortugalMemberState',
      name: 'Portugal',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RomaniaMemberState',
      name: 'Romania',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SlovakiaMemberState',
      name: 'Slovakia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SloveniaMemberState',
      name: 'Slovenia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SpainMemberState',
      name: 'Spain',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SwedenMemberState',
      name: 'Sweden',
    },
  ],
  HostMemberState: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustriaMemberState',
      name: 'Austria',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BelgiumMemberState',
      name: 'Belgium',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BulgariaMemberState',
      name: 'Bulgaria',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatiaMemberState',
      name: 'Croatia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CyprusMemberState',
      name: 'Cyprus',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CzechiaMemberState',
      name: 'Czechia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DenmarkMemberState',
      name: 'Denmark',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EstoniaMemberState',
      name: 'Estonia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinlandMemberState',
      name: 'Finland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FranceMemberState',
      name: 'France',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GermanyMemberState',
      name: 'Germany',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#GreeceMemberState',
      name: 'Greece',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#HungaryMemberState',
      name: 'Hungary',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IcelandMemberState',
      name: 'Iceland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IrelandMemberState',
      name: 'Ireland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ItalyMemberState',
      name: 'Italy',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LatviaMemberState',
      name: 'Latvia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LiechtensteinMemberState',
      name: 'Liechtenstein',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LithuaniaMemberState',
      name: 'Lithuania',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LuxembourgMemberState',
      name: 'Luxembourg',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#MaltaMemberState',
      name: 'Malta',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NetherlandsMemberState',
      name: 'Netherlands',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NorwayMemberState',
      name: 'Norway',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PolandMemberState',
      name: 'Poland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PortugalMemberState',
      name: 'Portugal',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RomaniaMemberState',
      name: 'Romania',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SlovakiaMemberState',
      name: 'Slovakia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SloveniaMemberState',
      name: 'Slovenia',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SpainMemberState',
      name: 'Spain',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SwedenMemberState',
      name: 'Sweden',
    },
  ],
  CompetentAuthority: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AustrianFinancialMarketAuthorityFMA',
      name: 'Austrian Financial Market Authority (FMA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CommissionbancairefinanciereetdesassurancesCBFA',
      name: 'Commission bancaire, financière et des assurances (CBFA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinancialServicesandMarketsAuthorityFSMA',
      name: 'Financial Services and Markets Authority (FSMA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NationalBankofBelgiumNBB',
      name: 'National Bank of Belgium (NBB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BulgarianNationalBankBNB',
      name: 'Bulgarian National Bank (BNB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinancialSupervisionCommissionFSC',
      name: 'Financial Supervision Commission (FSC)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CentralBankofCyprusCBC',
      name: 'Central Bank of Cyprus (CBC)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CyprusSecuritiesandExchangeCommissionCySEC',
      name: 'Cyprus Securities and Exchange Commission (CySEC)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CzechNationalBankCNB',
      name: 'Czech National Bank (CNB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FederalFinancialSupervisoryAuthorityBaFin',
      name: 'Federal Financial Supervisory Authority (BaFin)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#Bundesbank',
      name: 'Bundesbank',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#Finanstilsynet',
      name: 'Finanstilsynet',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EstonianFinancialSupervisionandResolutionAuthorityEFSRA',
      name: 'Estonian Financial Supervision and Resolution Authority (EFSRA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BancodeEspana',
      name: 'Banco de Espana',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ComisionNacionaldelMercadodeValoresCNMV',
      name: 'Comisión Nacional del Mercado de Valores (CNMV)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EuropeanBankingAuthorityEBA',
      name: 'European Banking Authority (EBA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#EuropeanSecuritiesandMarketsAuthorityESMA',
      name: 'European Securities and Markets Authority (ESMA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BankingSupervisionOfficeBSO',
      name: 'Banking Supervision Office (BSO)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinanssivalvontaFIN-FSA',
      name: 'Finanssivalvonta (FIN-FSA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AutoritedeControlePrudentieletdeResolutionACPR',
      name: 'Autorité de Contrôle Prudentiel et de Résolution (ACPR)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AutoritedesMarchesFinanciersAMF',
      name: 'Autorité des Marchés Financiers (AMF)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BankofGreece',
      name: 'Bank of Greece',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#HellenicCapitalMarketCommissionHCMC',
      name: 'Hellenic Capital Market Commission (HCMC)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatianFinancialServicesSupervisoryAgencyHANFA',
      name: 'Croatian Financial Services Supervisory Agency (HANFA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CroatianNationalBankHNB',
      name: 'Croatian National Bank (HNB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CentralBankofHungaryMNB',
      name: 'Central Bank of Hungary (MNB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CentralBankofIrelandCBI',
      name: 'Central Bank of Ireland (CBI)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#IcelandFinancialSupervisoryAuthorityFME',
      name: 'Iceland Financial Supervisory Authority (FME)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CentralBankofIceland',
      name: 'Central Bank of Iceland',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BancadItalia',
      name: "Banca d'Italia",
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CommissioneNazionaleperleSocietaelaBorsaCONSOB',
      name: 'Commissione Nazionale per le Societa e la Borsa (CONSOB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinanzmarktaufsichtFMA',
      name: 'Finanzmarktaufsicht (FMA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BankofLithuaniaLSC',
      name: 'Bank of Lithuania (LSC)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CommissiondeSurveillanceduSecteurFinancierCSSF',
      name: 'Commission de Surveillance du Secteur Financier (CSSF)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#LatvijasBanka',
      name: 'Latvijas Banka',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#MaltaFinancialServicesAuthorityMFSA',
      name: 'Malta Financial Services Authority (MFSA)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NetherlandsAuthorityfortheFinancialMarketsAFM',
      name: 'Netherlands Authority for the Financial Markets (AFM)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DeNederlandscheBankDNB',
      name: 'De Nederlandsche Bank (DNB)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CreditSupervisoryAuthority',
      name: 'Credit Supervisory Authority',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NorwegianFinancialSupervisoryAuthorityFinanstilsynet',
      name: 'Norwegian Financial Supervisory Authority  (Finanstilsynet)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#PolishFinancialSupervisoryAuthorityKNF',
      name: 'Polish Financial Supervisory Authority (KNF)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BancodePortugal',
      name: 'Banco de Portugal',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ComissaodoMercadodeValoresMobiliariosCMVM',
      name: 'Comissão do Mercado de Valores Mobiliários (CMVM)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NationalBankofRomaniaBNR',
      name: 'National Bank of Romania (BNR)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RomanianFinancialSupervisoryAuthority',
      name: 'Romanian Financial Supervisory Authority',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#FinansinspektionenFI',
      name: 'Finansinspektionen (FI)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#BankaSlovenije',
      name: 'Banka Slovenije',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#SecuritiesMarketAgencyATVP',
      name: 'Securities Market Agency (ATVP)',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NationalBankofSlovakiaNBS',
      name: 'National Bank of Slovakia (NBS)',
    },
  ],
  Currency: [
    {
      code: 'http://www.xbrl.org/2003/iso4217#ADP',
      name: 'Andorran Peseta (before 2003-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AED',
      name: 'UAE Dirham',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AFA',
      name: 'Afghani (before 2003-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AFN',
      name: 'Afghani',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ALK',
      name: 'Old Lek (before 1989-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ALL',
      name: 'Lek',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AMD',
      name: 'Armenian Dram',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ANG',
      name: 'Netherlands Antillean Guilder',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AOA',
      name: 'Kwanza',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AOK',
      name: 'Kwanza (before 1991-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AON',
      name: 'New Kwanza (before 2000-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AOR',
      name: 'Kwanza Reajustado (before 2000-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ARA',
      name: 'Austral (before 1992-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ARP',
      name: 'Peso Argentino (before 1985-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ARS',
      name: 'Argentine Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ARY',
      name: 'Peso (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ATS',
      name: 'Schilling (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AUD',
      name: 'Australian Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AWG',
      name: 'Aruban Florin',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AYM',
      name: 'Azerbaijan Manat (before 2005-10)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AZM',
      name: 'Azerbaijanian Manat (before 2005-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#AZN',
      name: 'Azerbaijan Manat',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BAD',
      name: 'Dinar (before 1998-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BAM',
      name: 'Convertible Mark',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BBD',
      name: 'Barbados Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BDT',
      name: 'Taka',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BEC',
      name: 'Convertible Franc (before 1990-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BEF',
      name: 'Belgian Franc (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BEL',
      name: 'Financial Franc (before 1990-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BGJ',
      name: 'Lev A/52 (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BGK',
      name: 'Lev A/62 (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BGL',
      name: 'Lev (before 2003-11)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BGN',
      name: 'Bulgarian Lev',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BHD',
      name: 'Bahraini Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BIF',
      name: 'Burundi Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BMD',
      name: 'Bermudian Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BND',
      name: 'Brunei Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BOB',
      name: 'Boliviano',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BOP',
      name: 'Peso boliviano (before 1987-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRB',
      name: 'Cruzeiro (before 1986-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRC',
      name: 'Cruzado (before 1989-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRE',
      name: 'Cruzeiro (before 1993-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRL',
      name: 'Brazilian Real',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRN',
      name: 'New Cruzado (before 1990-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BRR',
      name: 'Cruzeiro Real (before 1994-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BSD',
      name: 'Bahamian Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BTN',
      name: 'Ngultrum',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BUK',
      name: 'Kyat (before 1990-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BWP',
      name: 'Pula',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BYB',
      name: 'Belarusian Ruble (before 2001-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BYN',
      name: 'Belarusian Ruble',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BYR',
      name: 'Belarusian Ruble (before 2017-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#BZD',
      name: 'Belize Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CAD',
      name: 'Canadian Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CDF',
      name: 'Congolese Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CHC',
      name: 'WIR Franc (for electronic) (before 2004-11)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CHF',
      name: 'Swiss Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CLP',
      name: 'Chilean Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CNY',
      name: 'Yuan Renminbi',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#COP',
      name: 'Colombian Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CRC',
      name: 'Costa Rican Colon',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CSD',
      name: 'Serbian Dinar (before 2006-10)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CSJ',
      name: 'Krona A/53 (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CSK',
      name: 'Koruna (before 1993-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CUC',
      name: 'Peso Convertible',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CUP',
      name: 'Cuban Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CVE',
      name: 'Cabo Verde Escudo',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CYP',
      name: 'Cyprus Pound (before 2008-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#CZK',
      name: 'Czech Koruna',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DDM',
      name: 'Mark der DDR (before 1990-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DEM',
      name: 'Deutsche Mark (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DJF',
      name: 'Djibouti Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DKK',
      name: 'Danish Krone',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DOP',
      name: 'Dominican Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#DZD',
      name: 'Algerian Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ECS',
      name: 'Sucre (before 2000-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ECV',
      name: 'Unidad de Valor Constante (UVC) (before 2000-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#EEK',
      name: 'Kroon (before 2011-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#EGP',
      name: 'Egyptian Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ERN',
      name: 'Nakfa',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ESA',
      name: 'Spanish Peseta (before 1981-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ESB',
      name: '"A" Account (convertible Peseta Account) (before 1994-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ESP',
      name: 'Spanish Peseta (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ETB',
      name: 'Ethiopian Birr',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#EUR',
      name: 'Euro',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#FIM',
      name: 'Markka (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#FJD',
      name: 'Fiji Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#FKP',
      name: 'Falkland Islands Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#FRF',
      name: 'French Franc (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GBP',
      name: 'Pound Sterling',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GEK',
      name: 'Georgian Coupon (before 1995-10)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GEL',
      name: 'Lari',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GHC',
      name: 'Cedi (before 2008-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GHP',
      name: 'Ghana Cedi (before 2007-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GHS',
      name: 'Ghana Cedi',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GIP',
      name: 'Gibraltar Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GMD',
      name: 'Dalasi',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GNE',
      name: 'Syli (before 1989-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GNF',
      name: 'Guinean Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GNS',
      name: 'Syli (before 1986-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GQE',
      name: 'Ekwele (before 1986-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GRD',
      name: 'Drachma (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GTQ',
      name: 'Quetzal',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GWE',
      name: 'Guinea Escudo (before 1981-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GWP',
      name: 'Guinea-Bissau Peso (before 1997-05)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#GYD',
      name: 'Guyana Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HKD',
      name: 'Hong Kong Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HNL',
      name: 'Lempira',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HRD',
      name: 'Croatian Dinar (before 1995-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HRK',
      name: 'Kuna (before 2023-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HTG',
      name: 'Gourde',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#HUF',
      name: 'Forint',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#IDR',
      name: 'Rupiah',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#IEP',
      name: 'Irish Pound (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ILP',
      name: 'Pound (before 1981-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ILR',
      name: 'Old Shekel (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ILS',
      name: 'New Israeli Sheqel',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#INR',
      name: 'Indian Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#IQD',
      name: 'Iraqi Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#IRR',
      name: 'Iranian Rial',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ISJ',
      name: 'Old Krona (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ISK',
      name: 'Iceland Krona',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ITL',
      name: 'Italian Lira (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#JMD',
      name: 'Jamaican Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#JOD',
      name: 'Jordanian Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#JPY',
      name: 'Yen',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KES',
      name: 'Kenyan Shilling',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KGS',
      name: 'Som',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KHR',
      name: 'Riel',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KMF',
      name: 'Comorian Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KPW',
      name: 'North Korean Won',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KRW',
      name: 'Won',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KWD',
      name: 'Kuwaiti Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KYD',
      name: 'Cayman Islands Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#KZT',
      name: 'Tenge',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LAJ',
      name: 'Pathet Lao Kip (before 1979-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LAK',
      name: 'Lao Kip',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LBP',
      name: 'Lebanese Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LKR',
      name: 'Sri Lanka Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LRD',
      name: 'Liberian Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LSL',
      name: 'Loti',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LSM',
      name: 'Loti (before 1985-05)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LTL',
      name: 'Lithuanian Litas (before 2014-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LTT',
      name: 'Talonas (before 1993-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LUC',
      name: 'Luxembourg Convertible Franc (before 1990-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LUF',
      name: 'Luxembourg Franc (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LUL',
      name: 'Luxembourg Financial Franc (before 1990-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LVL',
      name: 'Latvian Lats (before 2014-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LVR',
      name: 'Latvian Ruble (before 1994-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#LYD',
      name: 'Libyan Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MAD',
      name: 'Moroccan Dirham',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MDL',
      name: 'Moldovan Leu',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MGA',
      name: 'Malagasy Ariary',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MGF',
      name: 'Malagasy Franc (before 2004-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MKD',
      name: 'Denar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MLF',
      name: 'Mali Franc (before 1984-11)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MMK',
      name: 'Kyat',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MNT',
      name: 'Tugrik',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MOP',
      name: 'Pataca',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MRO',
      name: 'Ouguiya (before 2017-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MRU',
      name: 'Ouguiya',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MTL',
      name: 'Maltese Lira (before 2008-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MTP',
      name: 'Maltese Pound (before 1983-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MUR',
      name: 'Mauritius Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MVQ',
      name: 'Maldive Rupee (before 1989-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MVR',
      name: 'Rufiyaa',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MWK',
      name: 'Malawi Kwacha',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MXN',
      name: 'Mexican Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MXP',
      name: 'Mexican Peso (before 1993-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MYR',
      name: 'Malaysian Ringgit',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MZE',
      name: 'Mozambique Escudo (before 1981-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MZM',
      name: 'Mozambique Metical (before 2006-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#MZN',
      name: 'Mozambique Metical',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NAD',
      name: 'Namibia Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NGN',
      name: 'Naira',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NIC',
      name: 'Cordoba (before 1990-10)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NIO',
      name: 'Cordoba Oro',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NLG',
      name: 'Netherlands Guilder (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NOK',
      name: 'Norwegian Krone',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NPR',
      name: 'Nepalese Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#NZD',
      name: 'New Zealand Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#OMR',
      name: 'Rial Omani',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PAB',
      name: 'Balboa',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PEH',
      name: 'Sol (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PEI',
      name: 'Inti (before 1991-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PEN',
      name: 'Sol',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PES',
      name: 'Sol (before 1986-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PGK',
      name: 'Kina',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PHP',
      name: 'Philippine Peso',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PKR',
      name: 'Pakistan Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PLN',
      name: 'Zloty',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PLZ',
      name: 'Zloty (before 1997-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PTE',
      name: 'Portuguese Escudo (before 2002-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#PYG',
      name: 'Guarani',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#QAR',
      name: 'Qatari Rial',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RHD',
      name: 'Rhodesian Dollar (before 1981-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ROK',
      name: 'Leu A/52 (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ROL',
      name: 'Old Leu (before 2005-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RON',
      name: 'Romanian Leu',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RSD',
      name: 'Serbian Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RUB',
      name: 'Russian Ruble',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RUR',
      name: 'Russian Ruble (before 2004-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#RWF',
      name: 'Rwanda Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SAR',
      name: 'Saudi Riyal',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SBD',
      name: 'Solomon Islands Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SCR',
      name: 'Seychelles Rupee',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SDD',
      name: 'Sudanese Dinar (before 2007-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SDG',
      name: 'Sudanese Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SDP',
      name: 'Sudanese Pound (before 1998-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SEK',
      name: 'Swedish Krona',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SGD',
      name: 'Singapore Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SHP',
      name: 'Saint Helena Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SIT',
      name: 'Tolar (before 2007-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SKK',
      name: 'Slovak Koruna (before 2009-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SLE',
      name: 'Leone',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SLL',
      name: 'Leone (before 2023-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SOS',
      name: 'Somali Shilling',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SRD',
      name: 'Surinam Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SRG',
      name: 'Surinam Guilder (before 2003-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SSP',
      name: 'South Sudanese Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#STD',
      name: 'Dobra (before 2017-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#STN',
      name: 'Dobra',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SUR',
      name: 'Rouble (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SVC',
      name: 'El Salvador Colon',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SYP',
      name: 'Syrian Pound',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#SZL',
      name: 'Lilangeni',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#THB',
      name: 'Baht',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TJR',
      name: 'Tajik Ruble (before 2001-04)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TJS',
      name: 'Somoni',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TMM',
      name: 'Turkmenistan Manat (before 2009-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TMT',
      name: 'Turkmenistan New Manat',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TND',
      name: 'Tunisian Dinar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TOP',
      name: 'Pa’anga',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TPE',
      name: 'Timor Escudo (before 2002-11)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TRL',
      name: 'Old Turkish Lira (before 2005-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TRY',
      name: 'Turkish Lira',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TTD',
      name: 'Trinidad and Tobago Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TWD',
      name: 'New Taiwan Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#TZS',
      name: 'Tanzanian Shilling',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UAH',
      name: 'Hryvnia',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UAK',
      name: 'Karbovanet (before 1996-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UGS',
      name: 'Uganda Shilling (before 1987-05)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UGW',
      name: 'Old Shilling (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UGX',
      name: 'Uganda Shilling',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#USD',
      name: 'US Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#USS',
      name: 'US Dollar (Same day) (before 2014-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UYN',
      name: 'Old Uruguay Peso (before 1989-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UYP',
      name: 'Uruguayan Peso (before 1993-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UYU',
      name: 'Peso Uruguayo',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UYW',
      name: 'Unidad Previsional',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#UZS',
      name: 'Uzbekistan Sum',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VEB',
      name: 'Bolivar (before 2008-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VED',
      name: 'Bolívar Soberano (VED)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VEF',
      name: 'Bolívar (before 2018-08)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VES',
      name: 'Bolívar Soberano (VES)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VNC',
      name: 'Old Dong (before 1990-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VND',
      name: 'Dong',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#VUV',
      name: 'Vatu',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#WST',
      name: 'Tala',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XAF',
      name: 'CFA Franc BEAC',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XCD',
      name: 'East Caribbean Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XEU',
      name: 'European Currency Unit (E.C.U) (before 1999-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XOF',
      name: 'CFA Franc BCEAO',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XPF',
      name: 'CFP Franc',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#XSU',
      name: 'Sucre',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#YDD',
      name: 'Yemeni Dinar (before 1991-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#YER',
      name: 'Yemeni Rial',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#YUD',
      name: 'New Yugoslavian Dinar (before 1990-01)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#YUM',
      name: 'New Dinar (before 2003-07)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#YUN',
      name: 'Yugoslavian Dinar (before 1995-11)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZAL',
      name: 'Financial Rand (before 1995-03)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZAR',
      name: 'Rand',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZMK',
      name: 'Zambian Kwacha (before 2012-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZMW',
      name: 'Zambian Kwacha',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZRN',
      name: 'New Zaire (before 1999-06)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZRZ',
      name: 'Zaire (before 1994-02)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZWC',
      name: 'Rhodesian Dollar (before 1989-12)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZWD',
      name: 'Zimbabwe Dollar (before 2008-08)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZWL',
      name: 'Zimbabwe Dollar',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZWN',
      name: 'Zimbabwe Dollar (new) (before 2006-09)',
    },
    {
      code: 'http://www.xbrl.org/2003/iso4217#ZWR',
      name: 'Zimbabwe Dollar (before 2009-06)',
    },
  ],
  TargetedHolder: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ProfessionalInvestors',
      name: 'Professional investors',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#RetailInvestors',
      name: 'Retail investors',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AllTypesOfInvestors',
      name: 'All types of investors',
    },
  ],
  PlacementForm: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#WithAFirmCommitmentBasisPlacementForm',
      name: 'With a firm commitment basis',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#WithoutAFirmCommitmentBasisPlacementForm',
      name: 'Without a firm commitment basis',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NotApplicablePlacementForm',
      name: 'Not applicable',
    },
  ],
  SubmissionType: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#NewTypeOfSubmission',
      name: 'New',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ModifyTypeOfSubmission',
      name: 'Modify',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#ErrorTypeOfSubmission',
      name: 'Error',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CorrectionTypeOfSubmission',
      name: 'Correction',
    },
  ],
  Country: [
    {
      code: 'https://xbrl.org/2024/iso3166#AD',
      name: 'Andorra',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AE',
      name: 'United Arab Emirates',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AF',
      name: 'Afghanistan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AG',
      name: 'Antigua and Barbuda',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AI',
      name: 'Anguilla',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AL',
      name: 'Albania',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AM',
      name: 'Armenia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AN',
      name: 'Netherlands Antilles (before 2010-12-15)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AO',
      name: 'Angola',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AQ',
      name: 'Antarctica',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AR',
      name: 'Argentina',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AS',
      name: 'American Samoa',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AT',
      name: 'Austria',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AU',
      name: 'Australia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AW',
      name: 'Aruba',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AX',
      name: 'Åland Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#AZ',
      name: 'Azerbaijan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BA',
      name: 'Bosnia and Herzegovina',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BB',
      name: 'Barbados',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BD',
      name: 'Bangladesh',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BE',
      name: 'Belgium',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BF',
      name: 'Burkina Faso',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BG',
      name: 'Bulgaria',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BH',
      name: 'Bahrain',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BI',
      name: 'Burundi',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BJ',
      name: 'Benin',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BL',
      name: 'Saint Barthélemy',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BM',
      name: 'Bermuda',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BN',
      name: 'Brunei Darussalam',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BO',
      name: 'Bolivia (Plurinational State of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BQ',
      name: 'Bonaire, Sint Eustatius and Saba',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BR',
      name: 'Brazil',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BS',
      name: 'Bahamas',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BT',
      name: 'Bhutan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BU',
      name: 'Burma (before 1989-12-15)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BV',
      name: 'Bouvet Island',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BW',
      name: 'Botswana',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BY',
      name: 'Belarus',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#BZ',
      name: 'Belize',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CA',
      name: 'Canada',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CC',
      name: 'Cocos (Keeling) Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CD',
      name: 'Congo (the Democratic Republic of the)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CF',
      name: 'Central African Republic',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CG',
      name: 'Congo',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CH',
      name: 'Switzerland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CI',
      name: "Côte d'Ivoire",
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CK',
      name: 'Cook Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CL',
      name: 'Chile',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CM',
      name: 'Cameroon',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CN',
      name: 'China',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CO',
      name: 'Colombia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CR',
      name: 'Costa Rica',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CS',
      name: 'Serbia and Montenegro (before 2006-09-26)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CU',
      name: 'Cuba',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CV',
      name: 'Cabo Verde',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CW',
      name: 'Curaçao',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CX',
      name: 'Christmas Island',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CY',
      name: 'Cyprus',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#CZ',
      name: 'Czechia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DE',
      name: 'Germany',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DJ',
      name: 'Djibouti',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DK',
      name: 'Denmark',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DM',
      name: 'Dominica',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DO',
      name: 'Dominican Republic',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#DZ',
      name: 'Algeria',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#EC',
      name: 'Ecuador',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#EE',
      name: 'Estonia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#EG',
      name: 'Egypt',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#EH',
      name: 'Western Sahara*',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ER',
      name: 'Eritrea',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ES',
      name: 'Spain',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ET',
      name: 'Ethiopia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FI',
      name: 'Finland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FJ',
      name: 'Fiji',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FK',
      name: 'Falkland Islands (the) [Malvinas]',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FM',
      name: 'Micronesia (Federated States of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FO',
      name: 'Faroe Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#FR',
      name: 'France',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GA',
      name: 'Gabon',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GB',
      name: 'United Kingdom of Great Britain and Northern Ireland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GD',
      name: 'Grenada',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GE',
      name: 'Georgia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GF',
      name: 'French Guiana',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GG',
      name: 'Guernsey',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GH',
      name: 'Ghana',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GI',
      name: 'Gibraltar',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GL',
      name: 'Greenland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GM',
      name: 'Gambia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GN',
      name: 'Guinea',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GP',
      name: 'Guadeloupe',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GQ',
      name: 'Equatorial Guinea',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GR',
      name: 'Greece',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GS',
      name: 'South Georgia and the South Sandwich Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GT',
      name: 'Guatemala',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GU',
      name: 'Guam',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GW',
      name: 'Guinea-Bissau',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#GY',
      name: 'Guyana',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HK',
      name: 'Hong Kong',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HM',
      name: 'Heard Island and McDonald Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HN',
      name: 'Honduras',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HR',
      name: 'Croatia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HT',
      name: 'Haiti',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#HU',
      name: 'Hungary',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ID',
      name: 'Indonesia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IE',
      name: 'Ireland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IL',
      name: 'Israel',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IM',
      name: 'Isle of Man',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IN',
      name: 'India',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IO',
      name: 'British Indian Ocean Territory',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IQ',
      name: 'Iraq',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IR',
      name: 'Iran (Islamic Republic of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IS',
      name: 'Iceland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#IT',
      name: 'Italy',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#JE',
      name: 'Jersey',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#JM',
      name: 'Jamaica',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#JO',
      name: 'Jordan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#JP',
      name: 'Japan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KE',
      name: 'Kenya',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KG',
      name: 'Kyrgyzstan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KH',
      name: 'Cambodia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KI',
      name: 'Kiribati',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KM',
      name: 'Comoros',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KN',
      name: 'Saint Kitts and Nevis',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KP',
      name: "Korea (the Democratic People's Republic of)",
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KR',
      name: 'Korea (the Republic of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KW',
      name: 'Kuwait',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KY',
      name: 'Cayman Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#KZ',
      name: 'Kazakhstan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LA',
      name: "Lao People's Democratic Republic",
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LB',
      name: 'Lebanon',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LC',
      name: 'Saint Lucia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LI',
      name: 'Liechtenstein',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LK',
      name: 'Sri Lanka',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LR',
      name: 'Liberia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LS',
      name: 'Lesotho',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LT',
      name: 'Lithuania',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LU',
      name: 'Luxembourg',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LV',
      name: 'Latvia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#LY',
      name: 'Libya',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MA',
      name: 'Morocco',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MC',
      name: 'Monaco',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MD',
      name: 'Moldova (the Republic of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ME',
      name: 'Montenegro',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MF',
      name: 'Saint Martin (French part)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MG',
      name: 'Madagascar',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MH',
      name: 'Marshall Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MK',
      name: 'North Macedonia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ML',
      name: 'Mali',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MM',
      name: 'Myanmar',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MN',
      name: 'Mongolia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MO',
      name: 'Macao',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MP',
      name: 'Northern Mariana Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MQ',
      name: 'Martinique',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MR',
      name: 'Mauritania',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MS',
      name: 'Montserrat',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MT',
      name: 'Malta',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MU',
      name: 'Mauritius',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MV',
      name: 'Maldives',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MW',
      name: 'Malawi',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MX',
      name: 'Mexico',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MY',
      name: 'Malaysia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#MZ',
      name: 'Mozambique',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NA',
      name: 'Namibia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NC',
      name: 'New Caledonia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NE',
      name: 'Niger',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NF',
      name: 'Norfolk Island',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NG',
      name: 'Nigeria',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NI',
      name: 'Nicaragua',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NL',
      name: 'Netherlands (Kingdom of the)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NO',
      name: 'Norway',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NP',
      name: 'Nepal',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NR',
      name: 'Nauru',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NT',
      name: 'Neutral Zone (before 1993-07-12)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NU',
      name: 'Niue',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#NZ',
      name: 'New Zealand',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#OM',
      name: 'Oman',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PA',
      name: 'Panama',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PE',
      name: 'Peru',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PF',
      name: 'French Polynesia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PG',
      name: 'Papua New Guinea',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PH',
      name: 'Philippines',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PK',
      name: 'Pakistan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PL',
      name: 'Poland',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PM',
      name: 'Saint Pierre and Miquelon',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PN',
      name: 'Pitcairn',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PR',
      name: 'Puerto Rico',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PS',
      name: 'Palestine, State of',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PT',
      name: 'Portugal',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PW',
      name: 'Palau',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#PY',
      name: 'Paraguay',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#QA',
      name: 'Qatar',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#RE',
      name: 'Réunion',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#RO',
      name: 'Romania',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#RS',
      name: 'Serbia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#RU',
      name: 'Russian Federation',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#RW',
      name: 'Rwanda',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SA',
      name: 'Saudi Arabia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SB',
      name: 'Solomon Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SC',
      name: 'Seychelles',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SD',
      name: 'Sudan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SE',
      name: 'Sweden',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SG',
      name: 'Singapore',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SH',
      name: 'Saint Helena, Ascension and Tristan da Cunha',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SI',
      name: 'Slovenia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SJ',
      name: 'Svalbard and Jan Mayen',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SK',
      name: 'Slovakia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SL',
      name: 'Sierra Leone',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SM',
      name: 'San Marino',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SN',
      name: 'Senegal',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SO',
      name: 'Somalia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SR',
      name: 'Suriname',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SS',
      name: 'South Sudan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ST',
      name: 'Sao Tome and Principe',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SV',
      name: 'El Salvador',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SX',
      name: 'Sint Maarten (Dutch part)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SY',
      name: 'Syrian Arab Republic',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#SZ',
      name: 'Eswatini',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TC',
      name: 'Turks and Caicos Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TD',
      name: 'Chad',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TF',
      name: 'French Southern Territories',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TG',
      name: 'Togo',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TH',
      name: 'Thailand',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TJ',
      name: 'Tajikistan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TK',
      name: 'Tokelau',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TL',
      name: 'Timor-Leste',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TM',
      name: 'Turkmenistan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TN',
      name: 'Tunisia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TO',
      name: 'Tonga',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TP',
      name: 'East Timor (before 2002-05-20)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TR',
      name: 'Türkiye',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TT',
      name: 'Trinidad and Tobago',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TV',
      name: 'Tuvalu',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TW',
      name: 'Taiwan (Province of China)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#TZ',
      name: 'Tanzania, the United Republic of',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#UA',
      name: 'Ukraine',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#UG',
      name: 'Uganda',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#UM',
      name: 'United States Minor Outlying Islands',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#US',
      name: 'United States of America',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#UY',
      name: 'Uruguay',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#UZ',
      name: 'Uzbekistan',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VA',
      name: 'Holy See',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VC',
      name: 'Saint Vincent and the Grenadines',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VE',
      name: 'Venezuela (Bolivarian Republic of)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VG',
      name: 'Virgin Islands (British)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VI',
      name: 'Virgin Islands (U.S.)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VN',
      name: 'Viet Nam',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#VU',
      name: 'Vanuatu',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#WF',
      name: 'Wallis and Futuna',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#WS',
      name: 'Samoa',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#YE',
      name: 'Yemen',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#YT',
      name: 'Mayotte',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#YU',
      name: 'Yugoslavia (before 2003-07-23)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ZA',
      name: 'South Africa',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ZM',
      name: 'Zambia',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ZR',
      name: 'Zaire (before 1997-07-14)',
    },
    {
      code: 'https://xbrl.org/2024/iso3166#ZW',
      name: 'Zimbabwe',
    },
  ],
  TypeOfperson: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#Advisor',
      name: 'Advisor',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#DevelopmentTeam',
      name: 'Development team',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#CryptoassetServiceProvider',
      name: 'Crypto-asset service provider',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OtherPersonInvolvedInImplementation',
      name: 'Other person involved in implementation',
    },
  ],
  AdmissionOffer: [
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#AdmissionToTrading',
      name: 'Admission to trading',
    },
    {
      code: 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#OfferToPublic',
      name: 'Offer to public',
    },
  ],
  CurrencyCode: [
    {
      code: 'AED',
      name: 'AED',
    },
    {
      code: 'AFN',
      name: 'AFN',
    },
    {
      code: 'ALL',
      name: 'ALL',
    },
    {
      code: 'AMD',
      name: 'AMD',
    },
    {
      code: 'ANG',
      name: 'ANG',
    },
    {
      code: 'AOA',
      name: 'AOA',
    },
    {
      code: 'ARS',
      name: 'ARS',
    },
    {
      code: 'AUD',
      name: 'AUD',
    },
    {
      code: 'AWG',
      name: 'AWG',
    },
    {
      code: 'AZN',
      name: 'AZN',
    },
    {
      code: 'BAM',
      name: 'BAM',
    },
    {
      code: 'BBD',
      name: 'BBD',
    },
    {
      code: 'BDT',
      name: 'BDT',
    },
    {
      code: 'BGN',
      name: 'BGN',
    },
    {
      code: 'BHD',
      name: 'BHD',
    },
    {
      code: 'BIF',
      name: 'BIF',
    },
    {
      code: 'BMD',
      name: 'BMD',
    },
    {
      code: 'BND',
      name: 'BND',
    },
    {
      code: 'BOB',
      name: 'BOB',
    },
    {
      code: 'BOV',
      name: 'BOV',
    },
    {
      code: 'BRL',
      name: 'BRL',
    },
    {
      code: 'BSD',
      name: 'BSD',
    },
    {
      code: 'BTN',
      name: 'BTN',
    },
    {
      code: 'BWP',
      name: 'BWP',
    },
    {
      code: 'BYN',
      name: 'BYN',
    },
    {
      code: 'BZD',
      name: 'BZD',
    },
    {
      code: 'CAD',
      name: 'CAD',
    },
    {
      code: 'CDF',
      name: 'CDF',
    },
    {
      code: 'CHE',
      name: 'CHE',
    },
    {
      code: 'CHF',
      name: 'CHF',
    },
    {
      code: 'CHW',
      name: 'CHW',
    },
    {
      code: 'CLF',
      name: 'CLF',
    },
    {
      code: 'CLP',
      name: 'CLP',
    },
    {
      code: 'CNY',
      name: 'CNY',
    },
    {
      code: 'COP',
      name: 'COP',
    },
    {
      code: 'COU',
      name: 'COU',
    },
    {
      code: 'CRC',
      name: 'CRC',
    },
    {
      code: 'CUP',
      name: 'CUP',
    },
    {
      code: 'CVE',
      name: 'CVE',
    },
    {
      code: 'CZK',
      name: 'CZK',
    },
    {
      code: 'DJF',
      name: 'DJF',
    },
    {
      code: 'DKK',
      name: 'DKK',
    },
    {
      code: 'DOP',
      name: 'DOP',
    },
    {
      code: 'DZD',
      name: 'DZD',
    },
    {
      code: 'EGP',
      name: 'EGP',
    },
    {
      code: 'ERN',
      name: 'ERN',
    },
    {
      code: 'ETB',
      name: 'ETB',
    },
    {
      code: 'EUR',
      name: 'EUR',
    },
    {
      code: 'FJD',
      name: 'FJD',
    },
    {
      code: 'FKP',
      name: 'FKP',
    },
    {
      code: 'GBP',
      name: 'GBP',
    },
    {
      code: 'GEL',
      name: 'GEL',
    },
    {
      code: 'GHS',
      name: 'GHS',
    },
    {
      code: 'GIP',
      name: 'GIP',
    },
    {
      code: 'GMD',
      name: 'GMD',
    },
    {
      code: 'GNF',
      name: 'GNF',
    },
    {
      code: 'GTQ',
      name: 'GTQ',
    },
    {
      code: 'GYD',
      name: 'GYD',
    },
    {
      code: 'HKD',
      name: 'HKD',
    },
    {
      code: 'HNL',
      name: 'HNL',
    },
    {
      code: 'HTG',
      name: 'HTG',
    },
    {
      code: 'HUF',
      name: 'HUF',
    },
    {
      code: 'IDR',
      name: 'IDR',
    },
    {
      code: 'ILS',
      name: 'ILS',
    },
    {
      code: 'INR',
      name: 'INR',
    },
    {
      code: 'IQD',
      name: 'IQD',
    },
    {
      code: 'IRR',
      name: 'IRR',
    },
    {
      code: 'ISK',
      name: 'ISK',
    },
    {
      code: 'JMD',
      name: 'JMD',
    },
    {
      code: 'JOD',
      name: 'JOD',
    },
    {
      code: 'JPY',
      name: 'JPY',
    },
    {
      code: 'KES',
      name: 'KES',
    },
    {
      code: 'KGS',
      name: 'KGS',
    },
    {
      code: 'KHR',
      name: 'KHR',
    },
    {
      code: 'KMF',
      name: 'KMF',
    },
    {
      code: 'KPW',
      name: 'KPW',
    },
    {
      code: 'KRW',
      name: 'KRW',
    },
    {
      code: 'KWD',
      name: 'KWD',
    },
    {
      code: 'KYD',
      name: 'KYD',
    },
    {
      code: 'KZT',
      name: 'KZT',
    },
    {
      code: 'LAK',
      name: 'LAK',
    },
    {
      code: 'LBP',
      name: 'LBP',
    },
    {
      code: 'LKR',
      name: 'LKR',
    },
    {
      code: 'LRD',
      name: 'LRD',
    },
    {
      code: 'LSL',
      name: 'LSL',
    },
    {
      code: 'LYD',
      name: 'LYD',
    },
    {
      code: 'MAD',
      name: 'MAD',
    },
    {
      code: 'MDL',
      name: 'MDL',
    },
    {
      code: 'MGA',
      name: 'MGA',
    },
    {
      code: 'MKD',
      name: 'MKD',
    },
    {
      code: 'MMK',
      name: 'MMK',
    },
    {
      code: 'MNT',
      name: 'MNT',
    },
    {
      code: 'MOP',
      name: 'MOP',
    },
    {
      code: 'MRU',
      name: 'MRU',
    },
    {
      code: 'MUR',
      name: 'MUR',
    },
    {
      code: 'MVR',
      name: 'MVR',
    },
    {
      code: 'MWK',
      name: 'MWK',
    },
    {
      code: 'MXN',
      name: 'MXN',
    },
    {
      code: 'MXV',
      name: 'MXV',
    },
    {
      code: 'MYR',
      name: 'MYR',
    },
    {
      code: 'MZN',
      name: 'MZN',
    },
    {
      code: 'NAD',
      name: 'NAD',
    },
    {
      code: 'NGN',
      name: 'NGN',
    },
    {
      code: 'NIO',
      name: 'NIO',
    },
    {
      code: 'NOK',
      name: 'NOK',
    },
    {
      code: 'NPR',
      name: 'NPR',
    },
    {
      code: 'NZD',
      name: 'NZD',
    },
    {
      code: 'OMR',
      name: 'OMR',
    },
    {
      code: 'PAB',
      name: 'PAB',
    },
    {
      code: 'PEN',
      name: 'PEN',
    },
    {
      code: 'PGK',
      name: 'PGK',
    },
    {
      code: 'PHP',
      name: 'PHP',
    },
    {
      code: 'PKR',
      name: 'PKR',
    },
    {
      code: 'PLN',
      name: 'PLN',
    },
    {
      code: 'PYG',
      name: 'PYG',
    },
    {
      code: 'QAR',
      name: 'QAR',
    },
    {
      code: 'RON',
      name: 'RON',
    },
    {
      code: 'RSD',
      name: 'RSD',
    },
    {
      code: 'RUB',
      name: 'RUB',
    },
    {
      code: 'RWF',
      name: 'RWF',
    },
    {
      code: 'SAR',
      name: 'SAR',
    },
    {
      code: 'SBD',
      name: 'SBD',
    },
    {
      code: 'SCR',
      name: 'SCR',
    },
    {
      code: 'SDG',
      name: 'SDG',
    },
    {
      code: 'SEK',
      name: 'SEK',
    },
    {
      code: 'SGD',
      name: 'SGD',
    },
    {
      code: 'SHP',
      name: 'SHP',
    },
    {
      code: 'SLE',
      name: 'SLE',
    },
    {
      code: 'SOS',
      name: 'SOS',
    },
    {
      code: 'SRD',
      name: 'SRD',
    },
    {
      code: 'SSP',
      name: 'SSP',
    },
    {
      code: 'STN',
      name: 'STN',
    },
    {
      code: 'SVC',
      name: 'SVC',
    },
    {
      code: 'SYP',
      name: 'SYP',
    },
    {
      code: 'SZL',
      name: 'SZL',
    },
    {
      code: 'THB',
      name: 'THB',
    },
    {
      code: 'TJS',
      name: 'TJS',
    },
    {
      code: 'TMT',
      name: 'TMT',
    },
    {
      code: 'TND',
      name: 'TND',
    },
    {
      code: 'TOP',
      name: 'TOP',
    },
    {
      code: 'TRY',
      name: 'TRY',
    },
    {
      code: 'TTD',
      name: 'TTD',
    },
    {
      code: 'TWD',
      name: 'TWD',
    },
    {
      code: 'TZS',
      name: 'TZS',
    },
    {
      code: 'UAH',
      name: 'UAH',
    },
    {
      code: 'UGX',
      name: 'UGX',
    },
    {
      code: 'USD',
      name: 'USD',
    },
    {
      code: 'USN',
      name: 'USN',
    },
    {
      code: 'UYI',
      name: 'UYI',
    },
    {
      code: 'UYU',
      name: 'UYU',
    },
    {
      code: 'UYW',
      name: 'UYW',
    },
    {
      code: 'UZS',
      name: 'UZS',
    },
    {
      code: 'VED',
      name: 'VED',
    },
    {
      code: 'VND',
      name: 'VND',
    },
    {
      code: 'VUV',
      name: 'VUV',
    },
    {
      code: 'WST',
      name: 'WST',
    },
    {
      code: 'XAF',
      name: 'XAF',
    },
    {
      code: 'XAG',
      name: 'XAG',
    },
    {
      code: 'XAU',
      name: 'XAU',
    },
    {
      code: 'XBA',
      name: 'XBA',
    },
    {
      code: 'XBB',
      name: 'XBB',
    },
    {
      code: 'XBC',
      name: 'XBC',
    },
    {
      code: 'XBD',
      name: 'XBD',
    },
    {
      code: 'XCD',
      name: 'XCD',
    },
    {
      code: 'XDR',
      name: 'XDR',
    },
    {
      code: 'XOF',
      name: 'XOF',
    },
    {
      code: 'XPD',
      name: 'XPD',
    },
    {
      code: 'XPF',
      name: 'XPF',
    },
    {
      code: 'XPT',
      name: 'XPT',
    },
    {
      code: 'XSU',
      name: 'XSU',
    },
    {
      code: 'XTS',
      name: 'XTS',
    },
    {
      code: 'XUA',
      name: 'XUA',
    },
    {
      code: 'XXX',
      name: 'XXX',
    },
    {
      code: 'YER',
      name: 'YER',
    },
    {
      code: 'ZAR',
      name: 'ZAR',
    },
    {
      code: 'ZMW',
      name: 'ZMW',
    },
    {
      code: 'ZWG',
      name: 'ZWG',
    },
  ],
  Boolean: [
    {
      code: 'true',
      name: 'true',
    },
    {
      code: 'false',
      name: 'false',
    },
  ],
}
