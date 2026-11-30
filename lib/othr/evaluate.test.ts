import { describe, expect, it } from 'vitest'

import { createOfferorDraft } from '@/lib/othr/__fixtures__/drafts'
import {
  evaluateOthr,
  getCompletionStats,
  getFieldState,
  getRowFieldId,
} from '@/lib/othr/evaluate'
import { createInitialWhitepaperData } from '@/lib/othr/initial-data'

describe('OTHR field state', () => {
  it('derives required flags from the same rules as the export', () => {
    const data = createInitialWhitepaperData()
    let evaluation = evaluateOthr(data)
    // Without an LEI, A.2 (legal form) and A.7 are required
    expect(getFieldState(evaluation, 'partA.legalForm').required).toBe(true)
    expect(getFieldState(evaluation, 'partA.nationalIdentifier').required).toBe(
      true
    )
    expect(getFieldState(evaluation, 'partA.contactPhone')).toMatchObject({
      required: false,
      recommended: true,
    })

    data.partA.legalEntityIdentifier = '984500OTHRFIXTURE044'
    evaluation = evaluateOthr(data)
    expect(getFieldState(evaluation, 'partA.legalForm').required).toBe(false)
    expect(getFieldState(evaluation, 'partA.nationalIdentifier').required).toBe(
      false
    )
  })

  it('hides A.16/A.17 until A.15 is answered and shows the right one', () => {
    const data = createInitialWhitepaperData()
    const state = (key: string) => getFieldState(evaluateOthr(data), key)
    expect(state('partA.financialConditionThreeYears').applies).toBe(false)
    expect(state('partA.financialConditionSinceRegistration').applies).toBe(
      false
    )
    data.partA.establishedPastThreeYears = true
    expect(state('partA.financialConditionThreeYears').applies).toBe(true)
    data.partA.establishedPastThreeYears = false
    expect(state('partA.financialConditionSinceRegistration')).toMatchObject({
      applies: true,
      required: true,
    })
  })

  it('does not ask offer-only questions for an admission to trading', () => {
    const data = createInitialWhitepaperData()
    data.partE.publicOfferingType = 'AdmissionToTrading'
    const evaluation = evaluateOthr(data)
    expect(getFieldState(evaluation, 'partE.issuePrice').applies).toBe(false)
    expect(getFieldState(evaluation, 'partE.paymentMethods').applies).toBe(
      false
    )
    expect(getFieldState(evaluation, 'partE.tradingPlatformMIC').required).toBe(
      true
    )
  })

  it('reports validation errors per row and links them to stable ids', () => {
    const data = createOfferorDraft()
    data.partD.personsInvolved[1].domicile = 'XX'
    const evaluation = evaluateOthr(data)
    const row = evaluation.byStateKey.get('partD.personsInvolved.1.domicile')
    expect(row?.error).toBeDefined()
    expect(row?.fieldId).toBe(
      getRowFieldId('partD.personsInvolved', 2, 'domicile')
    )
    expect(row?.label).toBe('D.5 Persons involved #2: domicile of company')
  })

  it('counts a mandatory yes/no only when answered and invalid values as incomplete', () => {
    const data = createOfferorDraft()
    expect(getCompletionStats(evaluateOthr(data), 'partF').percentage).toBe(100)
    data.partF.voluntaryDataFlag = null
    expect(
      getCompletionStats(evaluateOthr(data), 'partF').percentage
    ).toBeLessThan(100)
    data.partF.voluntaryDataFlag = false
    data.partF.issuerWebsite = 'example'
    const stats = getCompletionStats(evaluateOthr(data), 'partF')
    expect(stats.filled).toBe(stats.total - 1)
  })
})
