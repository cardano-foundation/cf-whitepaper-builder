/**
 * Parsing and formatting for NumberField. Pure functions, no React.
 *
 * Rules:
 * - Only digits, one optional leading sign, one optional dot and an optional
 *   exponent ("1e9") are accepted. Spaces between digit groups are ignored.
 * - Commas are rejected with a message (they are ambiguous: decimal comma
 *   vs. thousands separator), never guessed.
 * - Nothing is truncated: "12.7" in an integer field is an error, not 12.
 * - Values that a JavaScript number cannot hold exactly (for example
 *   integers above 2^53 such as 90071992547409931) are rejected instead of
 *   being silently rounded.
 * - Formatting never produces exponent notation.
 */

export interface NumberInputOptions {
  /** Only whole numbers are accepted. */
  integer?: boolean
  /**
   * Defaults to false: values below 0 are rejected unless allowed here or
   * by a negative `min`.
   */
  allowNegative?: boolean
  min?: number
  max?: number
  /** Maximum number of decimal places (ignored for integer fields). */
  maxFractionDigits?: number
}

export type NumberInputResult =
  | { kind: 'empty' }
  | { kind: 'valid'; value: number }
  | { kind: 'invalid'; error: string }

const NUMBER_PATTERN = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/
// Regular, no-break, thin and narrow no-break spaces used as digit grouping.
const GROUPING_SPACES = /[\s\u00a0\u2009\u202f]/g

/** Expands JavaScript exponent notation ("1.5e-7") to a plain decimal. */
function expandExponent(repr: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(repr)
  if (!match) return repr
  const [, sign, intPart, fracPart = '', expPart] = match
  const digits = intPart + fracPart
  const pointPosition = intPart.length + Number(expPart)

  let plain: string
  if (pointPosition <= 0) {
    plain = `0.${'0'.repeat(-pointPosition)}${digits}`
  } else if (pointPosition >= digits.length) {
    plain = digits + '0'.repeat(pointPosition - digits.length)
  } else {
    plain = `${digits.slice(0, pointPosition)}.${digits.slice(pointPosition)}`
  }
  return sign + plain
}

/**
 * Formats a stored number for display and editing: plain decimal notation,
 * no grouping, no exponent, shortest representation that round-trips.
 */
export function formatNumberForInput(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return ''
  }
  if (Object.is(value, -0)) return '0'
  return expandExponent(String(value))
}

function countFractionDigits(value: number): number {
  const formatted = formatNumberForInput(value)
  const dot = formatted.indexOf('.')
  return dot === -1 ? 0 : formatted.length - dot - 1
}

function countSignificantDigits(intPart: string, fracPart: string): number {
  return (intPart + fracPart).replace(/^0+/, '').replace(/0+$/, '').length
}

/**
 * Canonical decimal form of a numeric string: significant digits plus the
 * position of the decimal point, e.g. "120.50" and "1.205e2" -> "1205@3".
 * Two strings denote the same decimal value iff their forms are equal.
 */
function canonicalDecimal(text: string): string | null {
  const match = NUMBER_PATTERN.exec(text)
  if (!match) return null
  const [, sign, intPart = '', fracPart = '', expPart = '0'] = match
  let digits = intPart + fracPart
  let point = intPart.length + Number(expPart)
  const leading = digits.length - digits.replace(/^0+/, '').length
  digits = digits.slice(leading)
  point -= leading
  digits = digits.replace(/0+$/, '')
  if (digits === '') return '0'
  return `${sign === '-' ? '-' : ''}${digits}@${point}`
}

function rangeError(min: number | undefined, max: number | undefined): string {
  if (min !== undefined && max !== undefined) {
    return `Enter a value between ${formatNumberForInput(min)} and ${formatNumberForInput(max)}`
  }
  if (min !== undefined) {
    return `Enter a value of at least ${formatNumberForInput(min)}`
  }
  return `Enter a value of at most ${formatNumberForInput(max)}`
}

export function parseNumberInput(
  raw: string,
  options: NumberInputOptions = {}
): NumberInputResult {
  const { integer = false, allowNegative = false, min, max } = options
  const text = raw.trim().replace(GROUPING_SPACES, '')

  if (text === '') return { kind: 'empty' }

  if (text.includes(',')) {
    return {
      kind: 'invalid',
      error:
        'Use a dot (.) for decimals and no thousands separators, for example 1250000.5',
    }
  }

  const match = NUMBER_PATTERN.exec(text)
  const intPart = match?.[2] ?? ''
  const fracPart = match?.[3] ?? ''
  if (!match || (intPart === '' && fracPart === '')) {
    return {
      kind: 'invalid',
      error: integer
        ? 'Enter a whole number, for example 1250'
        : 'Enter a number, for example 1250 or 0.5',
    }
  }

  let value = Number(text)
  if (!Number.isFinite(value)) {
    return { kind: 'invalid', error: 'This number is too large' }
  }
  if (Object.is(value, -0)) value = 0

  // Underflow: a non-zero mantissa that became 0 (e.g. "1e-400").
  if (value === 0 && countSignificantDigits(intPart, fracPart) > 0) {
    return { kind: 'invalid', error: 'This number is too small' }
  }

  // The stored double must denote exactly the decimal the user typed.
  if (
    value !== 0 &&
    canonicalDecimal(text) !== canonicalDecimal(String(value))
  ) {
    return {
      kind: 'invalid',
      error:
        'This number has too many digits to be stored exactly. Shorten it or round it.',
    }
  }

  if (integer && !Number.isInteger(value)) {
    return {
      kind: 'invalid',
      error: 'Enter a whole number without decimals',
    }
  }

  // An explicit negative minimum implies negatives are allowed.
  const negativesAllowed = allowNegative || (min !== undefined && min < 0)
  if (!negativesAllowed && value < 0) {
    return { kind: 'invalid', error: 'Enter a value of 0 or more' }
  }

  if (
    (min !== undefined && value < min) ||
    (max !== undefined && value > max)
  ) {
    return { kind: 'invalid', error: rangeError(min, max) }
  }

  if (
    !integer &&
    options.maxFractionDigits !== undefined &&
    countFractionDigits(value) > options.maxFractionDigits
  ) {
    return {
      kind: 'invalid',
      error:
        options.maxFractionDigits === 0
          ? 'Enter a whole number without decimals'
          : `Use at most ${options.maxFractionDigits} decimal place${options.maxFractionDigits === 1 ? '' : 's'}`,
    }
  }

  return { kind: 'valid', value }
}

/** Validates a stored value against the same rules (used for loaded data). */
export function validateNumberValue(
  value: number | null,
  options: NumberInputOptions = {}
): string | undefined {
  if (value === null) return undefined
  if (!Number.isFinite(value)) return 'Enter a number'
  const result = parseNumberInput(formatNumberForInput(value), options)
  return result.kind === 'invalid' ? result.error : undefined
}
