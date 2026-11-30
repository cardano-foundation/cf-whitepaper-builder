'use client'

import Link from 'next/link'
import { type FormEvent, useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  FEEDBACK_HONEYPOT_FIELD,
  FEEDBACK_LIMITS,
  FEEDBACK_TYPES,
  FEEDBACK_TYPE_LABELS,
  type FeedbackField,
  type FeedbackInputField,
  type FeedbackType,
  getFeedbackFieldErrors,
  isFeedbackType,
  validateFeedback,
} from '@/lib/feedback/schema'
import {
  findFocusFallback,
  useDialogFocusReturn,
} from '@/lib/hooks/use-dialog-focus-return'
import { INTERNAL_LINKS } from '@/lib/links'
import { cn } from '@/lib/utils'

interface FeedbackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Please check your feedback and try again.',
  403: 'Feedback can only be sent from this site. Please reload the page and try again.',
  413: 'Your feedback is too long. Please shorten it and try again.',
  415: 'Your feedback could not be sent. Please reload the page and try again.',
  429: 'Too many feedback submissions. Please wait a few minutes and try again.',
  502: 'Your feedback could not be delivered. Please try again later.',
  503: 'Feedback is temporarily unavailable. Please try again later.',
}

const FALLBACK_ERROR =
  'Your feedback could not be sent. Please check your connection and try again.'

/**
 * Where focus goes after closing when the opener is gone, e.g. the
 * feedback button of the mobile drawer, which closes before the dialog opens.
 */
function feedbackFocusFallback() {
  return findFocusFallback('feedback', 'contents')
}

async function errorFromResponse(res: Response): Promise<string> {
  try {
    const data: unknown = await res.json()
    if (
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof data.error === 'string' &&
      data.error
    ) {
      return data.error
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return STATUS_MESSAGES[res.status] ?? FALLBACK_ERROR
}

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const ids = useId()
  const nameId = `${ids}-name`
  const emailId = `${ids}-email`
  const typeId = `${ids}-type`
  const messageId = `${ids}-message`
  const honeypotId = `${ids}-hp`
  const noticeId = `${ids}-notice`
  const counterId = `${ids}-count`
  const errorId = `${ids}-error`

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [type, setType] = useState<FeedbackType>('general')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [errorField, setErrorField] = useState<FeedbackField | null>(null)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FeedbackInputField, string>>
  >({})
  const focusReturn = useDialogFocusReturn(feedbackFocusFallback)

  // Guards against double submission even before React re-renders.
  const inFlight = useRef(false)
  const abortRef = useRef<AbortController | null>(null)

  const resetForm = () => {
    abortRef.current?.abort()
    abortRef.current = null
    inFlight.current = false
    setName('')
    setEmail('')
    setType('general')
    setMessage('')
    setHoneypot('')
    setStatus('idle')
    setErrorMessage('')
    setErrorField(null)
    setFieldErrors({})
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm()
    onOpenChange(next)
  }

  /** Clears the server error and the edited field's own error. */
  const clearError = (field: FeedbackInputField) => {
    if (status === 'error') {
      setStatus('idle')
      setErrorMessage('')
      setErrorField(null)
    }
    if (fieldErrors[field]) {
      setFieldErrors((previous) => {
        const next = { ...previous }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (inFlight.current) return

    const payload = {
      type,
      name: name.trim() || undefined,
      email: email.trim() || undefined,
      message: message.trim(),
      [FEEDBACK_HONEYPOT_FIELD]: honeypot,
    }
    // Show every problem with the typed fields at once.
    const typedErrors = getFeedbackFieldErrors({ name, email, message })
    if (Object.keys(typedErrors).length > 0) {
      setFieldErrors(typedErrors)
      setErrorMessage('')
      setErrorField(null)
      setStatus('error')
      return
    }
    setFieldErrors({})
    const check = validateFeedback(payload)
    if (!check.ok) {
      setErrorMessage(check.error)
      setErrorField(check.field)
      setStatus('error')
      return
    }

    inFlight.current = true
    const controller = new AbortController()
    abortRef.current = controller
    setStatus('submitting')
    setErrorMessage('')
    setErrorField(null)

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if (!res.ok) {
        setErrorMessage(await errorFromResponse(res))
        setStatus('error')
        return
      }
      setStatus('success')
    } catch {
      if (controller.signal.aborted) return
      setErrorMessage(FALLBACK_ERROR)
      setStatus('error')
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        inFlight.current = false
      }
    }
  }

  const submitting = status === 'submitting'
  const messageLength = message.trim().length
  const fieldErrorId = (field: FeedbackInputField) => `${ids}-${field}-error`
  const isInvalid = (field: FeedbackInputField) =>
    Boolean(fieldErrors[field]) || (status === 'error' && errorField === field)
  const describedError = (field: FeedbackInputField) =>
    fieldErrors[field]
      ? fieldErrorId(field)
      : status === 'error' && errorField === field
        ? errorId
        : undefined
  const fieldErrorList = (['name', 'email', 'message'] as const).flatMap(
    (field) => {
      const error = fieldErrors[field]
      return error ? [{ field, error }] : []
    }
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onOpenAutoFocus={focusReturn.onOpenAutoFocus}
        onCloseAutoFocus={focusReturn.onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle>Send feedback</DialogTitle>
          <DialogDescription>
            Report a bug, suggest a feature, or share general feedback.
          </DialogDescription>
        </DialogHeader>

        {status === 'success' ? (
          <>
            <div className="py-6 text-center" role="status">
              <p className="text-foreground mb-1 font-medium">
                Thank you for your feedback.
              </p>
              <p className="text-muted-foreground text-sm">
                Your submission has been received.
              </p>
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => handleOpenChange(false)}>
                Close
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit}
            aria-describedby={noticeId}
            aria-busy={submitting}
            className="space-y-4"
          >
            <fieldset disabled={submitting} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={nameId}>
                    Name{' '}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id={nameId}
                    name="name"
                    autoComplete="name"
                    value={name}
                    maxLength={FEEDBACK_LIMITS.nameMax}
                    aria-invalid={isInvalid('name') || undefined}
                    aria-describedby={describedError('name')}
                    onChange={(e) => {
                      setName(e.target.value)
                      clearError('name')
                    }}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={emailId}>
                    Email{' '}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    spellCheck={false}
                    value={email}
                    maxLength={FEEDBACK_LIMITS.emailMax}
                    aria-invalid={isInvalid('email') || undefined}
                    aria-describedby={describedError('email')}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      clearError('email')
                    }}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={typeId}>Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) => {
                    if (isFeedbackType(value)) setType(value)
                  }}
                  disabled={submitting}
                >
                  <SelectTrigger id={typeId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FEEDBACK_TYPES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {FEEDBACK_TYPE_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={messageId}>
                  Message{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Textarea
                  id={messageId}
                  name="message"
                  value={message}
                  required
                  aria-required="true"
                  minLength={FEEDBACK_LIMITS.messageMin}
                  maxLength={FEEDBACK_LIMITS.messageMax}
                  aria-invalid={isInvalid('message') || undefined}
                  aria-describedby={[counterId, describedError('message')]
                    .filter(Boolean)
                    .join(' ')}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    clearError('message')
                  }}
                  placeholder="Describe your feedback (at least 10 characters)"
                  rows={4}
                  className="max-h-64"
                />
                <p
                  id={counterId}
                  className={cn(
                    'text-muted-foreground text-right text-xs tabular-nums',
                    messageLength > 0 &&
                      messageLength < FEEDBACK_LIMITS.messageMin &&
                      'text-destructive'
                  )}
                >
                  {messageLength} / {FEEDBACK_LIMITS.messageMax} characters
                </p>
              </div>

              {/* Honeypot: hidden from people and assistive technology. */}
              <div
                aria-hidden="true"
                className="absolute -left-[10000px] h-px w-px overflow-hidden"
              >
                <label htmlFor={honeypotId}>Leave this field empty</label>
                <input
                  id={honeypotId}
                  name={FEEDBACK_HONEYPOT_FIELD}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
            </fieldset>

            {fieldErrorList.length > 0 && (
              <div role="alert" className="text-destructive space-y-1 text-sm">
                {fieldErrorList.map(({ field, error }) => (
                  <p key={field} id={fieldErrorId(field)}>
                    {error}
                  </p>
                ))}
              </div>
            )}
            {status === 'error' && errorMessage && (
              <p id={errorId} role="alert" className="text-destructive text-sm">
                {errorMessage}
              </p>
            )}

            <p
              id={noticeId}
              className="text-muted-foreground bg-muted/50 rounded-md px-3 py-2 text-xs leading-relaxed"
            >
              When you submit, the feedback type, your message and, if you enter
              them, your name and email are sent to this site&apos;s server and
              stored as an issue in a GitHub repository managed by the Cardano
              Foundation for this tool, where its maintainers can read them.
              Name and email are optional. Do not include confidential content
              from your draft.{' '}
              <Link
                href={INTERNAL_LINKS.toolPrivacy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2"
              >
                Privacy information
                <span className="sr-only"> (opens in a new tab)</span>
              </Link>
            </p>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Sending\u2026' : 'Send feedback'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
