import { describe, expect, it } from 'vitest'

import {
  ISO_COUNTRIES,
  getCountryUri,
  isIsoCountryCode,
} from '@/lib/iso-countries'
import { ISO_CURRENCIES, isCurrencyCode } from '@/lib/othr/currencies'
import {
  PERSON_TYPE_URIS,
  PLACEMENT_FORM_URIS,
  PUBLIC_OFFERING_TYPE_URIS,
  SUBMISSION_TYPE_URIS,
  TARGETED_HOLDERS_URIS,
  WHITE_PAPER_TYPE_URI,
  getMemberStateUri,
  sortMemberStates,
} from '@/lib/othr/enums'
import { TABLE2_NODES } from '@/lib/othr/table2-schema'
import { TOKEN_ENUM_OPTIONS } from '@/lib/token-schemas'
import { MEMBER_STATES } from '@/lib/types/whitepaper'

function optionsOf(local: string): string[] {
  const node = TABLE2_NODES.find((n) => n.qname === `mica:${local}`)
  return node?.enumOptions?.map((option) => option.uri) ?? []
}

describe('OTHR enumeration codes', () => {
  it.each([
    ['OtherTokenTypeOfSubmission', SUBMISSION_TYPE_URIS],
    ['PublicOfferingOrAdmissionToTrading', PUBLIC_OFFERING_TYPE_URIS],
    ['TargetedHoldersForOtherToken', TARGETED_HOLDERS_URIS],
    ['PlacementFormForOtherToken', PLACEMENT_FORM_URIS],
    ['TypeOfPersonInvolvedInImplementationOfOtherToken', PERSON_TYPE_URIS],
  ])('%s uses exactly the taxonomy members', (local, uris) => {
    expect(Object.values(uris).sort()).toEqual(optionsOf(local).sort())
  })

  it('maps F.4 and every home/host Member State to a taxonomy member', () => {
    expect(optionsOf('OtherTokenTypeOfWhitePaper')).toEqual([
      WHITE_PAPER_TYPE_URI,
    ])
    const home = optionsOf('OtherTokenHomeMemberState')
    const host = optionsOf('OtherTokenHostMemberStates')
    const uris = MEMBER_STATES.map((state) => getMemberStateUri(state.code))
    expect(uris.sort()).toEqual([...home].sort())
    expect(uris.sort()).toEqual([...host].sort())
    expect(getMemberStateUri('CZ')).toContain('#CzechiaMemberState')
  })

  it('sorts host Member States canonically without duplicates', () => {
    expect(sortMemberStates(['SE', 'AT', 'SE', 'CZ'])).toEqual([
      'AT',
      'CZ',
      'SE',
    ])
  })
})

describe('ISO lists', () => {
  it('offers every current country of the taxonomy country domain', () => {
    const taxonomy = TOKEN_ENUM_OPTIONS.Country.map((option) => option.code)
    for (const country of ISO_COUNTRIES) {
      expect(taxonomy).toContain(getCountryUri(country.code))
    }
    for (const code of ['CH', 'GB', 'US', 'SG', 'KY', 'CZ']) {
      expect(isIsoCountryCode(code)).toBe(true)
    }
    expect(isIsoCountryCode('YU')).toBe(false)
    expect(ISO_COUNTRIES.find((c) => c.code === 'CZ')?.name).toBe('Czechia')
  })

  it('offers ISO 4217 currencies beyond the four previous ones', () => {
    expect(ISO_CURRENCIES.length).toBeGreaterThan(100)
    for (const code of ['EUR', 'USD', 'CHF', 'GBP', 'JPY', 'SGD']) {
      expect(isCurrencyCode(code)).toBe(true)
    }
    expect(isCurrencyCode('EURO')).toBe(false)
  })
})
