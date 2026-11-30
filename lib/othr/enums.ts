/**
 * Stored enumeration codes of the OTHR form and the taxonomy members they
 * stand for. Drafts store the short codes (see lib/types/whitepaper.ts); the
 * exporter reports the member URIs. lib/othr/enums.test.ts checks every URI
 * against the generated Table 2 schema.
 */
import { MICA_NAMESPACE } from '@/lib/othr/table2-schema'
import type {
  MemberStateCode,
  PersonType,
  PlacementForm,
  PublicOfferingType,
  SubmissionType,
  TargetedHolders,
} from '@/lib/types/whitepaper'
import { MEMBER_STATES } from '@/lib/types/whitepaper'

function member(name: string): string {
  return `${MICA_NAMESPACE}#${name}`
}

export const SUBMISSION_TYPE_URIS: Record<SubmissionType, string> = {
  New: member('NewTypeOfSubmission'),
  Modify: member('ModifyTypeOfSubmission'),
  Error: member('ErrorTypeOfSubmission'),
  Correction: member('CorrectionTypeOfSubmission'),
}

export const PUBLIC_OFFERING_TYPE_URIS: Record<PublicOfferingType, string> = {
  OfferToPublic: member('OfferToPublic'),
  AdmissionToTrading: member('AdmissionToTrading'),
}

export const TARGETED_HOLDERS_URIS: Record<TargetedHolders, string> = {
  Retail: member('RetailInvestors'),
  Professional: member('ProfessionalInvestors'),
  All: member('AllTypesOfInvestors'),
}

export const PLACEMENT_FORM_URIS: Record<PlacementForm, string> = {
  WithFirmCommitment: member('WithAFirmCommitmentBasisPlacementForm'),
  WithoutFirmCommitment: member('WithoutAFirmCommitmentBasisPlacementForm'),
  NotApplicable: member('NotApplicablePlacementForm'),
}

export const PERSON_TYPE_URIS: Record<PersonType, string> = {
  Advisor: member('Advisor'),
  DevelopmentTeam: member('DevelopmentTeam'),
  CryptoAssetServiceProvider: member('CryptoassetServiceProvider'),
  OtherPersonInvolvedInImplementation: member(
    'OtherPersonInvolvedInImplementation'
  ),
}

/** F.4 has a single member. */
export const WHITE_PAPER_TYPE_URI = member('OtherCryptoassetWhitePaper')
export const WHITE_PAPER_TYPE_LABEL = 'Other crypto-asset token white paper'

/** Taxonomy member names of the home/host Member State domains. */
const MEMBER_STATE_MEMBER_NAMES: Record<MemberStateCode, string> = {
  AT: 'AustriaMemberState',
  BE: 'BelgiumMemberState',
  BG: 'BulgariaMemberState',
  HR: 'CroatiaMemberState',
  CY: 'CyprusMemberState',
  CZ: 'CzechiaMemberState',
  DK: 'DenmarkMemberState',
  EE: 'EstoniaMemberState',
  FI: 'FinlandMemberState',
  FR: 'FranceMemberState',
  DE: 'GermanyMemberState',
  GR: 'GreeceMemberState',
  HU: 'HungaryMemberState',
  IS: 'IcelandMemberState',
  IE: 'IrelandMemberState',
  IT: 'ItalyMemberState',
  LV: 'LatviaMemberState',
  LI: 'LiechtensteinMemberState',
  LT: 'LithuaniaMemberState',
  LU: 'LuxembourgMemberState',
  MT: 'MaltaMemberState',
  NL: 'NetherlandsMemberState',
  NO: 'NorwayMemberState',
  PL: 'PolandMemberState',
  PT: 'PortugalMemberState',
  RO: 'RomaniaMemberState',
  SK: 'SlovakiaMemberState',
  SI: 'SloveniaMemberState',
  ES: 'SpainMemberState',
  SE: 'SwedenMemberState',
}

export function getMemberStateUri(code: MemberStateCode): string {
  return member(MEMBER_STATE_MEMBER_NAMES[code])
}

const MEMBER_STATE_CODES: ReadonlySet<string> = new Set(
  MEMBER_STATES.map((state) => state.code)
)

export function isMemberStateCode(value: unknown): value is MemberStateCode {
  return typeof value === 'string' && MEMBER_STATE_CODES.has(value)
}

export function getMemberStateName(code: MemberStateCode): string {
  return MEMBER_STATES.find((state) => state.code === code)?.name ?? code
}

/** Canonical order for F.19 (the order of MEMBER_STATES), without duplicates. */
export function sortMemberStates(
  codes: readonly MemberStateCode[]
): MemberStateCode[] {
  const selected = new Set(codes)
  return MEMBER_STATES.map((state) => state.code).filter((code) =>
    selected.has(code)
  )
}

/** Typed membership test for the code lists in lib/types/whitepaper.ts. */
export function isOneOf<T extends string>(
  options: readonly { code: T }[],
  value: unknown
): value is T {
  return (
    typeof value === 'string' && options.some((option) => option.code === value)
  )
}
