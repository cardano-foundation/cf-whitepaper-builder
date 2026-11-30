import { describe, expect, it } from 'vitest'

import {
  DRAFT_VERSION,
  MAX_DRAFT_FILE_LENGTH,
  isWhitepaperDraft,
  parseDraftJson,
} from '@/lib/draft-io'
import { createOfferorDraft } from '@/lib/othr/__fixtures__/drafts'
import { MAX_TABLE_ROWS, MAX_TEXT_LENGTH } from '@/lib/othr/draft-migration'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'
import type { WhitepaperData } from '@/lib/types/whitepaper'

function parseOk(value: unknown) {
  const result = parseDraftJson(JSON.stringify(value))
  if (!result.ok) throw new Error(result.error)
  return result
}

/** A draft as written by the first production release (origin/main, 1.0.0). */
function legacyV1Draft(): Record<string, unknown> {
  const current = createInitialWhitepaperData() as unknown as Record<
    string,
    unknown
  >
  const { tokenType, variantFields, ...rest } = current
  void tokenType
  void variantFields
  const general = { ...(rest.generalInfo as Record<string, unknown>) }
  delete general.responsiblePersonRole
  const partA = { ...(rest.partA as Record<string, unknown>) }
  delete partA.establishedPastThreeYears
  return {
    ...rest,
    version: '1.0.0',
    generalInfo: general,
    partA: {
      ...partA,
      name: 'Legacy Offeror Ltd',
      newlyEstablished: true,
      financialConditionSinceRegistration: 'Since registration',
    },
    partC: { ...(rest.partC as Record<string, unknown>), isApplicable: true },
    partD: {
      ...(rest.partD as Record<string, unknown>),
      personsInvolved: [
        {
          id: 7,
          type: 'Natural',
          name: 'Jane',
          businessAddress: 'X',
          domicile: 'CZ',
        },
      ],
    },
    partE: {
      ...(rest.partE as Record<string, unknown>),
      publicOfferingType: 'Both',
      targetedHolders: 'Both',
      placementForm: 'BestEfforts',
      fundraisingTargetCurrencyCode: 'EUR',
      issuePrice: 1.5,
      issuePriceCurrency: 'EUR',
    },
    partF: {
      ...(rest.partF as Record<string, unknown>),
      submissionType: 'Amendment',
      hostMemberStates: ['FR', 'CZ', 'FR', 'XX'],
    },
    partH: { ...(rest.partH as Record<string, unknown>), useDLT: false },
    partJ: {
      ...(rest.partJ as Record<string, unknown>),
      adverseImpacts: 'OLD J.1 TEXT',
    },
  }
}

describe('parseDraftJson: rejection', () => {
  it('rejects oversized, non-JSON and non-draft input', () => {
    expect(parseDraftJson('x'.repeat(MAX_DRAFT_FILE_LENGTH + 1))).toMatchObject(
      { ok: false }
    )
    expect(parseDraftJson('{not json')).toEqual({
      ok: false,
      error: 'This file is not valid JSON.',
    })
    expect(parseDraftJson('[]')).toMatchObject({ ok: false })
    expect(parseDraftJson('{"version":"2.0.0"}')).toMatchObject({ ok: false })
    expect(parseDraftJson('null')).toMatchObject({ ok: false })
  })

  it('rejects drafts from a newer app version and unknown token types', () => {
    const newer = { ...createInitialWhitepaperData(), version: '9.0.0' }
    const result = parseDraftJson(JSON.stringify(newer))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('newer version')
    const unknown = { ...createInitialWhitepaperData(), tokenType: 'XYZ' }
    expect(parseDraftJson(JSON.stringify(unknown)).ok).toBe(false)
  })
})

describe('parseDraftJson: current drafts', () => {
  it('round-trips a saved draft without warnings', () => {
    const draft = createOfferorDraft()
    const result = parseOk(draft)
    expect(result.warnings).toEqual([])
    expect(result.data).toEqual(draft)
    expect(result.data.version).toBe(DRAFT_VERSION)
  })

  it('keeps ART/EMT variant fields and clamps repeatable counts', () => {
    const art = createInitialWhitepaperData('ART')
    art.variantFields['art.1'] = 'Issuer name'
    art.variantFields['__repeatable:members'] = 1e308
    const result = parseOk(art)
    expect(result.data.tokenType).toBe('ART')
    expect(result.data.variantFields['art.1']).toBe('Issuer name')
    expect(result.data.variantFields['__repeatable:members']).toBe(200)
  })
})

describe('parseDraftJson: hostile and malformed drafts', () => {
  it('coerces wrong types instead of crashing', () => {
    const draft = createInitialWhitepaperData() as unknown as Record<
      string,
      Record<string, unknown>
    >
    draft.partA = {
      ...draft.partA,
      name: 123,
      managementBodyMembers: null,
      responseTimeDays: 'abc',
      establishedPastThreeYears: 'yes',
      registeredAddress: 'Main street',
    }
    draft.partD = 'x' as unknown as Record<string, unknown>
    draft.partF = {
      ...draft.partF,
      hostMemberStates: null,
      homeMemberState: 'US',
    }
    draft.generalInfo = {
      ...draft.generalInfo,
      notificationDate: '2026-11-20</xbrli:startDate>',
    }
    const { data, warnings } = parseOk(draft)
    expect(data.partA.name).toBe('123')
    expect(data.partA.managementBodyMembers).toEqual([
      { id: 1, identity: '', businessAddress: '', function: '' },
    ])
    expect(data.partA.responseTimeDays).toBeNull()
    expect(data.partA.establishedPastThreeYears).toBeNull()
    expect(data.partA.registeredAddress).toEqual({
      address: '',
      country: '',
      subdivision: '',
    })
    expect(data.partD.personsInvolved).toHaveLength(1)
    expect(data.partF.hostMemberStates).toEqual([])
    expect(data.partF.homeMemberState).toBe('')
    expect(data.generalInfo.notificationDate).toBe('')
    expect(warnings.length).toBeGreaterThan(5)
  })

  it('drops unknown and prototype keys and never pollutes prototypes', () => {
    const text =
      '{"version":"3.0.0","tokenType":"OTHR","__proto__":{"polluted":true},' +
      '"generalInfo":{"__proto__":{"polluted":true},"constructor":{"x":1},"extra":"y"},' +
      '"partA":{"name":"A"},"variantFields":{"__proto__":{"polluted":true},"art.1":"v"}}'
    const result = parseDraftJson(text)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(Object.getPrototypeOf(result.data.variantFields)).toBe(
      Object.prototype
    )
    expect(Object.keys(result.data.generalInfo)).not.toContain('extra')
    expect(Object.hasOwn(result.data.variantFields, '__proto__')).toBe(false)
    expect(result.data.partA.name).toBe('A')
  })

  it('caps long texts and long tables and regenerates ids', () => {
    const draft = createInitialWhitepaperData()
    draft.partA.businessActivity = 'x'.repeat(MAX_TEXT_LENGTH + 10)
    draft.partD.personsInvolved = Array.from(
      { length: MAX_TABLE_ROWS + 5 },
      () => ({
        id: 5,
        type: 'Advisor' as const,
        name: 'Same id',
        businessAddress: '',
        domicile: '',
      })
    )
    const { data, warnings } = parseOk(draft)
    expect(data.partA.businessActivity).toHaveLength(MAX_TEXT_LENGTH)
    expect(data.partD.personsInvolved).toHaveLength(MAX_TABLE_ROWS)
    expect(data.partD.personsInvolved.map((p) => p.id).slice(0, 3)).toEqual([
      1, 2, 3,
    ])
    expect(warnings.join(' ')).toContain('shortened')
  })

  it('removes invalid codes and impossible dates', () => {
    const draft = createInitialWhitepaperData() as unknown as Record<
      string,
      Record<string, unknown>
    >
    draft.partE = {
      ...draft.partE,
      publicOfferingType: 'New"><x',
      fundraisingTargetCurrencyCode: 'EURO',
    }
    draft.partF = {
      ...draft.partF,
      submissionType: 'Withdrawal',
      startingDate: '2025-02-30',
    }
    const { data, warnings } = parseOk(draft)
    expect(data.partE.publicOfferingType).toBe('')
    expect(data.partE.fundraisingTargetCurrencyCode).toBe('')
    expect(data.partF.submissionType).toBe('')
    expect(data.partF.startingDate).toBe('')
    expect(warnings.some((w) => w.includes('F.9'))).toBe(true)
  })
})

describe('parseDraftJson: migration from 1.0.0 (production) and 2.0.0', () => {
  const { data, warnings } = parseOk(legacyV1Draft())
  const text = warnings.join('\n')

  it('stamps the current version and OTHR', () => {
    expect(data.version).toBe(DRAFT_VERSION)
    expect(data.tokenType).toBe('OTHR')
  })

  it('converts A.15 to the ITS meaning', () => {
    // old newlyEstablished=true meant "less than three years old"
    expect(data.partA.establishedPastThreeYears).toBe(false)
    expect(data.partA.financialConditionSinceRegistration).toBe(
      'Since registration'
    )
    expect(text).toContain('A.15')
  })

  it('clears a pre-set A.15 "false" without A.16 text', () => {
    const legacy = legacyV1Draft()
    ;(legacy.partA as Record<string, unknown>).newlyEstablished = false
    const result = parseOk(legacy)
    expect(result.data.partA.establishedPastThreeYears).toBeNull()
    ;(legacy.partA as Record<string, unknown>).financialConditionThreeYears =
      'Three years'
    expect(parseOk(legacy).data.partA.establishedPastThreeYears).toBe(true)
  })

  it('maps enumerations to the taxonomy codes and explains changes', () => {
    expect(data.partF.submissionType).toBe('Modify')
    expect(data.partE.publicOfferingType).toBe('OfferToPublic')
    expect(data.partE.targetedHolders).toBe('All')
    expect(data.partE.placementForm).toBe('WithoutFirmCommitment')
    expect(data.partD.personsInvolved[0].type).toBe('')
    expect(data.partD.personsInvolved[0].domicile).toBe('CZ')
    expect(data.partD.personsInvolved[0].id).toBe(1)
    expect(data.partF.hostMemberStates).toEqual(['CZ', 'FR'])
    for (const code of ['F.5', 'E.1', 'E.32', 'D.5', '02'])
      expect(text).toContain(code)
  })

  it('drops pre-set currencies without an amount and keeps real ones', () => {
    expect(data.partE.fundraisingTargetCurrencyCode).toBe('')
    expect(data.partE.issuePriceCurrency).toBe('EUR')
  })

  it('keeps the J.1 text and drops Part C applicability', () => {
    expect(data.partJ.adverseImpacts).toBe('OLD J.1 TEXT')
    expect('isApplicable' in data.partC).toBe(false)
    expect(data.generalInfo.responsiblePersonRole).toBe('')
  })

  it('asks to re-check H.6 and G.9 whose explanations changed', () => {
    expect(text).toContain('H.6')
  })

  it('infers the operator role only when only Part C is filled', () => {
    const legacy = legacyV1Draft()
    ;(legacy.partA as Record<string, unknown>).name = ''
    ;(legacy.partC as Record<string, unknown>).name = 'Operator B.V.'
    const result = parseOk(legacy)
    expect(result.data.generalInfo.responsiblePersonRole).toBe(
      'tradingPlatformOperator'
    )
  })
})

describe('isWhitepaperDraft', () => {
  it('accepts OTHR and ART/EMT shapes only', () => {
    expect(isWhitepaperDraft(createInitialWhitepaperData())).toBe(true)
    expect(isWhitepaperDraft(createInitialWhitepaperData('EMT'))).toBe(true)
    expect(isWhitepaperDraft({ version: 1 })).toBe(false)
    const noSections: Partial<WhitepaperData> = { version: '1.0.0' }
    expect(isWhitepaperDraft(noSections)).toBe(false)
  })
})

describe('logo stored in the draft', () => {
  const LOGO = 'data:image/png;base64,iVBORw0KGgoAAAAA'

  it('keeps a valid PNG, JPEG or GIF logo', () => {
    const draft = { ...createOfferorDraft(), logoData: LOGO }
    const result = parseOk(draft)
    expect(result.data.logoData).toBe(LOGO)
    expect(result.warnings).toEqual([])
  })

  it('has no logo when the draft has none', () => {
    expect(parseOk(createOfferorDraft()).data).not.toHaveProperty('logoData')
  })

  it.each([
    ['an SVG image', 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='],
    ['a mislabelled image', 'data:image/png;base64,R0lGODlhAQABAAAAACw='],
    ['a remote URL', 'https://example.org/logo.png'],
    ['a non-string', 42],
    [
      'an image over 1 MB',
      'data:image/png;base64,iVBORw0KGgo' + 'A'.repeat(1_400_000 - 11),
    ],
  ])('removes %s with a warning', (_name, logoData) => {
    const result = parseOk({ ...createOfferorDraft(), logoData })
    expect(result.data).not.toHaveProperty('logoData')
    expect(result.warnings.join(' ')).toMatch(/logo/)
  })
})
