import { describe, expect, it } from 'vitest'

import productionDraft from '@/lib/export/__fixtures__/production-v1-draft.json'
import { migrateDraft } from '@/lib/othr/draft-migration'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import { getRepeatableCountKey, getTokenSchema } from '@/lib/token-config'
import { DRAFT_VERSION } from '@/lib/types/whitepaper'

type Json = Record<string, Record<string, unknown> & unknown>

function legacyDraft(
  edit: (draft: Json) => void = () => undefined
): Record<string, unknown> {
  const draft = structuredClone(productionDraft) as unknown as Json
  edit(draft)
  return draft
}

describe('migrateDraft from production (1.0.0)', () => {
  it('clears G.9 pre-set by the inverted production question', () => {
    const { data, warnings } = migrateDraft(legacyDraft())
    expect(data.partG.nonTradingRequest).toBeNull()
    expect(warnings.some((w) => w.startsWith('G.9') && /cleared/.test(w))).toBe(
      true
    )
  })

  it.each([
    ['E.1 admission to trading', { publicOfferingType: 'AdmissionToTrading' }],
    ["E.1 'Both'", { publicOfferingType: 'Both' }],
    ['E.33 filled', { tradingPlatformName: 'Example Exchange' }],
    ['E.34 filled', { tradingPlatformMIC: 'XEXA' }],
  ])('sets G.9 to sought when the draft shows an admission (%s)', (_, e) => {
    for (const legacy of [true, false]) {
      const { data, warnings } = migrateDraft(
        legacyDraft((draft) => {
          Object.assign(draft.partE, e)
          draft.partG.nonTradingRequest = legacy
        })
      )
      expect(data.partG.nonTradingRequest).toBe(true)
      expect(warnings.some((w) => /set to 'Sought'/.test(w))).toBe(true)
    }
  })

  it('clears F.15, F.16 and F.17 only where they still hold the pre-set No', () => {
    const { data, warnings } = migrateDraft(
      legacyDraft((draft) => {
        draft.partF.voluntaryDataFlag = false
        draft.partF.personalDataFlag = true
        draft.partF.leiEligibility = false
      })
    )
    expect(data.partF.voluntaryDataFlag).toBeNull()
    expect(data.partF.personalDataFlag).toBe(true)
    expect(data.partF.leiEligibility).toBeNull()
    expect(warnings).toContain(
      "F.15, F.17: earlier versions pre-set these answers to 'No', so they were cleared. Please answer them explicitly."
    )
  })

  it('converts S.14 from tCO2e to kgCO2e and S.27 from t to g exactly', () => {
    const { data, warnings } = migrateDraft(
      legacyDraft((draft) => {
        draft.partJ.ghgIntensity = 0.0125
        draft.partJ.wasteIntensity = 0.0000035
      })
    )
    expect(data.partJ.ghgIntensity).toBe(12.5)
    expect(data.partJ.wasteIntensity).toBe(3.5)
    expect(warnings.some((w) => w.startsWith('S.14') && /1,000;/.test(w))).toBe(
      true
    )
    expect(
      warnings.some((w) => w.startsWith('S.27') && /1,000,000;/.test(w))
    ).toBe(true)

    // Decimal shifting, not binary multiplication (1.1 * 1000 !== 1100).
    const exact = migrateDraft(
      legacyDraft((draft) => {
        draft.partJ.ghgIntensity = 1.1
      })
    )
    expect(exact.data.partJ.ghgIntensity).toBe(1100)
  })

  it('keeps H.6 with its own warning', () => {
    const { warnings } = migrateDraft(
      legacyDraft((draft) => {
        draft.partH.useDLT = true
      })
    )
    expect(warnings.some((w) => w.startsWith('H.6 was explained'))).toBe(true)
  })
})

describe('migrateDraft of a current draft', () => {
  it('does not convert or clear anything', () => {
    const current = createInitialWhitepaperData('OTHR')
    current.version = DRAFT_VERSION
    current.partG.nonTradingRequest = false
    current.partF.voluntaryDataFlag = false
    current.partJ.ghgIntensity = 12.5
    current.partJ.wasteIntensity = 3.5
    const { data } = migrateDraft(JSON.parse(JSON.stringify(current)))
    expect(data.partG.nonTradingRequest).toBe(false)
    expect(data.partF.voluntaryDataFlag).toBe(false)
    expect(data.partJ.ghgIntensity).toBe(12.5)
    expect(data.partJ.wasteIntensity).toBe(3.5)
  })
})

describe('migrateDraft of ART/EMT drafts before 3.0.0', () => {
  it.each(['ART', 'EMT'] as const)(
    '%s: converts S.14 and S.27 to the unit the schema asks for now',
    (tokenType) => {
      const fields = (getTokenSchema(tokenType)?.sections ?? [])
        .flatMap((section) => section.groups)
        .flatMap((group) => group.fields)
        .filter((field) =>
          ['mica:GHGIntensity', 'mica:WasteIntensityAllTypes'].includes(
            field.qname
          )
        )
      expect(fields).toHaveLength(2)
      const variantFields = Object.fromEntries(
        fields.map((field) => [field.id, 2.5])
      )
      const { data } = migrateDraft({
        version: '2.0.0',
        tokenType,
        variantFields,
      })
      for (const field of fields) {
        // Earlier versions asked tonnes (scale 0); a negative scale means
        // the form now asks a smaller unit.
        expect(data.variantFields[field.id]).toBe(
          2.5 * 10 ** -(field.scale ?? 0)
        )
      }

      const current = migrateDraft({
        version: DRAFT_VERSION,
        tokenType,
        variantFields,
      })
      for (const field of fields) {
        expect(current.data.variantFields[field.id]).toBe(2.5)
      }
    }
  )
})

describe('migrateDraft of repeatable ART/EMT items', () => {
  it('drops values of items beyond the stored count', () => {
    const group = getTokenSchema('ART')!
      .sections.flatMap((section) => section.groups)
      .find((candidate) => candidate.fields.some((f) => f.id === 'art.34'))!
    const countKey = getRepeatableCountKey(group.repeatable!.key)
    const { data, warnings } = migrateDraft({
      version: DRAFT_VERSION,
      tokenType: 'ART',
      variantFields: {
        [countKey]: 1,
        'art.34::1': 'Visible member',
        'art.34::3': 'Ghost member',
      },
    })
    expect(data.variantFields['art.34::1']).toBe('Visible member')
    expect(data.variantFields).not.toHaveProperty('art.34::3')
    expect(warnings.join(' ')).toMatch(/1 value of repeatable items/)
  })
})
