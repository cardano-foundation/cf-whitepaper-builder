/**
 * Pure logic of the Common Fields panel: which entity parts it can fill and
 * how its values are applied. Apply copies only values the user entered in
 * the panel, so it never blanks data already in Parts A, B or C.
 */
import { reportsPartB, reportsPartC } from '@/lib/othr/rules'
import type {
  Address,
  PartA,
  PartB,
  PartC,
  WhitepaperData,
} from '@/lib/types/whitepaper'

export type EntityPart = 'partA' | 'partB' | 'partC'

export interface EntityValues {
  name: string
  legalForm: string
  registeredAddress: Address
  headOffice: Address
  registrationDate: string
  legalEntityIdentifier: string
  nationalIdentifier: string
  parentCompany: string
  businessActivity: string
  parentCompanyBusinessActivity: string
}

const hasText = (value: string) => value.trim() !== ''

/** The parts the entity group can be applied to in the current draft. */
export function getEntityTargets(data: WhitepaperData) {
  const filingPart: EntityPart = reportsPartC(data) ? 'partC' : 'partA'
  const targets: { id: EntityPart; label: string }[] = [
    filingPart === 'partA'
      ? { id: 'partA', label: 'Part A (offeror or person seeking admission)' }
      : { id: 'partC', label: 'Part C (trading platform operator)' },
  ]
  if (reportsPartB(data))
    targets.push({ id: 'partB', label: 'Part B (issuer)' })
  return { filingPart, targets }
}

export function readEntity(section: PartA | PartB | PartC): EntityValues {
  return {
    name: section.name,
    legalForm: section.legalForm,
    registeredAddress: { ...section.registeredAddress },
    headOffice: { ...section.headOffice },
    registrationDate: section.registrationDate,
    legalEntityIdentifier: section.legalEntityIdentifier,
    nationalIdentifier: section.nationalIdentifier,
    parentCompany: section.parentCompany,
    businessActivity:
      'operatorBusinessActivity' in section
        ? section.operatorBusinessActivity
        : section.businessActivity,
    parentCompanyBusinessActivity: section.parentCompanyBusinessActivity,
  }
}

/** Only non-empty values are applied, so Apply never blanks existing data. */
export function buildEntityPayload(
  values: EntityValues,
  target: EntityPart,
  current: PartA | PartB | PartC
): Partial<PartA & PartC> {
  const payload: Partial<PartA & PartC> = {}
  const strings = [
    'name',
    'legalForm',
    'registrationDate',
    'legalEntityIdentifier',
    'nationalIdentifier',
    'parentCompany',
    'parentCompanyBusinessActivity',
  ] as const
  for (const key of strings) {
    if (hasText(values[key])) payload[key] = values[key]
  }
  if (hasText(values.businessActivity)) {
    if (target === 'partC')
      payload.operatorBusinessActivity = values.businessActivity
    else payload.businessActivity = values.businessActivity
  }
  for (const kind of ['registeredAddress', 'headOffice'] as const) {
    const address = values[kind]
    const merged: Address = {
      address: hasText(address.address)
        ? address.address
        : current[kind].address,
      country: address.country !== '' ? address.country : current[kind].country,
      subdivision: hasText(address.subdivision)
        ? address.subdivision
        : current[kind].subdivision,
    }
    if (
      merged.address !== current[kind].address ||
      merged.country !== current[kind].country ||
      merged.subdivision !== current[kind].subdivision
    ) {
      payload[kind] = merged
    }
  }
  return payload
}

export function hasEntityValues(values: EntityValues): boolean {
  return Object.values(values).some((value) =>
    typeof value === 'string'
      ? hasText(value)
      : hasText(value.address) ||
        value.country !== '' ||
        hasText(value.subdivision)
  )
}

// ---------------------------------------------------------------------------
// Panel edits
// ---------------------------------------------------------------------------

/**
 * A value typed in the Common Fields panel, with the draft value it was
 * typed over. The edit is shown (and applied) only while the draft still
 * holds `base`; once the draft changes elsewhere (the user edits Part A
 * directly, or Apply writes it), the panel shows the live draft value again,
 * so Apply never writes stale values back.
 */
export interface PanelEdit {
  value: string
  base: string
}

export type PanelEdits = Readonly<Record<string, PanelEdit>>

/** Live values overlaid with the edits whose base is still current. */
export function resolvePanelValues<T extends Record<string, string>>(
  live: T,
  edits: PanelEdits
): T {
  const result: Record<string, string> = { ...live }
  for (const [field, edit] of Object.entries(edits)) {
    if (field in live && edit.base === live[field]) result[field] = edit.value
  }
  return result as T
}

/** Records an edit of `field`, typed over the current live value. */
export function recordPanelEdit(
  edits: PanelEdits,
  field: string,
  value: string,
  live: Readonly<Record<string, string>>
): PanelEdits {
  return { ...edits, [field]: { value, base: live[field] ?? '' } }
}

type FlatEntity = Record<string, string>

/** Entity values as flat string fields ('registeredAddress.country', ...). */
export function flattenEntity(values: EntityValues): FlatEntity {
  const flat: FlatEntity = {}
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'string') {
      flat[key] = value
    } else {
      for (const [part, text] of Object.entries(value as Address)) {
        flat[`${key}.${part}`] = text
      }
    }
  }
  return flat
}

export function unflattenEntity(flat: FlatEntity): EntityValues {
  const address = (kind: 'registeredAddress' | 'headOffice'): Address => ({
    address: flat[`${kind}.address`] ?? '',
    country: flat[`${kind}.country`] ?? '',
    subdivision: flat[`${kind}.subdivision`] ?? '',
  })
  return {
    name: flat.name ?? '',
    legalForm: flat.legalForm ?? '',
    registeredAddress: address('registeredAddress'),
    headOffice: address('headOffice'),
    registrationDate: flat.registrationDate ?? '',
    legalEntityIdentifier: flat.legalEntityIdentifier ?? '',
    nationalIdentifier: flat.nationalIdentifier ?? '',
    parentCompany: flat.parentCompany ?? '',
    businessActivity: flat.businessActivity ?? '',
    parentCompanyBusinessActivity: flat.parentCompanyBusinessActivity ?? '',
  }
}
