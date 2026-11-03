import { generateRegulatoryTokenXHTML } from '@/lib/export/regulatory-token-xhtml-generator'
import { MARKDOWN_FIELDS, markdownToHtml } from '@/lib/markdown'
import type { CountryCode, WhitepaperData } from '@/lib/types/whitepaper'
import {
  EU_COUNTRIES,
  UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT,
  getResponsibilityStatement,
} from '@/lib/types/whitepaper'

// Map country code to XBRL value
function getCountryXBRLValue(code: CountryCode | ''): string {
  if (!code) return ''
  return `https://xbrl.org/2024/iso3166#${code}`
}

// Map country code to display name
function getCountryName(code: CountryCode | ''): string {
  if (!code) return ''
  const country = EU_COUNTRIES.find((c) => c.code === code)
  return country?.name || code
}

// Escape HTML entities
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// Convert newlines to <br /> for XHTML
function textToHtml(text: string): string {
  return escapeHtml(text).replace(/\n/g, '<br />')
}

// Convert field value to HTML — uses markdown for markdown fields, plain text otherwise
function fieldToHtml(text: string, fieldPath: string): string {
  if (MARKDOWN_FIELDS.has(fieldPath)) {
    return markdownToHtml(text)
  }
  return textToHtml(text)
}

// Generate XBRL context for management body members
function generateMemberContexts(
  data: WhitepaperData,
  startCtxId: number
): { contexts: string; nextCtxId: number } {
  let contexts = ''
  let ctxId = startCtxId

  // Part A management members
  for (const member of data.partA.managementBodyMembers) {
    contexts += `
  <xbrli:context id="_ctx${ctxId}">
   <xbrli:entity>
    <xbrli:identifier scheme="http://standards.iso.org/iso/17442">${escapeHtml(data.partA.legalEntityIdentifier || 'UNKNOWN')}</xbrli:identifier>
   </xbrli:entity>
   <xbrli:period><xbrli:startDate>${data.generalInfo.notificationDate || '2025-01-01'}</xbrli:startDate><xbrli:endDate>${data.generalInfo.notificationDate || '2025-12-31'}</xbrli:endDate></xbrli:period>
   <xbrli:scenario>
    <xbrldi:typedMember dimension="mica:LineIdentifierForOfferorsManagementBodyMemberForOtherTokenTypedAxis">
     <mica:lineIdentifierForOfferorsManagementBodyMemberForOtherToken>
         ${member.id}
      </mica:lineIdentifierForOfferorsManagementBodyMemberForOtherToken>
    </xbrldi:typedMember>
   </xbrli:scenario>
  </xbrli:context>`
    ctxId++
  }

  // Part B management members (if different issuer)
  if (data.partB.isDifferentFromOfferor) {
    for (const member of data.partB.managementBodyMembers) {
      contexts += `
  <xbrli:context id="_ctx${ctxId}">
   <xbrli:entity>
    <xbrli:identifier scheme="http://standards.iso.org/iso/17442">${escapeHtml(data.partB.legalEntityIdentifier || data.partA.legalEntityIdentifier || 'UNKNOWN')}</xbrli:identifier>
   </xbrli:entity>
   <xbrli:period><xbrli:startDate>${data.generalInfo.notificationDate || '2025-01-01'}</xbrli:startDate><xbrli:endDate>${data.generalInfo.notificationDate || '2025-12-31'}</xbrli:endDate></xbrli:period>
   <xbrli:scenario>
    <xbrldi:typedMember dimension="mica:LineIdentifierForIssuersManagementBodyMemberForOtherTokenTypedAxis">
     <mica:lineIdentifierForIssuersManagementBodyMemberForOtherToken>
         ${member.id}
      </mica:lineIdentifierForIssuersManagementBodyMemberForOtherToken>
    </xbrldi:typedMember>
   </xbrli:scenario>
  </xbrli:context>`
      ctxId++
    }
  }

  return { contexts, nextCtxId: ctxId }
}

// Generate the main XHTML document
export function generateXHTML(data: WhitepaperData, logoData?: string): string {
  if (data.tokenType === 'ART' || data.tokenType === 'EMT') {
    return generateRegulatoryTokenXHTML(data, logoData)
  }

  const lei = data.partA.legalEntityIdentifier || 'UNKNOWN'
  const tokenId =
    data.partF.digitalTokenIdentifier || data.partD.abbreviation || 'TOKEN'
  const startDate = data.generalInfo.notificationDate || '2025-01-01'
  const endDate = data.generalInfo.notificationDate || '2025-12-31'

  const { contexts: memberContexts } = generateMemberContexts(data, 2)

  // Pre-filled legal statements
  const complianceStatement = `This crypto-asset white paper complies with Title II of Regulation (EU) 2023/1114 of the European Parliament and of the Council and, to the best of the knowledge of the management body, the information presented in the crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.`

  const potentialRisksStatement = `The crypto-asset referred to in this crypto-asset white paper may lose its value in part or in full, may not always be transferable and may not be liquid`

  const compensationStatement = `The crypto-asset referred to in this white paper is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.`

  const warningStatement = `Warning

This summary should be read as an introduction to the crypto-asset white paper.

The prospective holder should base any decision to purchase this crypto –asset on the content of the crypto-asset white paper as a whole and not on the summary alone.

The offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.

This crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.`

  return `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"
   xmlns:xbrli="http://www.xbrl.org/2003/instance"
   xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
   xmlns:xbrldi="http://xbrl.org/2006/xbrldi"
   xmlns:link="http://www.xbrl.org/2003/linkbase"
   xmlns:xlink="http://www.w3.org/1999/xlink"
   xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
   xmlns:mica="https://www.esma.europa.eu/taxonomy/2025-03-31/mica/"
   xmlns:ixt4="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
   xmlns:utr="http://www.xbrl.org/2009/utr"
   xml:lang="en"
>
<!-- MiCA White Paper Generator - OTHR Tokens -->
<head>
   <title>White Paper Report - ${escapeHtml(data.partD.projectName || 'Crypto-Asset')}</title>
   <style type="text/css">
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 20px; }
      h1 { color: #0E2841; font-size: 24px; border-bottom: 2px solid #072A44; padding-bottom: 10px; }
      h2 { color: #0E2841; font-size: 18px; margin-top: 30px; background: #f5f5f5; padding: 10px; border-left: 4px solid #072A44; }
      h3 { color: #0E2841; font-size: 16px; margin-top: 20px; }
      .section { margin-bottom: 30px; }
      .field { margin-bottom: 15px; }
      .field-label { font-weight: bold; color: #555; display: block; margin-bottom: 4px; }
      .field-value { background: #fafafa; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
      .header-info { background: #072A44; color: white; padding: 20px; margin-bottom: 30px; }
      .header-info h1 { color: white; border: none; margin: 0; }
      .toc { background: #f9f9f9; padding: 20px; margin-bottom: 30px; border: 1px solid #ddd; }
      .toc a { color: #0066cc; text-decoration: none; }
      .toc a:hover { text-decoration: underline; }
      .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
      .member-card { background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 4px; }
      .header-logo { height: 120px; width: auto; margin-bottom: 16px; }
      .field-value h2 { color: #0E2841; font-size: 16px; margin: 12px 0 6px 0; background: none; padding: 0; border: none; }
      .field-value h3 { color: #0E2841; font-size: 14px; margin: 10px 0 4px 0; }
      .field-value ul, .field-value ol { margin: 6px 0; padding-left: 24px; }
      .field-value li { margin-bottom: 2px; }
      .field-value p { margin: 6px 0; }
      .field-value a { color: #0066cc; text-decoration: underline; }
      .field-value strong { font-weight: bold; }
      .field-value em { font-style: italic; }
   </style>
</head>
<body>
<div class="header-info">
  ${logoData ? `<img class="header-logo" src="${logoData}" alt="Logo" />` : ''}
  <h1>White paper for crypto-assets other than asset-referenced tokens or e-money tokens</h1>
  <p><strong>Digital Token Identifier:</strong> ${escapeHtml(tokenId)}</p>
  <p><strong>Offeror:</strong> ${escapeHtml(lei)} - ${escapeHtml(data.partA.name)}</p>
  <p><strong>Type of submission:</strong> ${escapeHtml(data.partF.submissionType || 'New')}</p>
</div>

<div class="toc">
  <h2>Table of Contents</h2>
  <ul>
    <li><a href="#general">General Information</a></li>
    <li><a href="#summary">Summary</a></li>
    <li><a href="#partA">Part A - Information about offeror</a></li>
    <li><a href="#partB">Part B - Information about issuer</a></li>
    <li><a href="#partC">Part C - Trading platform operator</a></li>
    <li><a href="#partD">Part D - Token project information</a></li>
    <li><a href="#partE">Part E - Offer/admission to trading</a></li>
    <li><a href="#partF">Part F - Token information</a></li>
    <li><a href="#partG">Part G - Rights and obligations</a></li>
    <li><a href="#partH">Part H - Technology</a></li>
    <li><a href="#partI">Part I - Risks</a></li>
    <li><a href="#partJ">Part J - Sustainability</a></li>
  </ul>
</div>

<!-- General Information -->
<div class="section" id="general">
  <h2>General Information</h2>
  
  <div class="field">
    <span class="field-label">00 Table of content</span>
    <div class="field-value"><ix:nonNumeric name="mica:TableOfContentForOtherTokenWhitePaper" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">true</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">01 Date of notification</span>
    <div class="field-value"><ix:nonNumeric name="mica:DateOfNotificationForOtherTokenWhitePaper" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.generalInfo.notificationDate || 'Not specified')}</ix:nonNumeric></div>
  </div>
  
  ${
    data.generalInfo.responsiblePersonRole
      ? `
  <div class="field">
    <span class="field-label">02 Statement in accordance with Article 6(3)</span>
    <div class="field-value"><ix:nonNumeric name="mica:StatementEnsuringComplianceWithUnderlyingRegulation" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(getResponsibilityStatement(data.generalInfo.responsiblePersonRole))}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.generalInfo.complianceStatement
      ? `
  <div class="field">
    <span class="field-label">03 Compliance statement (Article 6(6))</span>
    <div class="field-value"><ix:nonNumeric name="mica:ComplianceStatementAboutManagementConfirmation" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(complianceStatement)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.generalInfo.potentialRisksStatement
      ? `
  <div class="field">
    <span class="field-label">04 Statement about potential risks (Article 6(5)(a)(b)(c))</span>
    <div class="field-value"><ix:nonNumeric name="mica:StatementAboutPotentialRisks" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(potentialRisksStatement)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  <div class="field">
    <span class="field-label">05 Statement about utility tokens (Article 6(5)(d))</span>
    <div class="field-value">${
      data.partD.utilityTokenClassification === true
        ? `<ix:nonNumeric name="mica:StatementAboutExchangeabilityForOtherToken" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT)}</ix:nonNumeric>`
        : `<ix:nonNumeric name="mica:StatementAboutExchangeabilityForOtherToken" contextRef="_ctx1" format="ixt4:fixed-false" xml:lang="en" escape="false">Not applicable</ix:nonNumeric>`
    }</div>
  </div>
  
  ${
    data.generalInfo.compensationStatement
      ? `
  <div class="field">
    <span class="field-label">06 Statement about compensation (Article 6(5)(e)(f))</span>
    <div class="field-value"><ix:nonNumeric name="mica:StatementAboutCompensationAndGuaranteeForOtherToken" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(compensationStatement)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Summary -->
<div class="section" id="summary">
  <h2>Summary</h2>
  
  ${
    data.summary.warningStatement
      ? `
  <div class="warning">
    <ix:nonNumeric name="mica:ClarificationRegardingOtherTokenOfferTerms" contextRef="_ctx1" format="ixt4:fixed-true" xml:lang="en" escape="false">${textToHtml(warningStatement)}</ix:nonNumeric>
  </div>`
      : ''
  }
  
  ${
    data.summary.cryptoAssetCharacteristics
      ? `
  <div class="field">
    <span class="field-label">08 Characteristics of the crypto-asset</span>
    <div class="field-value"><ix:nonNumeric name="mica:CharacteristicsOfOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.summary.cryptoAssetCharacteristics, 'summary.cryptoAssetCharacteristics')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.summary.utilityTokenInfo
      ? `
  <div class="field">
    <span class="field-label">09 Further information about utility tokens</span>
    <div class="field-value"><ix:nonNumeric name="mica:FurtherInformationAboutUtilityTokensForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.summary.utilityTokenInfo, 'summary.utilityTokenInfo')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.summary.keyOfferInfo
      ? `
  <div class="field">
    <span class="field-label">10 Key information about the offer</span>
    <div class="field-value"><ix:nonNumeric name="mica:KeyInformationAboutOfferToPublicOfOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.summary.keyOfferInfo, 'summary.keyOfferInfo')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part A - Offeror Information -->
<div class="section" id="partA">
  <h2>Part A - Information about offeror or person seeking admission to trading</h2>
  
  <div class="field">
    <span class="field-label">A.1 Name</span>
    <div class="field-value"><ix:nonNumeric name="mica:NameOfOtherTokenOfferor" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.name)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">A.2 Legal form</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsLegalForm" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.legalForm)}</ix:nonNumeric></div>
  </div>
  
  <h3>A.3 Registered address</h3>
  <div class="field">
    <span class="field-label">Address</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsRegisteredAddress" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.registeredAddress.address)}</ix:nonNumeric></div>
  </div>
  <div class="field">
    <span class="field-label">Country</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsRegisteredCountry" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(getCountryName(data.partA.registeredAddress.country))}</ix:nonNumeric></div>
  </div>
  <div class="field">
    <span class="field-label">Sub-division</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsRegisteredCountrySubdivision" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.registeredAddress.subdivision)}</ix:nonNumeric></div>
  </div>
  
  <h3>A.4 Head office</h3>
  <div class="field">
    <span class="field-label">Address</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsHeadOffice" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.headOffice.address)}</ix:nonNumeric></div>
  </div>
  <div class="field">
    <span class="field-label">Country</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsHeadOfficeCountry" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(getCountryName(data.partA.headOffice.country))}</ix:nonNumeric></div>
  </div>
  <div class="field">
    <span class="field-label">Sub-division</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsHeadOfficeCountrySubdivision" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.headOffice.subdivision)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">A.5 Registration date</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsRegistrationDate" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.registrationDate)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">A.6 Legal entity identifier</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsLegalEntityIdentifier" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.legalEntityIdentifier)}</ix:nonNumeric></div>
  </div>
  
  ${
    data.partA.nationalIdentifier
      ? `
  <div class="field">
    <span class="field-label">A.7 Another identifier</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsAnotherIdentifierRequiredPursuantToApplicableNationalLaw" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.nationalIdentifier)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  <div class="field">
    <span class="field-label">A.8 Contact telephone number</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsContactTelephoneNumber" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.contactPhone)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">A.9 E-mail address</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsEmailAddress" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.emailAddress)}</ix:nonNumeric></div>
  </div>
  
  ${
    data.partA.responseTimeDays !== null
      ? `
  <div class="field">
    <span class="field-label">A.10 Response time (days)</span>
    <div class="field-value"><ix:nonFraction name="mica:OfferorsResponseTimeDays" contextRef="_ctx1" unitRef="XBRLI_PURE" decimals="0" scale="0" format="ixt4:num-dot-decimal">${data.partA.responseTimeDays}</ix:nonFraction></div>
  </div>`
      : ''
  }
  
  ${
    data.partA.parentCompany
      ? `
  <div class="field">
    <span class="field-label">A.11 Parent company</span>
    <div class="field-value"><ix:nonNumeric name="mica:IdentificationOfOfferorsParentCompany" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partA.parentCompany)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  <h3>A.12 Members of the management body</h3>
  ${data.partA.managementBodyMembers
    .map(
      (member, index) => `
  <div class="member-card">
    <strong>Member #${index + 1}</strong>
    <div class="field">
      <span class="field-label">Identity</span>
      <div class="field-value"><ix:nonNumeric name="mica:IdentityOfOfferorsManagementBodyMemberForOtherToken" contextRef="_ctx${index + 2}" xml:lang="en" escape="false">${escapeHtml(member.identity)}</ix:nonNumeric></div>
    </div>
    <div class="field">
      <span class="field-label">Business address</span>
      <div class="field-value"><ix:nonNumeric name="mica:BusinessAddressOfOfferorsManagementBodyMemberForOtherToken" contextRef="_ctx${index + 2}" xml:lang="en" escape="false">${escapeHtml(member.businessAddress)}</ix:nonNumeric></div>
    </div>
    <div class="field">
      <span class="field-label">Function</span>
      <div class="field-value"><ix:nonNumeric name="mica:FunctionOfOfferorsManagementBodyMemberForOtherToken" contextRef="_ctx${index + 2}" xml:lang="en" escape="false">${escapeHtml(member.function)}</ix:nonNumeric></div>
    </div>
  </div>`
    )
    .join('')}
  
  <div class="field">
    <span class="field-label">A.13 Business activity</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferorsBusinessActivityExplanatory" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partA.businessActivity, 'partA.businessActivity')}</ix:nonNumeric></div>
  </div>
  
  ${
    data.partA.parentCompanyBusinessActivity
      ? `
  <div class="field">
    <span class="field-label">A.14 Parent company business activity</span>
    <div class="field-value"><ix:nonNumeric name="mica:ParentCompanyBusinessActivityOfOfferorSideExplanatory" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partA.parentCompanyBusinessActivity, 'partA.parentCompanyBusinessActivity')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partA.newlyEstablished !== null
      ? `
  <div class="field">
    <span class="field-label">A.15 Newly established</span>
    <div class="field-value"><ix:nonNumeric name="mica:NewlyEstablishedOfferorsIndicator" contextRef="_ctx1" xml:lang="en" escape="false">${data.partA.newlyEstablished}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partA.financialConditionThreeYears
      ? `
  <div class="field">
    <span class="field-label">A.16 Financial condition for the past three years</span>
    <div class="field-value"><ix:nonNumeric name="mica:InformationAboutOfferorsFinancialConditionForPastThreeYearsExplanatory" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partA.financialConditionThreeYears, 'partA.financialConditionThreeYears')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partA.financialConditionSinceRegistration
      ? `
  <div class="field">
    <span class="field-label">A.17 Financial condition since registration</span>
    <div class="field-value"><ix:nonNumeric name="mica:InformationAboutOfferorsFinancialConditionSinceRegistrationExplanatory" contextRef="_ctx1" xml:lang="en" escape="false">${textToHtml(data.partA.financialConditionSinceRegistration || '')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part B - Issuer Information -->
<div class="section" id="partB">
  <h2>Part B - Information about issuer, if different from offeror</h2>
  
  <div class="field">
    <span class="field-label">B.1 Issuer different from offeror</span>
    <div class="field-value"><ix:nonNumeric name="mica:IssuerDifferentFromOfferrorOrPersonSeekingAdmissionToTrading" contextRef="_ctx1" xml:lang="en" escape="false">${data.partB.isDifferentFromOfferor ?? 'false'}</ix:nonNumeric></div>
  </div>
  
  ${
    data.partB.isDifferentFromOfferor
      ? `
  <div class="field">
    <span class="field-label">B.2 Name</span>
    <div class="field-value"><ix:nonNumeric name="mica:NameOfOtherTokenIssuer" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partB.name)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">B.3 Legal form</span>
    <div class="field-value"><ix:nonNumeric name="mica:IssuersLegalForm" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partB.legalForm)}</ix:nonNumeric></div>
  </div>`
      : '<p>Part B is not applicable - issuer is the same as offeror.</p>'
  }
</div>

<!-- Part C - Trading Platform Operator -->
<div class="section" id="partC">
  <h2>Part C - Information about trading platform operator</h2>
  ${
    data.partC.name
      ? `
  <div class="field">
    <span class="field-label">C.1 Name</span>
    <div class="field-value"><ix:nonNumeric name="mica:NameOfTradingPlatformOperator" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partC.name)}</ix:nonNumeric></div>
  </div>`
      : '<p>Part C is not applicable.</p>'
  }
</div>

<!-- Part D - Token Project -->
<div class="section" id="partD">
  <h2>Part D - Information about other token project</h2>
  
  <div class="field">
    <span class="field-label">D.1 Crypto-asset project name</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenProjectName" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partD.projectName)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">D.2 Crypto-asset name</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenCryptoAssetName" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partD.cryptoAssetName)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">D.3 Abbreviation</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenAbbreviationOrTicker" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partD.abbreviation)}</ix:nonNumeric></div>
  </div>
  
  <div class="field">
    <span class="field-label">D.4 Crypto-asset project description</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenProjectDescription" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partD.projectDescription, 'partD.projectDescription')}</ix:nonNumeric></div>
  </div>
</div>

<!-- Part E - Offer/Admission -->
<div class="section" id="partE">
  <h2>Part E - Information about offer to public or admission to trading</h2>
  
  ${
    data.partE.publicOfferingType
      ? `
  <div class="field">
    <span class="field-label">E.1 Public offering or admission to trading</span>
    <div class="field-value"><ix:nonNumeric name="mica:PublicOfferingOrAdmissionToTradingOfOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partE.publicOfferingType)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partE.reasonsForOffer
      ? `
  <div class="field">
    <span class="field-label">E.2 Reasons for public offer or admission to trading</span>
    <div class="field-value"><ix:nonNumeric name="mica:ReasonsForPublicOfferOrAdmissionToTradingOfOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partE.reasonsForOffer, 'partE.reasonsForOffer')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part F - Token Information -->
<div class="section" id="partF">
  <h2>Part F - Information about other tokens</h2>
  
  ${
    data.partF.cryptoAssetType
      ? `
  <div class="field">
    <span class="field-label">F.1 Crypto-asset type</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenCryptoAssetType" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partF.cryptoAssetType)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  <div class="field">
    <span class="field-label">F.13 Digital token identifier code</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenDigitalTokenIdentifierCode" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partF.digitalTokenIdentifier || tokenId)}</ix:nonNumeric></div>
  </div>
</div>

<!-- Part G - Rights & Obligations -->
<div class="section" id="partG">
  <h2>Part G - Information on rights and obligations</h2>
  
  ${
    data.partG.purchaserRightsObligations
      ? `
  <div class="field">
    <span class="field-label">G.1 Purchaser rights and obligations</span>
    <div class="field-value"><ix:nonNumeric name="mica:PurchaserRightsAndObligationsAttachedToOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partG.purchaserRightsObligations, 'partG.purchaserRightsObligations')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part H - Technology -->
<div class="section" id="partH">
  <h2>Part H - Information on underlying technology</h2>
  
  ${
    data.partH.distributedLedgerTechnology
      ? `
  <div class="field">
    <span class="field-label">H.1 Distributed ledger technology (DLT)</span>
    <div class="field-value"><ix:nonNumeric name="mica:DistributedLedgerTechnologyUsedForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partH.distributedLedgerTechnology)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partH.consensusMechanism
      ? `
  <div class="field">
    <span class="field-label">H.4 Consensus mechanism</span>
    <div class="field-value"><ix:nonNumeric name="mica:ConsensusMechanismUsedForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${escapeHtml(data.partH.consensusMechanism)}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part I - Risks -->
<div class="section" id="partI">
  <h2>Part I - Information on risks</h2>
  
  ${
    data.partI.offerRelatedRisks
      ? `
  <div class="field">
    <span class="field-label">I.1 Offer-related risks</span>
    <div class="field-value"><ix:nonNumeric name="mica:OfferRelatedRisksForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.offerRelatedRisks, 'partI.offerRelatedRisks')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partI.issuerRelatedRisks
      ? `
  <div class="field">
    <span class="field-label">I.2 Issuer-related risks</span>
    <div class="field-value"><ix:nonNumeric name="mica:IssuerRelatedRisksForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.issuerRelatedRisks, 'partI.issuerRelatedRisks')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partI.tokenRelatedRisks
      ? `
  <div class="field">
    <span class="field-label">I.3 Other tokens-related risks</span>
    <div class="field-value"><ix:nonNumeric name="mica:OtherTokenRelatedRisks" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.tokenRelatedRisks, 'partI.tokenRelatedRisks')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partI.projectImplementationRisks
      ? `
  <div class="field">
    <span class="field-label">I.4 Project implementation-related risks</span>
    <div class="field-value"><ix:nonNumeric name="mica:ProjectImplementationRelatedRisksForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.projectImplementationRisks, 'partI.projectImplementationRisks')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partI.technologyRelatedRisks
      ? `
  <div class="field">
    <span class="field-label">I.5 Technology-related risks</span>
    <div class="field-value"><ix:nonNumeric name="mica:TechnologyRelatedRisksForOtherToken" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.technologyRelatedRisks, 'partI.technologyRelatedRisks')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
  
  ${
    data.partI.mitigationMeasures
      ? `
  <div class="field">
    <span class="field-label">I.6 Mitigation measures</span>
    <div class="field-value"><ix:nonNumeric name="mica:MitigationMeasuresForOtherTokenRisks" contextRef="_ctx1" xml:lang="en" escape="false">${fieldToHtml(data.partI.mitigationMeasures, 'partI.mitigationMeasures')}</ix:nonNumeric></div>
  </div>`
      : ''
  }
</div>

<!-- Part J - Sustainability -->
<div class="section" id="partJ">
  <h2>Part J - Information on sustainability indicators</h2>
  
  <h3>J.1 Adverse impacts on climate and other environment-related adverse impacts</h3>
  
  ${
    data.partJ.energyConsumption !== null
      ? `
  <div class="field">
    <span class="field-label">S.8 Energy consumption</span>
    <div class="field-value"><ix:nonFraction name="mica:EnergyConsumptionForOtherToken" contextRef="_ctx1" unitRef="XBRLI_PURE" decimals="0" scale="0" format="ixt4:num-dot-decimal">${data.partJ.energyConsumption}</ix:nonFraction> kWh</div>
  </div>`
      : ''
  }
</div>

<div style="display:none">
  <ix:header>
  <ix:hidden>
         <ix:nonNumeric name="mica:OfferorsRegisteredCountry" contextRef="_ctx1" escape="false">
            ${getCountryXBRLValue(data.partA.registeredAddress.country)}
         </ix:nonNumeric>
         <ix:nonNumeric name="mica:OfferorsHeadOfficeCountry" contextRef="_ctx1" escape="false">
            ${getCountryXBRLValue(data.partA.headOffice.country)}
         </ix:nonNumeric>
         ${
           data.partB.isDifferentFromOfferor
             ? `
         <ix:nonNumeric name="mica:IssuersRegisteredCountry" contextRef="_ctx1" escape="false">
            ${getCountryXBRLValue(data.partB.registeredAddress.country)}
         </ix:nonNumeric>
         <ix:nonNumeric name="mica:IssuersHeadOfficeCountry" contextRef="_ctx1" escape="false">
            ${getCountryXBRLValue(data.partB.headOffice.country)}
         </ix:nonNumeric>`
             : ''
         }
         <ix:nonNumeric name="mica:OtherTokenTypeOfSubmission" contextRef="_ctx1" escape="false">
            https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#${data.partF.submissionType || 'New'}TypeOfSubmission
         </ix:nonNumeric>
         ${
           data.partF.hostMemberStates.length > 0
             ? `
         <ix:nonNumeric name="mica:OtherTokenHostMemberStates" contextRef="_ctx1" escape="false">
            https://www.esma.europa.eu/taxonomy/2025-03-31/mica/#${getCountryName(data.partF.hostMemberStates[0])}MemberState
         </ix:nonNumeric>`
             : ''
         }
    </ix:hidden>
   <ix:references>
      <link:schemaRef xlink:type="simple" xlink:href="https://www.esma.europa.eu/taxonomy/mica/2025-03-31/mica_entry_table_2.xsd"/>
  </ix:references>
  <ix:resources>
  <xbrli:unit id="XBRLI_PURE"><xbrli:measure>xbrli:pure</xbrli:measure></xbrli:unit>
  <xbrli:context id="_ctx1">
   <xbrli:entity>
    <xbrli:identifier scheme="http://standards.iso.org/iso/17442">${escapeHtml(lei)}</xbrli:identifier>
   </xbrli:entity>
   <xbrli:period><xbrli:startDate>${startDate}</xbrli:startDate><xbrli:endDate>${endDate}</xbrli:endDate></xbrli:period>
  </xbrli:context>
  ${memberContexts}
  </ix:resources>
  </ix:header>
  </div>
</body>
</html>`
}
