import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from './route'

const fetchMock = vi.fn<typeof fetch>()
vi.stubGlobal('fetch', fetchMock)
vi.spyOn(console, 'error').mockImplementation(() => {})

let ipCounter = 0

function request(
  body: unknown,
  headers: Record<string, string> = {},
  raw?: string
): Request {
  ipCounter += 1
  return new Request('https://app.example.org/api/feedback', {
    method: 'POST',
    body: raw ?? JSON.stringify(body),
    headers: {
      host: 'app.example.org',
      origin: 'https://app.example.org',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-real-ip': `10.0.0.${ipCounter}`,
      ...headers,
    },
  })
}

const valid = { type: 'bug', message: 'The export button does nothing.' }

describe('POST /api/feedback', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubEnv('GITHUB_TOKEN', 'test-token')
    vi.stubEnv('GITHUB_REPO', 'owner/repo')
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('creates an issue for a valid submission', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 201 }))
    const res = await POST(request(valid))
    expect(res.status).toBe(201)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.github.com/repos/owner/repo/issues')
    const sent = JSON.parse(String(init?.body)) as { body: string }
    expect(sent.body).toContain('```text\nThe export button does nothing.\n```')
  })

  it('returns 503 when not configured', async () => {
    vi.stubEnv('GITHUB_TOKEN', '')
    expect((await POST(request(valid))).status).toBe(503)
    vi.stubEnv('GITHUB_TOKEN', 'test-token')
    vi.stubEnv('GITHUB_REPO', 'not a repo')
    expect((await POST(request(valid))).status).toBe(503)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns 415 for non-JSON content types', async () => {
    const res = await POST(request(valid, { 'content-type': 'text/plain' }))
    expect(res.status).toBe(415)
  })

  it('returns 403 for cross-site requests', async () => {
    const res = await POST(
      request(valid, {
        origin: 'https://evil.example',
        'sec-fetch-site': 'cross-site',
      })
    )
    expect(res.status).toBe(403)
  })

  it('returns 413 for oversized bodies', async () => {
    const res = await POST(
      request(
        null,
        {},
        JSON.stringify({ ...valid, message: 'x'.repeat(40_000) })
      )
    )
    expect(res.status).toBe(413)
  })

  it.each([
    ['invalid JSON', 'not-json{'],
    ['null body', 'null'],
    ['number message', JSON.stringify({ type: 'bug', message: 12345 })],
    ['array message', JSON.stringify({ type: 'bug', message: ['a'] })],
    ['object honeypot', JSON.stringify({ ...valid, website: { a: 1 } })],
    ['unknown key', JSON.stringify({ ...valid, admin: true })],
  ])('returns 400 for %s', async (_label, raw) => {
    const res = await POST(request(null, {}, raw))
    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string }
    expect(typeof body.error).toBe('string')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('pretends success for a filled honeypot without calling GitHub', async () => {
    const res = await POST(request({ ...valid, website: 'https://spam' }))
    expect(res.status).toBe(201)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rate limits repeated submissions from one client', async () => {
    fetchMock.mockImplementation(
      async () => new Response('{}', { status: 201 })
    )
    const headers = { 'x-real-ip': '192.0.2.77' }
    const statuses: number[] = []
    for (let i = 0; i < 7; i++) {
      statuses.push((await POST(request(valid, headers))).status)
    }
    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201])
    const limited = await POST(request(valid, headers))
    expect(limited.status).toBe(429)
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0)
  })

  it('returns 502 when GitHub rejects the issue', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 401 }))
    expect((await POST(request(valid))).status).toBe(502)
  })

  it('returns 503 when GitHub rate limits the token', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 429 }))
    expect((await POST(request(valid))).status).toBe(503)
  })

  it('returns 502 when GitHub is unreachable', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'))
    expect((await POST(request(valid))).status).toBe(502)
  })
})

describe('POST /api/feedback shared budget', () => {
  beforeEach(() => {
    // Re-stubbed here: the block above restores the real fetch in afterAll.
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
    fetchMock.mockImplementation(
      async () => new Response('{}', { status: 201 })
    )
    vi.stubEnv('GITHUB_TOKEN', 'test-token')
    vi.stubEnv('GITHUB_REPO', 'owner/repo')
    // A fresh module instance has a fresh, empty limiter.
    vi.resetModules()
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('does not let invalid or spam requests use up the shared budget', async () => {
    const { POST: post } = await import('./route')
    // 40 clients each use their whole per-client budget on bad requests.
    for (let client = 0; client < 40; client++) {
      const headers = { 'x-real-ip': `198.51.100.${client}` }
      for (let i = 0; i < 4; i++) {
        expect((await post(request(null, headers, 'garbage'))).status).toBe(400)
      }
      const spam = await post(request({ ...valid, website: 'x' }, headers))
      expect(spam.status).toBe(201)
    }
    expect(fetchMock).not.toHaveBeenCalled()

    // A real submission from someone else still goes through.
    const res = await post(request(valid))
    expect(res.status).toBe(201)
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('caps deliveries to GitHub across clients', async () => {
    const { POST: post } = await import('./route')
    for (let i = 0; i < 60; i++) {
      expect((await post(request(valid))).status).toBe(201)
    }
    const limited = await post(request(valid))
    expect(limited.status).toBe(429)
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(fetchMock).toHaveBeenCalledTimes(60)
  })
})
