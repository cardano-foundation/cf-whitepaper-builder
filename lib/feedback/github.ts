/**
 * Creates a GitHub issue for a feedback submission. Server-only.
 *
 * Failures are logged with status codes and GitHub's request id only, never
 * with submitter data.
 */
import type { FeedbackIssue } from './issue'

const GITHUB_API = 'https://api.github.com'
export const GITHUB_TIMEOUT_MS = 10_000

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/

export function isValidRepoSlug(repo: string): boolean {
  return REPO_PATTERN.test(repo)
}

export type CreateIssueResult =
  | { ok: true }
  | {
      ok: false
      reason: 'rate_limited' | 'rejected' | 'timeout' | 'network'
      status?: number
    }

export interface CreateIssueOptions {
  token: string
  repo: string
  issue: FeedbackIssue
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

function isRateLimited(response: Response): boolean {
  if (response.status === 429) return true
  if (response.status !== 403) return false
  return (
    response.headers.get('x-ratelimit-remaining') === '0' ||
    response.headers.has('retry-after')
  )
}

function logFailure(message: string, response?: Response) {
  console.error(`[feedback] ${message}`, {
    status: response?.status,
    githubRequestId: response?.headers.get('x-github-request-id') ?? undefined,
  })
}

export async function createGitHubIssue({
  token,
  repo,
  issue,
  fetchImpl = fetch,
  timeoutMs = GITHUB_TIMEOUT_MS,
}: CreateIssueOptions): Promise<CreateIssueResult> {
  const post = (payload: Partial<FeedbackIssue>) =>
    fetchImpl(`${GITHUB_API}/repos/${repo}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'mica-white-paper-generator-feedback',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    })

  try {
    let response = await post(issue)

    // 422 can mean the labels are not usable by this token; the issue
    // matters more than its label, so retry once without them.
    if (response.status === 422 && issue.labels.length > 0) {
      logFailure(
        'GitHub rejected the issue with labels; retrying without',
        response
      )
      response = await post({ title: issue.title, body: issue.body })
    }

    if (response.ok) return { ok: true }

    if (isRateLimited(response)) {
      logFailure('GitHub rate limit reached', response)
      return { ok: false, reason: 'rate_limited', status: response.status }
    }
    logFailure('GitHub issue creation failed', response)
    return { ok: false, reason: 'rejected', status: response.status }
  } catch (error) {
    const timedOut =
      error instanceof DOMException &&
      (error.name === 'TimeoutError' || error.name === 'AbortError')
    console.error(
      `[feedback] GitHub request ${timedOut ? 'timed out' : 'failed'}`,
      { errorName: error instanceof Error ? error.name : typeof error }
    )
    return { ok: false, reason: timedOut ? 'timeout' : 'network' }
  }
}
