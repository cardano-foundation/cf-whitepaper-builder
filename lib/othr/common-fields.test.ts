import { describe, expect, it } from 'vitest'

import { createOfferorDraft } from '@/lib/othr/__fixtures__/drafts'
import {
  buildEntityPayload,
  getEntityTargets,
  hasEntityValues,
  readEntity,
} from '@/lib/othr/common-fields'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'

const emptyValues = () => readEntity(createInitialWhitepaperData().partA)

describe('Common Fields apply', () => {
  it('never blanks existing values with empty panel fields', () => {
    const draft = createOfferorDraft()
    const values = { ...emptyValues(), legalForm: 'AG' }
    const payload = buildEntityPayload(values, 'partA', draft.partA)
    expect(payload).toEqual({ legalForm: 'AG' })
  })

  it('merges addresses field by field', () => {
    const draft = createOfferorDraft()
    const values = emptyValues()
    values.registeredAddress.country = 'CH'
    const payload = buildEntityPayload(values, 'partA', draft.partA)
    expect(payload.registeredAddress).toEqual({
      ...draft.partA.registeredAddress,
      country: 'CH',
    })
    expect(payload.headOffice).toBeUndefined()
  })

  it('writes the business activity to C.11 for the operator', () => {
    const values = { ...emptyValues(), businessActivity: 'Exchange' }
    const payload = buildEntityPayload(
      values,
      'partC',
      createInitialWhitepaperData().partC
    )
    expect(payload).toEqual({ operatorBusinessActivity: 'Exchange' })
  })

  it('targets only the filing part, plus Part B when the issuer differs', () => {
    const data = createInitialWhitepaperData()
    expect(getEntityTargets(data).targets.map((t) => t.id)).toEqual(['partA'])
    data.generalInfo.responsiblePersonRole = 'tradingPlatformOperator'
    data.partB.isDifferentFromOfferor = true
    expect(getEntityTargets(data)).toMatchObject({ filingPart: 'partC' })
    expect(getEntityTargets(data).targets.map((t) => t.id)).toEqual([
      'partC',
      'partB',
    ])
  })

  it('detects whether the panel holds any value', () => {
    expect(hasEntityValues(emptyValues())).toBe(false)
    const values = emptyValues()
    values.headOffice.subdivision = 'DE-BE'
    expect(hasEntityValues(values)).toBe(true)
  })
})
