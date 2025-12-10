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

// Email validation
export function validateEmail(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'Email is required' }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(value)) {
    return {
      valid: false,
      error: 'Invalid email format',
    }
  }

  return { valid: true }
}

// Phone validation (basic)
export function validatePhone(value: string): ValidationResult {
  if (!value) {
    return { valid: false, error: 'Phone number is required' }
  }

  // Allow digits, spaces, dashes, plus sign, parentheses
  const phoneRegex = /^[+\d\s\-()]+$/
  if (!phoneRegex.test(value)) {
    return {
      valid: false,
      error: 'Invalid phone number format',
    }
  }

  // Must have at least 6 digits
  const digitsOnly = value.replace(/\D/g, '')
  if (digitsOnly.length < 6) {
    return {
      valid: false,
      error: 'Phone number must have at least 6 digits',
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
    new URL(value)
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
