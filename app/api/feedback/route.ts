import { NextResponse } from 'next/server'

import { createGitHubIssue, isValidRepoSlug } from '@/lib/feedback/github'
import { buildFeedbackIssue } from '@/lib/feedback/issue'
import { createRateLimiter } from '@/lib/feedback/rate-limit'
import {
  getClientIp,
  isJsonContentType,
  isSameOriginRequest,
  readBodyWithLimit,
} from '@/lib/feedback/request'
import {
  FEEDBACK_MAX_BODY_BYTES,
  validateFeedback,
} from '@/lib/feedback/schema'
import { APP_VERSION, BUILD_ID } from '@/lib/site'

export const runtime = 'nodejs'

// The function region (EU, Frankfurt: fra1) is set in vercel.json; the
// `preferredRegion` segment config is deprecated in Next.js 16.

/**
 * Best-effort, per-instance limits (see lib/feedback/rate-limit.ts): every
 * request counts against its client's budget, but only valid submissions
 * that are about to be sent to GitHub count against the shared budget. A
 * Vercel Firewall rate-limit rule on POST /api/feedback is still recommended.
 */
const limiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxPerKey: 5,
  maxGlobal: 60,
})

function reply(
  status: number,
  body: Record<string, unknown>,
  headers: Record<string, string> = {}
) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

const UNAVAILABLE =
  'Feedback is temporarily unavailable. Please try again later.'

function tooManyRequests(retryAfterSeconds: number) {
  return reply(
    429,
    {
      error:
        'Too many feedback submissions. Please wait a few minutes and try again.',
    },
    { 'Retry-After': String(retryAfterSeconds) }
  )
}

export async function POST(request: Request) {
  const token = process.env.GITHUB_TOKEN
  const repo = process.env.GITHUB_REPO
  if (!token || !repo || !isValidRepoSlug(repo)) {
    console.error('[feedback] Feedback is not configured on this deployment')
    return reply(503, { error: UNAVAILABLE })
  }

  if (!isJsonContentType(request.headers.get('content-type'))) {
    return reply(415, { error: 'Unsupported request format.' })
  }

  if (!isSameOriginRequest(request.headers)) {
    return reply(403, {
      error: 'Feedback can only be sent from the feedback form on this site.',
    })
  }

  const client = limiter.checkClient(getClientIp(request.headers))
  if (!client.allowed) return tooManyRequests(client.retryAfterSeconds)

  const raw = await readBodyWithLimit(request, FEEDBACK_MAX_BODY_BYTES)
  if (!raw.ok) {
    return raw.reason === 'too_large'
      ? reply(413, { error: 'Your feedback is too long.' })
      : reply(400, { error: 'Invalid request.' })
  }

  let payload: unknown
  try {
    payload = JSON.parse(raw.text)
  } catch {
    return reply(400, { error: 'Invalid request.' })
  }

  const result = validateFeedback(payload)
  if (!result.ok) {
    return reply(400, { error: result.error, field: result.field })
  }

  // Honeypot filled: answer like a success so bots learn nothing.
  if (result.honeypot) return reply(201, { success: true })

  // Charged only now, so malformed and spam requests cannot use up the
  // shared budget for everyone else.
  const delivery = limiter.consumeGlobal()
  if (!delivery.allowed) return tooManyRequests(delivery.retryAfterSeconds)

  const issue = buildFeedbackIssue(result.value, {
    appVersion: APP_VERSION,
    buildId: BUILD_ID,
  })
  const created = await createGitHubIssue({ token, repo, issue })
  if (created.ok) return reply(201, { success: true })

  if (created.reason === 'rate_limited') {
    return reply(503, { error: UNAVAILABLE })
  }
  return reply(502, {
    error: 'Your feedback could not be delivered. Please try again later.',
  })
}
