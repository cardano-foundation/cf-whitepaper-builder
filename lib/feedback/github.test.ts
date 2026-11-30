import { afterEach, describe, expect, it, vi } from 'vitest'

import { createGitHubIssue, isValidRepoSlug } from './github'
import type { FeedbackIssue } from './issue'

const issue: FeedbackIssue = {
  title: '[Bug report] x',
  body: 'secret@example.org wrote something',
  labels: ['feedback:bug'],
}

function mockFetch(...responses: Array<Response | Error>) {
  const calls: Array<{ url: string; body: unknown; signal: unknown }> = []
  const impl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      body: JSON.parse(String(init?.body)),
      signal: init?.signal,
    })
    const next = responses.shift()
    if (!next) throw new Error('unexpected call')
    if (next instanceof Error) throw next
    return next
  })
  return { impl: impl as unknown as typeof fetch, calls }
}

describe('isValidRepoSlug', () => {
  it('accepts owner/repo only', () => {
    expect(isValidRepoSlug('cardano-foundation/some.repo_1')).toBe(true)
    expect(isValidRepoSlug('owner')).toBe(false)
    expect(isValidRepoSlug('owner/repo/issues')).toBe(false)
    expect(isValidRepoSlug('../x/y')).toBe(false)
    expect(isValidRepoSlug('owner/repo?x=1')).toBe(false)
  })
})

describe('createGitHubIssue', () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

  afterEach(() => {
    errorSpy.mockClear()
  })

  it('creates the issue with a timeout signal', async () => {
    const { impl, calls } = mockFetch(new Response('{}', { status: 201 }))
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: true })
    expect(calls[0].url).toBe('https://api.github.com/repos/o/r/issues')
    expect(calls[0].body).toEqual(issue)
    expect(calls[0].signal).toBeInstanceOf(AbortSignal)
  })

  it('retries without labels after a 422', async () => {
    const { impl, calls } = mockFetch(
      new Response('{}', { status: 422 }),
      new Response('{}', { status: 201 })
    )
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: true })
    expect(calls).toHaveLength(2)
    expect(calls[1].body).toEqual({ title: issue.title, body: issue.body })
  })

  it('reports rate limiting', async () => {
    const { impl } = mockFetch(
      new Response('{}', {
        status: 403,
        headers: { 'x-ratelimit-remaining': '0' },
      })
    )
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: false, reason: 'rate_limited', status: 403 })
  })

  it('reports rejections and logs only status data', async () => {
    const { impl } = mockFetch(
      new Response('{"message":"Bad credentials"}', {
        status: 401,
        headers: { 'x-github-request-id': 'ABC:123' },
      })
    )
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: false, reason: 'rejected', status: 401 })
    expect(errorSpy).toHaveBeenCalledWith(expect.any(String), {
      status: 401,
      githubRequestId: 'ABC:123',
    })
    const logged = JSON.stringify(errorSpy.mock.calls)
    expect(logged).not.toContain('secret@example.org')
    expect(logged).not.toContain('Bug report')
  })

  it('reports timeouts', async () => {
    const { impl } = mockFetch(
      new DOMException('The operation timed out.', 'TimeoutError')
    )
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: false, reason: 'timeout' })
  })

  it('reports network errors', async () => {
    const { impl } = mockFetch(new TypeError('fetch failed'))
    await expect(
      createGitHubIssue({ token: 't', repo: 'o/r', issue, fetchImpl: impl })
    ).resolves.toEqual({ ok: false, reason: 'network' })
  })
})
