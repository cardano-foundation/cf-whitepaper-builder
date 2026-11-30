/**
 * Realistic OTHR drafts for the end-to-end export test
 * (othr-pipeline.test.ts) and for offline Arelle validation
 * (scripts/validate-with-arelle.md). Builds on the drafts in
 * lib/othr/__fixtures__/drafts.ts. All names, addresses and identifiers are
 * fictional.
 */
import { parseDraftJson } from '@/lib/draft-io'
import { ATTACK_STRINGS } from '@/lib/export/__fixtures__/table2-report'
import {
  FIXTURE_LEIS,
  createIssuerDiffersDraft,
  createOfferorDraft,
  createOperatorDraft,
} from '@/lib/othr/__fixtures__/drafts'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import { TABLE2_MAPPING } from '@/lib/othr/mapping'
import type { WhitepaperData } from '@/lib/types/whitepaper'

import productionDraft from './production-v1-draft.json'

const text = (label: string) =>
  `${label} for the Example Token white paper.\n\nThis paragraph is test content.`

/**
 * The person seeking admission to trading (no offer to the public) draws up
 * the white paper. The offer-only answers of the offeror draft are left in
 * place: they no longer apply and must not be exported.
 */
export function createAdmissionOnlyDraft(): WhitepaperData {
  const data = createOfferorDraft()
  data.generalInfo.responsiblePersonRole = 'admissionSeeker'
  data.partE = {
    ...data.partE,
    publicOfferingType: 'AdmissionToTrading',
    reasonsForOffer: text('Reasons for seeking admission to trading'),
    tradingPlatformName: 'Example Exchange',
    tradingPlatformMIC: 'XEXA',
    tradingPlatformAccess: text('Access to the trading platform'),
  }
  data.partG.nonTradingRequest = true
  return data
}

/** A draft saved by the production release (1.0.0), as it is imported. */
export function migrateProductionDraft(): {
  data: WhitepaperData
  warnings: string[]
} {
  const result = parseDraftJson(JSON.stringify(productionDraft))
  if (!result.ok) throw new Error(result.error)
  return { data: result.data, warnings: result.warnings }
}

/**
 * The migrated production draft after the user has answered what the
 * migration warnings ask for: the filing role (02), the D.5 person type,
 * which the old app collected with values that are not taxonomy members,
 * and the answers the migration cleared because the old app pre-set them
 * (F.15) or asked them the wrong way round (G.9).
 */
export function createMigratedCompletedDraft(): WhitepaperData {
  const { data } = migrateProductionDraft()
  data.generalInfo.responsiblePersonRole = 'offeror'
  data.partF.voluntaryDataFlag = false
  data.partG.nonTradingRequest = false
  data.partG.purchaseSaleModalities =
    data.partG.purchaseSaleModalities ||
    'After the offer, the crypto-asset can be bought and sold peer to peer on the network.'
  data.partD.personsInvolved = data.partD.personsInvolved.map((person) => ({
    ...person,
    type: 'DevelopmentTeam',
  }))
  data.partE.placementForm = data.partE.placementForm || 'WithoutFirmCommitment'
  return data
}

function setPath(target: object, key: string, value: unknown): void {
  const parts = key.split('.')
  let node = target as Record<string, unknown>
  for (const part of parts.slice(0, -1)) {
    node = node[part] as Record<string, unknown>
  }
  node[parts[parts.length - 1]] = value
}

/**
 * The offeror draft with hostile content (raw HTML, script, entities,
 * control characters, lone surrogates, broken markdown) in every free-text
 * and markdown field, including the rows of the repeatable tables.
 */
export function createAdversarialDraft(): WhitepaperData {
  const data = createIssuerDiffersDraft()
  const attack = ATTACK_STRINGS.join('\n\n')
  let index = 0
  for (const entry of TABLE2_MAPPING) {
    const isFreeText =
      entry.kind === 'markdown' || (entry.kind === 'text' && !entry.format)
    if (!isFreeText) continue
    // Identifiers keep their format so the document still has an entity.
    if (/Identifier/i.test(entry.qname)) continue
    const value =
      entry.kind === 'markdown'
        ? attack
        : ATTACK_STRINGS[index++ % ATTACK_STRINGS.length]
    if (entry.row) {
      const [section, list] = entry.row.list.split('.') as [
        keyof WhitepaperData,
        string,
      ]
      const rows = (data[section] as unknown as Record<string, unknown>)[
        list
      ] as Record<string, unknown>[]
      for (const row of rows) row[entry.row.field] = value
    } else {
      setPath(data, entry.key, value)
    }
  }
  return data
}

/** A blank draft with only an LEI: the export must contain nothing invented. */
export function createBlankDraftWithLei(): WhitepaperData {
  const data = createInitialWhitepaperData('OTHR')
  data.partA.legalEntityIdentifier = FIXTURE_LEIS.offeror
  return data
}

/**
 * ESMA's linkbase makes 09, F.13, F.14 and G.13 unconditional ERRORs,
 * although the ITS says "where applicable" or "where available"; the app
 * raises them as warnings and never fills them in (lib/othr/rules.ts). A
 * filer who wants the file to pass ESMA's validation answers the warnings,
 * as this helper does with fictional values.
 */
export function answerEsmaPresenceWarnings(
  data: WhitepaperData
): WhitepaperData {
  if (!data.summary.utilityTokenInfo.trim()) {
    data.summary.utilityTokenInfo =
      'Not applicable: the crypto-asset is not a utility token.'
  }
  if (!data.partF.digitalTokenIdentifier.trim()) {
    data.partF.digitalTokenIdentifier = 'K7M3QX9PL'
  }
  if (!data.partF.fungibleGroupIdentifier.trim()) {
    data.partF.fungibleGroupIdentifier = 'R2D8WZ4TN'
  }
  if (!data.partG.supplyAdjustmentMechanisms.trim()) {
    data.partG.supplyAdjustmentMechanisms =
      'Not applicable: there are no protocols for increasing or decreasing the supply.'
  }
  return data
}

const filed =
  (create: () => WhitepaperData): (() => WhitepaperData) =>
  () =>
    answerEsmaPresenceWarnings(create())

export interface OthrPipelineFixture {
  name: string
  create: () => WhitepaperData
  /** True when the draft is complete: no error issues are expected. */
  complete: boolean
}

/** Fixtures that answer every ESMA ERROR rule: Arelle reports 0 errors. */
export function isFiledFixture(fixture: OthrPipelineFixture): boolean {
  return fixture.complete && !fixture.name.endsWith('-unanswered')
}

export const OTHR_PIPELINE_FIXTURES: readonly OthrPipelineFixture[] = [
  { name: 'offeror', create: filed(createOfferorDraft), complete: true },
  { name: 'operator', create: filed(createOperatorDraft), complete: true },
  {
    name: 'issuer-differs',
    create: filed(createIssuerDiffersDraft),
    complete: true,
  },
  {
    name: 'admission-only',
    create: filed(createAdmissionOnlyDraft),
    complete: true,
  },
  {
    name: 'migrated-completed',
    create: filed(createMigratedCompletedDraft),
    complete: true,
  },
  {
    name: 'adversarial',
    create: filed(createAdversarialDraft),
    complete: true,
  },
  // As the user leaves them: ESMA presence warnings unanswered.
  { name: 'offeror-unanswered', create: createOfferorDraft, complete: true },
  { name: 'operator-unanswered', create: createOperatorDraft, complete: true },
  {
    name: 'migrated-as-imported',
    create: () => migrateProductionDraft().data,
    complete: false,
  },
  { name: 'blank-with-lei', create: createBlankDraftWithLei, complete: false },
]
