/**
 * Value handling for MultiSelectField. Pure functions, no React.
 *
 * Emitted values are always de-duplicated and in the canonical order of the
 * options array (never click order), so the same selection always produces
 * the same stored array and the same export. Codes that are not in the
 * options (for example from an older draft) are kept after the known codes
 * until the user removes them explicitly.
 */

export interface MultiSelectOption {
  code: string
  name: string
}

export interface NormalizedMultiSelectValue {
  /** Known codes, de-duplicated, in options order. */
  valid: string[]
  /** Unknown codes, de-duplicated, in their original order. */
  invalid: string[]
}

export function normalizeMultiSelectValue(
  options: readonly MultiSelectOption[],
  value: readonly string[]
): NormalizedMultiSelectValue {
  const selected = new Set(value)
  const known = new Set(options.map((option) => option.code))
  const valid: string[] = []
  const seen = new Set<string>()
  for (const option of options) {
    if (selected.has(option.code) && !seen.has(option.code)) {
      valid.push(option.code)
      seen.add(option.code)
    }
  }
  const invalid = Array.from(new Set(value.filter((code) => !known.has(code))))
  return { valid, invalid }
}

/** Canonical array: known codes in options order, then unknown codes. */
export function canonicalMultiSelectValue(
  options: readonly MultiSelectOption[],
  value: readonly string[]
): string[] {
  const { valid, invalid } = normalizeMultiSelectValue(options, value)
  return [...valid, ...invalid]
}

export function setMultiSelectCode(
  options: readonly MultiSelectOption[],
  value: readonly string[],
  code: string,
  checked: boolean
): string[] {
  const without = value.filter((selected) => selected !== code)
  return canonicalMultiSelectValue(
    options,
    checked ? [...without, code] : without
  )
}

/** Case- and accent-insensitive match on name or code. */
export function filterMultiSelectOptions<T extends MultiSelectOption>(
  options: readonly T[],
  query: string
): T[] {
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const needle = normalize(query.trim())
  if (!needle) return [...options]
  return options.filter(
    (option) =>
      normalize(option.name).includes(needle) ||
      normalize(option.code).includes(needle)
  )
}
