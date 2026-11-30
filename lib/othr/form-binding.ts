/**
 * Props that connect an OTHR form input to the Table 2 mapping: the DOM id
 * the export issues link to, the label with the ITS field code, and the
 * required flag and validation error derived from the same rules as the
 * export (lib/othr/evaluate.ts).
 */
import {
  type OthrFieldState,
  getFieldId,
  getRowFieldId,
  getRowStateKey,
} from '@/lib/othr/evaluate'
import { type RowList, getMapping } from '@/lib/othr/mapping'

export interface BoundFieldProps {
  fieldId: string
  label: string
  required: boolean
  error?: string
}

export type FieldStateReader = (stateKey: string) => OthrFieldState

/** Props for the input of mapping entry `key`; `label` overrides the mapping label. */
export function bindField(
  getState: FieldStateReader,
  key: string,
  label?: string
): BoundFieldProps {
  const state = getState(key)
  return {
    fieldId: getFieldId(key),
    label: label ?? getMapping(key)?.label ?? key,
    required: state.required,
    error: state.error,
  }
}

/** Props for a line-item input (management body members, persons involved). */
export function bindRowField(
  getState: FieldStateReader,
  list: RowList,
  index: number,
  itemId: number,
  field: string,
  label: string
): BoundFieldProps {
  const state = getState(getRowStateKey(list, index, field))
  return {
    fieldId: getRowFieldId(list, itemId, field),
    label,
    required: state.required,
    error: state.error,
  }
}

/** Whether a mapped field applies to this white paper (and is shown). */
export function appliesField(getState: FieldStateReader, key: string): boolean {
  return getState(key).applies
}

/** Appends ESMA's recommendation to a hint for WARNING-level fields. */
export function withRecommendation(
  getState: FieldStateReader,
  key: string,
  hint?: string
): string | undefined {
  if (!getState(key).recommended) return hint
  const note = 'Recommended: ESMA’s validation warns when this is missing.'
  return hint ? `${hint} ${note}` : note
}
