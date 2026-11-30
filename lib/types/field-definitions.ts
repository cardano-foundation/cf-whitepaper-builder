// Field metadata for the OTHR (Table 2) form.
//
// Required/optional flags and conditions are no longer listed here by hand.
// They are part of the declarative Table 2 mapping in lib/othr/mapping.ts,
// which mirrors ESMA's Table 2 validation rules (lib/othr/rules.ts) and is
// shared by the completion counters, the per-field form state and the export
// issues (lib/othr/evaluate.ts, lib/othr/facts.ts).
export {
  TABLE2_MAPPING as OTHR_FIELD_DEFINITIONS,
  getMapping as getOthrFieldDefinition,
} from '@/lib/othr/mapping'
export type { Table2Mapping as FieldDefinition } from '@/lib/othr/mapping'
