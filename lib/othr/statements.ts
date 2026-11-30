/**
 * Predefined texts of Table 2 (Annex II to Implementing Regulation (EU)
 * 2024/2984), copied verbatim from the Official Journal, including its
 * typography: the warning (07) writes 'crypto –asset' with a space and an en
 * dash, exactly as in the OJ and in ESMA's own Table 2 sample file. Paragraphs
 * are separated by a blank line ('\n\n').
 */
import {
  type ResponsiblePersonRole,
  UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT,
  getResponsibilityStatement,
} from '@/lib/types/whitepaper'

/** 02, worded for the filing role. Empty when no role is chosen. */
export function getStatement02(role: ResponsiblePersonRole | ''): string {
  return getResponsibilityStatement(role)
}

/** 03 Compliance statement in accordance with Article 6(6). */
export const STATEMENT_03 =
  'This crypto-asset white paper complies with Title II of Regulation (EU) 2023/1114 of the European Parliament and of the Council and, to the best of the knowledge of the management body, the information presented in the crypto-asset white paper is fair, clear and not misleading and the crypto-asset white paper makes no omission likely to affect its import.'

/** 04 Statement in accordance with Article 6(5), points (a), (b), (c). */
export const STATEMENT_04 =
  'The crypto-asset referred to in this crypto-asset white paper may lose its value in part or in full, may not always be transferable and may not be liquid.'

/** 05 Statement in accordance with Article 6(5), point (d) (utility tokens only). */
export const STATEMENT_05 = UTILITY_TOKEN_EXCHANGEABILITY_STATEMENT

/** 06 Statement in accordance with Article 6(5), points (e) and (f). */
export const STATEMENT_06 =
  'The crypto-asset referred to in this white paper is not covered by the investor compensation schemes under Directive 97/9/EC of the European Parliament and of the Council or the deposit guarantee schemes under Directive 2014/49/EU of the European Parliament and of the Council.'

/** 07 Warning in accordance with Article 6(7), second subparagraph. */
export const STATEMENT_07 = [
  'Warning',
  'This summary should be read as an introduction to the crypto-asset white paper.',
  'The prospective holder should base any decision to purchase this crypto –asset on the content of the crypto-asset white paper as a whole and not on the summary alone.',
  'The offer to the public of this crypto-asset does not constitute an offer or solicitation to purchase financial instruments and any such offer or solicitation can be made only by means of a prospectus or other offer documents pursuant to the applicable national law.',
  'This crypto-asset white paper does not constitute a prospectus as referred to in Regulation (EU) 2017/1129 of the European Parliament and of the Council or any other offer document pursuant to Union or national law.',
].join('\n\n')

/** E.15 Reimbursement notice (offers to the public only). */
export const STATEMENT_E15 =
  'Purchasers participating in the offer to the public of crypto-asset will be able to be reimbursed if the minimum target subscription goal is not reached at the end of the offer to the public, if they exercise the right to withdrawal provided for in Article 13 of Regulation (EU) 2023/1114 of the European Parliament and of the Council or if the offer is cancelled'
