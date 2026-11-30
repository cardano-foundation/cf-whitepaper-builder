/**
 * Feedback form contract, shared by the dialog (client-side checks, limits,
 * counters) and /api/feedback (authoritative validation).
 */

export const FEEDBACK_TYPES = ['bug', 'feature', 'general'] as const
export type FeedbackType = (typeof FEEDBACK_TYPES)[number]

export const FEEDBACK_TYPE_LABELS: Readonly<Record<FeedbackType, string>> = {
  bug: 'Bug report',
  feature: 'Feature request',
  general: 'General feedback',
}

export const FEEDBACK_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 4000,
} as const

/** Upper bound for the raw JSON request body, in bytes. */
export const FEEDBACK_MAX_BODY_BYTES = 32 * 1024

/**
 * Name of the hidden honeypot input. People never see or fill it; naive bots
 * fill every field. A filled honeypot is accepted silently and discarded.
 */
export const FEEDBACK_HONEYPOT_FIELD = 'website'

const ALLOWED_KEYS = new Set<string>([
  'type',
  'name',
  'email',
  'message',
  FEEDBACK_HONEYPOT_FIELD,
])

export interface FeedbackSubmission {
  type: FeedbackType
  name?: string
  email?: string
  message: string
}

export type FeedbackField = 'type' | 'name' | 'email' | 'message' | 'body'

export type FeedbackValidation =
  | { ok: true; value: FeedbackSubmission; honeypot: boolean }
  | { ok: false; field: FeedbackField; error: string }

// Control characters except tab and line feed, plus C1 controls.
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g
const SINGLE_LINE_CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g

/** Deliberately simple: one @, no spaces or brackets, a dot in the domain. */
const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:".]+(?:\.[^\s@<>()[\]\\,;:".]+)+$/

export function isFeedbackType(value: unknown): value is FeedbackType {
  return (
    typeof value === 'string' &&
    (FEEDBACK_TYPES as readonly string[]).includes(value)
  )
}

/** Trims and collapses a single-line value (name, e-mail). */
export function normaliseSingleLine(value: string): string {
  return value
    .replace(SINGLE_LINE_CONTROL_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Normalises line endings, drops control characters and trims. */
export function normaliseMessage(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '').trim()
}

export function isValidFeedbackEmail(value: string): boolean {
  return value.length <= FEEDBACK_LIMITS.emailMax && EMAIL_PATTERN.test(value)
}

/** Message length rule shared by the counter in the dialog and the server. */
export function messageLengthError(message: string): string | null {
  const { messageMin, messageMax } = FEEDBACK_LIMITS
  if (message.length < messageMin) {
    return `Please write at least ${messageMin} characters.`
  }
  if (message.length > messageMax) {
    return `Please keep your message under ${messageMax} characters.`
  }
  return null
}

const NAME_TOO_LONG = `Please keep your name under ${FEEDBACK_LIMITS.nameMax} characters.`
const INVALID_EMAIL = 'Please enter a valid email address or leave it empty.'

/** The fields a person types into in the feedback dialog. */
export type FeedbackInputField = 'name' | 'email' | 'message'

/**
 * Every problem with the typed fields at once, so the dialog can show them
 * together. Uses the same rules and messages as validateFeedback().
 */
export function getFeedbackFieldErrors(input: {
  name: string
  email: string
  message: string
}): Partial<Record<FeedbackInputField, string>> {
  const errors: Partial<Record<FeedbackInputField, string>> = {}
  if (normaliseSingleLine(input.name).length > FEEDBACK_LIMITS.nameMax) {
    errors.name = NAME_TOO_LONG
  }
  const email = normaliseSingleLine(input.email)
  if (email && !isValidFeedbackEmail(email)) errors.email = INVALID_EMAIL
  const lengthError = messageLengthError(normaliseMessage(input.message))
  if (lengthError) errors.message = lengthError
  return errors
}

function optionalString(
  input: Record<string, unknown>,
  key: string
): { ok: true; value: string } | { ok: false } {
  const raw = input[key]
  if (raw === undefined || raw === null) return { ok: true, value: '' }
  if (typeof raw !== 'string') return { ok: false }
  return { ok: true, value: raw }
}

/** Strict validation of an untrusted feedback payload. */
export function validateFeedback(input: unknown): FeedbackValidation {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, field: 'body', error: 'Invalid request.' }
  }
  const record = input as Record<string, unknown>
  for (const key of Object.keys(record)) {
    if (!ALLOWED_KEYS.has(key)) {
      return { ok: false, field: 'body', error: 'Invalid request.' }
    }
  }

  if (!isFeedbackType(record.type)) {
    return { ok: false, field: 'type', error: 'Please choose a feedback type.' }
  }

  const honeypot = optionalString(record, FEEDBACK_HONEYPOT_FIELD)
  if (!honeypot.ok) {
    return { ok: false, field: 'body', error: 'Invalid request.' }
  }

  const nameRaw = optionalString(record, 'name')
  if (!nameRaw.ok) {
    return { ok: false, field: 'name', error: 'Please enter a valid name.' }
  }
  const name = normaliseSingleLine(nameRaw.value)
  if (name.length > FEEDBACK_LIMITS.nameMax) {
    return { ok: false, field: 'name', error: NAME_TOO_LONG }
  }

  const emailRaw = optionalString(record, 'email')
  if (!emailRaw.ok) {
    return { ok: false, field: 'email', error: 'Please enter a valid email.' }
  }
  const email = normaliseSingleLine(emailRaw.value)
  if (email && !isValidFeedbackEmail(email)) {
    return { ok: false, field: 'email', error: INVALID_EMAIL }
  }

  if (typeof record.message !== 'string') {
    return { ok: false, field: 'message', error: 'Please enter a message.' }
  }
  const message = normaliseMessage(record.message)
  const lengthError = messageLengthError(message)
  if (lengthError) return { ok: false, field: 'message', error: lengthError }

  const value: FeedbackSubmission = { type: record.type, message }
  if (name) value.name = name
  if (email) value.email = email
  return { ok: true, value, honeypot: honeypot.value.trim() !== '' }
}
