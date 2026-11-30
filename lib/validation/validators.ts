// Validation utilities for MiCA white paper fields.
// Each validator returns { valid, error? }. Empty values are reported as
// missing ("... is required"); callers that treat a field as optional check
// for emptiness first.

export interface ValidationResult {
  valid: boolean
  error?: string
}

const VALID: ValidationResult = { valid: true }

function invalid(error: string): ValidationResult {
  return { valid: false, error }
}

// ---------------------------------------------------------------------------
// LEI (ISO 17442)
// ---------------------------------------------------------------------------

/**
 * Legal Entity Identifier, ISO 17442: 18 alphanumeric characters followed by
 * two numeric check digits, verified with ISO 7064 MOD 97-10 (the whole code,
 * read as a number with A=10 ... Z=35, leaves remainder 1 when divided by 97).
 * Lower-case input is accepted and checked as upper case.
 */
export function validateLEI(value: string): ValidationResult {
  if (!value || value.trim() === '') return invalid('LEI is required')

  const lei = value.trim().toUpperCase()

  if (lei.length !== 20) {
    return invalid(
      `LEI must be exactly 20 characters (currently ${lei.length})`
    )
  }
  if (!/^[A-Z0-9]+$/.test(lei)) {
    return invalid('LEI must contain only letters and numbers')
  }
  if (!/^[0-9]{2}$/.test(lei.slice(18))) {
    return invalid('The last two characters of an LEI are check digits')
  }
  if (!hasValidMod97Checksum(lei)) {
    return invalid('Invalid LEI check digits')
  }
  return VALID
}

/** ISO 7064 MOD 97-10 over an alphanumeric string (A=10 ... Z=35). */
function hasValidMod97Checksum(code: string): boolean {
  let remainder = 0
  for (const char of code) {
    const digits = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char
    for (const digit of digits) {
      remainder = (remainder * 10 + Number(digit)) % 97
    }
  }
  return remainder === 1
}

// ---------------------------------------------------------------------------
// Dates (ISO 8601 calendar dates, YYYY-MM-DD)
// ---------------------------------------------------------------------------

/** True for real calendar dates in YYYY-MM-DD form (no 2025-02-30, no year 0). */
export function isValidIsoDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || month < 1 || month > 12 || day < 1) return false
  const date = new Date(Date.UTC(2000, month - 1, day))
  date.setUTCFullYear(year)
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function validateDate(value: string): ValidationResult {
  if (!value) return invalid('Date is required')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return invalid('Date must be in YYYY-MM-DD format')
  }
  if (!isValidIsoDateString(value)) {
    return invalid('This date does not exist')
  }
  return VALID
}

// ---------------------------------------------------------------------------
// E-mail (RFC 5321 limits, ASCII addresses)
// ---------------------------------------------------------------------------

export function validateEmail(
  value: string,
  required = true
): ValidationResult {
  if (!value || value.trim() === '') {
    return required ? invalid('Email address is required') : VALID
  }

  const trimmed = value.trim().toLowerCase()

  if (trimmed.length > 254) {
    return invalid('Email address cannot exceed 254 characters')
  }
  if (!trimmed.includes('@')) {
    return invalid('Email must contain an @ symbol')
  }

  const parts = trimmed.split('@')
  if (parts.length !== 2) {
    return invalid('Email must have exactly one @ symbol')
  }

  const [localPart, domain] = parts

  if (!localPart) {
    return invalid('Email local part (before @) cannot be empty')
  }
  if (localPart.length > 64) {
    return invalid('Email local part cannot exceed 64 characters')
  }
  if (!/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(localPart)) {
    return invalid('Email contains invalid characters before @')
  }
  if (localPart.includes('..')) {
    return invalid('Email cannot contain consecutive dots')
  }
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return invalid('Email cannot start or end with a dot')
  }

  if (!domain) {
    return invalid('Email domain (after @) cannot be empty')
  }
  if (domain.length > 253) {
    return invalid('Email domain cannot exceed 253 characters')
  }
  if (!domain.includes('.')) {
    return invalid('Email domain must include a top-level domain (e.g., .com)')
  }
  const domainError = checkDomainLabels(domain)
  if (domainError) return invalid(`Email ${domainError}`)

  return VALID
}

/** Returns an error fragment ("domain ...") or undefined for a valid DNS name. */
function checkDomainLabels(domain: string): string | undefined {
  const labels = domain.split('.')
  for (const label of labels) {
    if (!label) return 'domain cannot contain empty labels'
    if (label.length > 63) return 'domain label cannot exceed 63 characters'
    if (!/^[a-z0-9]/.test(label) || !/[a-z0-9]$/.test(label)) {
      return 'domain labels must start and end with a letter or number'
    }
    if (!/^[a-z0-9-]+$/.test(label)) return 'domain contains invalid characters'
  }
  const tld = labels[labels.length - 1]
  if (tld.length < 2) return 'top-level domain must be at least 2 characters'
  if (!/^[a-z]+$/.test(tld)) {
    return 'top-level domain must contain only letters'
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Telephone (international format, E.164 digit limits)
// ---------------------------------------------------------------------------

/**
 * International telephone number: an optional leading '+' and a country code
 * that does not start with 0, then digits optionally grouped with spaces,
 * dashes, dots or parentheses; 7 to 15 digits in total (E.164 maximum).
 */
export function validatePhone(
  value: string,
  required = true
): ValidationResult {
  if (!value || value.trim() === '') {
    return required ? invalid('Phone number is required') : VALID
  }

  const trimmed = value.trim()

  if (!/^[+\d\s\-().]+$/.test(trimmed)) {
    return invalid('Phone number contains invalid characters')
  }
  if (trimmed.indexOf('+', 1) !== -1) {
    return invalid('The + sign may only appear at the start of the number')
  }
  if (!/^[+(\d]/.test(trimmed) || !/\d$/.test(trimmed)) {
    return invalid(
      'Phone number must start with + or a digit and end with a digit'
    )
  }

  const digitsOnly = trimmed.replace(/\D/g, '')
  if (digitsOnly.length < 7) {
    return invalid('Phone number must have at least 7 digits')
  }
  if (digitsOnly.length > 15) {
    return invalid('Phone number cannot exceed 15 digits')
  }

  if (trimmed.startsWith('+')) {
    const afterPlus = trimmed.slice(1).replace(/[\s\-().]/g, '')
    if (!/^[1-9]/.test(afterPlus)) {
      return invalid('The country code after + cannot start with 0')
    }
  }

  let depth = 0
  for (const char of trimmed) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (depth < 0) {
      return invalid('Phone number has incorrectly nested parentheses')
    }
  }
  if (depth !== 0) {
    return invalid('Phone number has unbalanced parentheses')
  }

  return VALID
}

// ---------------------------------------------------------------------------
// URL (http and https only)
// ---------------------------------------------------------------------------

export function validateURL(value: string): ValidationResult {
  if (!value || value.trim() === '') return invalid('URL is required')

  const trimmed = value.trim()
  if (!/^https?:\/\//i.test(trimmed)) {
    return invalid('URL must start with http:// or https://')
  }

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return invalid('Invalid URL format')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return invalid('URL must use http or https protocol')
  }
  const host = url.hostname.toLowerCase()
  if (!host.includes('.')) {
    return invalid('URL must include a domain name, e.g. https://example.com')
  }
  if (checkDomainLabels(host)) {
    return invalid('URL contains an invalid domain name')
  }
  return VALID
}

// ---------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------

/** Number strictly greater than 0. */
export function validatePositiveNumber(value: number | null): ValidationResult {
  if (value === null) return invalid('Number is required')
  if (!Number.isFinite(value)) return invalid('Value must be a number')
  if (value <= 0) return invalid('Value must be greater than 0')
  return VALID
}

/** Number greater than or equal to 0. */
export function validateNonNegativeNumber(
  value: number | null
): ValidationResult {
  if (value === null) return invalid('Number is required')
  if (!Number.isFinite(value)) return invalid('Value must be a number')
  if (value < 0) return invalid('Value cannot be negative')
  return VALID
}

/** Plain digits with thousands separators, never exponent notation. */
function formatBound(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 20 })
}

/**
 * Whole number within [min, max]. There is no upper bound by default:
 * xbrli:integerItemType is unbounded, and token supplies above 2^53 exist.
 * Number inputs only accept values that a JavaScript number holds exactly
 * (components/form/fields/number-input.ts), so a large stored integer is the
 * number the user typed.
 */
export function validateInteger(
  value: number | null,
  min = 0,
  max = Number.POSITIVE_INFINITY
): ValidationResult {
  if (value === null) return invalid('Number is required')
  if (!Number.isFinite(value)) return invalid('Value must be a number')
  if (!Number.isInteger(value)) return invalid('Value must be a whole number')
  const hasMin = Number.isFinite(min)
  const hasMax = Number.isFinite(max)
  if (value < min || value > max) {
    if (hasMin && hasMax) {
      return invalid(
        `Value must be between ${formatBound(min)} and ${formatBound(max)}`
      )
    }
    return invalid(
      value < min
        ? `Value must be at least ${formatBound(min)}`
        : `Value must be at most ${formatBound(max)}`
    )
  }
  return VALID
}

/** Percentage in percentage points, 0 to 100. */
export function validatePercentage(value: number | null): ValidationResult {
  if (value === null) return invalid('Percentage is required')
  if (!Number.isFinite(value)) return invalid('Percentage must be a number')
  if (value < 0 || value > 100) {
    return invalid('Percentage must be between 0 and 100')
  }
  return VALID
}

// Required text validation
export function validateRequired(value: string): ValidationResult {
  if (!value || value.trim() === '') return invalid('This field is required')
  return VALID
}

// ---------------------------------------------------------------------------
// Identifiers
// ---------------------------------------------------------------------------

/** Digital Token Identifier, ISO 24165: 9 alphanumeric characters. */
export function validateDTI(value: string): ValidationResult {
  if (!value || value.trim() === '') {
    return invalid('Digital Token Identifier is required')
  }
  if (!/^[A-Z0-9]{9}$/.test(value.trim().toUpperCase())) {
    return invalid(
      'A Digital Token Identifier (ISO 24165) has exactly 9 letters or digits'
    )
  }
  return VALID
}

/** Market Identifier Code, ISO 10383: 4 alphanumeric characters. */
export function validateMIC(value: string): ValidationResult {
  if (!value || value.trim() === '') return invalid('MIC is required')
  if (!/^[A-Z0-9]{4}$/.test(value.trim().toUpperCase())) {
    return invalid('A MIC (ISO 10383) has exactly 4 letters or digits')
  }
  return VALID
}
