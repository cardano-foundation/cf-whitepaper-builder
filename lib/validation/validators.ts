// Validation utilities for MICA whitepaper fields

export interface ValidationResult {
  valid: boolean
  error?: string
}

// LEI (Legal Entity Identifier) validation
// Format: 20 alphanumeric characters
// Characters 1-4: Prefix (letters only for the LOU)
// Characters 5-6: Reserved (00)
// Characters 7-18: Entity-specific part
// Characters 19-20: Checksum
export function validateLEI(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'LEI is required' }
  }

  const trimmed = value.trim().toUpperCase()

  if (trimmed.length !== 20) {
    return {
      valid: false,
      error: `LEI must be exactly 20 characters (currently ${trimmed.length})`,
    }
  }

  // Must be alphanumeric
  if (!/^[A-Z0-9]+$/.test(trimmed)) {
    return {
      valid: false,
      error: 'LEI must contain only letters and numbers',
    }
  }

  // First 4 characters should be the LOU prefix (letters or numbers)
  // Characters 5-6 should be 00 (reserved)
  // However, some implementations are more flexible, so we just check format

  // Validate checksum using ISO 17442 algorithm (MOD 97-10)
  if (!validateLEIChecksum(trimmed)) {
    return {
      valid: false,
      error: 'Invalid LEI checksum',
    }
  }

  return { valid: true }
}

// MOD 97-10 checksum validation (ISO 7064)
function validateLEIChecksum(lei: string): boolean {
  // Convert letters to numbers (A=10, B=11, etc.)
  let numericLEI = ''
  for (const char of lei) {
    if (/[A-Z]/.test(char)) {
      numericLEI += (char.charCodeAt(0) - 55).toString()
    } else {
      numericLEI += char
    }
  }

  // Calculate mod 97
  let remainder = 0
  for (const digit of numericLEI) {
    remainder = (remainder * 10 + parseInt(digit, 10)) % 97
  }

  return remainder === 1
}

// Date validation (YYYY-MM-DD format)
export function validateDate(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'Date is required' }
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(value)) {
    return {
      valid: false,
      error: 'Date must be in YYYY-MM-DD format',
    }
  }

  const date = new Date(value)
  if (isNaN(date.getTime())) {
    return {
      valid: false,
      error: 'Invalid date',
    }
  }

  return { valid: true }
}

// Email validation with comprehensive checks
export function validateEmail(
  value: string,
  required = true
): ValidationResult {
  if (!value || value.trim() === '') {
    if (required) {
      return { valid: false, error: 'Email address is required' }
    }
    return { valid: true }
  }

  const trimmed = value.trim().toLowerCase()

  // Check for basic format first
  if (!trimmed.includes('@')) {
    return {
      valid: false,
      error: 'Email must contain an @ symbol',
    }
  }

  const parts = trimmed.split('@')
  if (parts.length !== 2) {
    return {
      valid: false,
      error: 'Email must have exactly one @ symbol',
    }
  }

  const [localPart, domain] = parts

  // Validate local part (before @)
  if (!localPart || localPart.length === 0) {
    return {
      valid: false,
      error: 'Email local part (before @) cannot be empty',
    }
  }

  if (localPart.length > 64) {
    return {
      valid: false,
      error: 'Email local part cannot exceed 64 characters',
    }
  }

  // Check for invalid characters in local part
  // RFC 5321 allows letters, numbers, and certain special chars
  const localPartRegex = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/
  if (!localPartRegex.test(localPart)) {
    return {
      valid: false,
      error: 'Email contains invalid characters before @',
    }
  }

  // Check for consecutive dots
  if (localPart.includes('..')) {
    return {
      valid: false,
      error: 'Email cannot contain consecutive dots',
    }
  }

  // Check local part doesn't start or end with a dot
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return {
      valid: false,
      error: 'Email cannot start or end with a dot',
    }
  }

  // Validate domain part (after @)
  if (!domain || domain.length === 0) {
    return {
      valid: false,
      error: 'Email domain (after @) cannot be empty',
    }
  }

  if (domain.length > 253) {
    return {
      valid: false,
      error: 'Email domain cannot exceed 253 characters',
    }
  }

  // Domain must have at least one dot (e.g., example.com)
  if (!domain.includes('.')) {
    return {
      valid: false,
      error: 'Email domain must include a top-level domain (e.g., .com)',
    }
  }

  // Split domain into labels
  const domainLabels = domain.split('.')

  // Check each domain label
  for (const label of domainLabels) {
    if (!label || label.length === 0) {
      return {
        valid: false,
        error: 'Email domain cannot contain empty labels',
      }
    }

    if (label.length > 63) {
      return {
        valid: false,
        error: 'Email domain label cannot exceed 63 characters',
      }
    }

    // Domain labels must start and end with alphanumeric
    if (!/^[a-z0-9]/.test(label) || !/[a-z0-9]$/.test(label)) {
      return {
        valid: false,
        error: 'Email domain labels must start and end with a letter or number',
      }
    }

    // Domain labels can only contain alphanumeric and hyphens
    if (!/^[a-z0-9-]+$/.test(label)) {
      return {
        valid: false,
        error: 'Email domain contains invalid characters',
      }
    }
  }

  // Check TLD (last label) is at least 2 chars and all letters
  const tld = domainLabels[domainLabels.length - 1]
  if (tld.length < 2) {
    return {
      valid: false,
      error: 'Email top-level domain must be at least 2 characters',
    }
  }

  if (!/^[a-z]+$/.test(tld)) {
    return {
      valid: false,
      error: 'Email top-level domain must contain only letters',
    }
  }

  return { valid: true }
}

// Phone validation with international format support
export function validatePhone(
  value: string,
  required = true
): ValidationResult {
  if (!value || value.trim() === '') {
    if (required) {
      return { valid: false, error: 'Phone number is required' }
    }
    return { valid: true }
  }

  const trimmed = value.trim()

  // Allow digits, spaces, dashes, plus sign, parentheses
  const phoneRegex = /^[+\d\s\-()]+$/
  if (!phoneRegex.test(trimmed)) {
    return {
      valid: false,
      error: 'Phone number contains invalid characters',
    }
  }

  // Extract only digits
  const digitsOnly = trimmed.replace(/\D/g, '')

  // Must have at least 7 digits (minimum for a valid phone number)
  if (digitsOnly.length < 7) {
    return {
      valid: false,
      error: 'Phone number must have at least 7 digits',
    }
  }

  // Maximum 15 digits (E.164 standard)
  if (digitsOnly.length > 15) {
    return {
      valid: false,
      error: 'Phone number cannot exceed 15 digits',
    }
  }

  // If starts with +, it should be followed by a country code (1-3 digits)
  if (trimmed.startsWith('+')) {
    // Ensure there are digits after the plus
    const afterPlus = trimmed.substring(1).trim()
    if (!afterPlus || !/^\d/.test(afterPlus.replace(/[\s\-()]/g, ''))) {
      return {
        valid: false,
        error: 'Phone number must have digits after the country code (+)',
      }
    }
  }

  // Check for balanced parentheses if present
  const openParens = (trimmed.match(/\(/g) || []).length
  const closeParens = (trimmed.match(/\)/g) || []).length
  if (openParens !== closeParens) {
    return {
      valid: false,
      error: 'Phone number has unbalanced parentheses',
    }
  }

  // Check that parentheses are properly nested
  let depth = 0
  for (const char of trimmed) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (depth < 0) {
      return {
        valid: false,
        error: 'Phone number has incorrectly nested parentheses',
      }
    }
  }

  return { valid: true }
}

// URL validation
export function validateURL(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'URL is required' }
  }

  try {
    const url = new URL(value)
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(url.protocol)) {
      return {
        valid: false,
        error: 'URL must use http or https protocol',
      }
    }
    return { valid: true }
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format',
    }
  }
}

// Positive number validation
export function validatePositiveNumber(value: number | null): ValidationResult {
  if (value === null) {
    return { valid: false, error: 'Number is required' }
  }

  if (value < 0) {
    return {
      valid: false,
      error: 'Value must be positive',
    }
  }

  return { valid: true }
}

// Percentage validation (0-100)
export function validatePercentage(value: number | null): ValidationResult {
  if (value === null) {
    return { valid: false, error: 'Percentage is required' }
  }

  if (value < 0 || value > 100) {
    return {
      valid: false,
      error: 'Percentage must be between 0 and 100',
    }
  }

  return { valid: true }
}

// Required text validation
export function validateRequired(value: string): ValidationResult {
  if (!value || value.trim() === '') {
    return { valid: false, error: 'This field is required' }
  }
  return { valid: true }
}

// Digital Token Identifier validation (basic format check)
export function validateDTI(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'Digital Token Identifier is required' }
  }

  // DTI should be alphanumeric, typically 3-10 characters
  if (!/^[A-Z0-9]{1,20}$/i.test(value)) {
    return {
      valid: false,
      error: 'Invalid Digital Token Identifier format',
    }
  }

  return { valid: true }
}

// MIC (Market Identifier Code) validation
// Format: 4 uppercase letters
export function validateMIC(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'MIC is required' }
  }

  if (!/^[A-Z]{4}$/.test(value.toUpperCase())) {
    return {
      valid: false,
      error: 'MIC must be exactly 4 letters',
    }
  }

  return { valid: true }
}
