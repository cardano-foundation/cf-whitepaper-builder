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

/**
 * Keys an earlier version of the form sent. The form no longer asks for a
 * name or an e-mail address; a page that was open across the change may still
 * send them, so they are accepted and discarded unread instead of failing the
 * whole submission.
 */
const DISCARDED_KEYS = new Set<string>(['name', 'email'])

const ALLOWED_KEYS = new Set<string>([
  'type',
  'message',
  FEEDBACK_HONEYPOT_FIELD,
  ...DISCARDED_KEYS,
])

/** What is stored: the feedback type and the message, nothing about the sender. */
export interface FeedbackSubmission {
  type: FeedbackType
  message: string
}

export type FeedbackField = 'type' | 'message' | 'body'

export type FeedbackValidation =
  | { ok: true; value: FeedbackSubmission; honeypot: boolean }
  | { ok: false; field: FeedbackField; error: string }

// Control characters except tab and line feed, plus C1 controls.
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g

export function isFeedbackType(value: unknown): value is FeedbackType {
  return (
    typeof value === 'string' &&
    (FEEDBACK_TYPES as readonly string[]).includes(value)
  )
}

/** Normalises line endings, drops control characters and trims. */
export function normaliseMessage(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '').trim()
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

  if (typeof record.message !== 'string') {
    return { ok: false, field: 'message', error: 'Please enter a message.' }
  }
  const message = normaliseMessage(record.message)
  const lengthError = messageLengthError(message)
  if (lengthError) return { ok: false, field: 'message', error: lengthError }

  return {
    ok: true,
    value: { type: record.type, message },
    honeypot: honeypot.value.trim() !== '',
  }
}
