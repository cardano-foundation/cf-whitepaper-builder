import { describe, expect, it } from 'vitest'

import {
  getClientIp,
  isJsonContentType,
  isSameOriginRequest,
  readBodyWithLimit,
} from './request'

describe('isJsonContentType', () => {
  it.each([
    ['application/json', true],
    ['application/json; charset=utf-8', true],
    ['Application/JSON', true],
    ['text/plain', false],
    ['application/x-www-form-urlencoded', false],
    ['multipart/form-data; boundary=x', false],
    ['application/jsonp', false],
    ['', false],
  ])('%s -> %s', (value, expected) => {
    expect(isJsonContentType(value)).toBe(expected)
  })

  it('rejects a missing header', () => {
    expect(isJsonContentType(null)).toBe(false)
  })
})

describe('isSameOriginRequest', () => {
  const h = (init: Record<string, string>) => new Headers(init)

  it('accepts a same-origin browser request', () => {
    expect(
      isSameOriginRequest(
        h({
          host: 'app.example.org',
          origin: 'https://app.example.org',
          'sec-fetch-site': 'same-origin',
        })
      )
    ).toBe(true)
  })

  it('accepts Origin without Sec-Fetch-Site (older browsers)', () => {
    expect(
      isSameOriginRequest(
        h({ host: 'localhost:3000', origin: 'http://localhost:3000' })
      )
    ).toBe(true)
  })

  it('accepts a match on x-forwarded-host', () => {
    expect(
      isSameOriginRequest(
        h({
          host: 'internal:3000',
          'x-forwarded-host': 'app.example.org',
          origin: 'https://app.example.org',
        })
      )
    ).toBe(true)
  })

  it.each([
    [{ host: 'app.example.org', origin: 'https://evil.example' }],
    [{ host: 'app.example.org', origin: 'null' }],
    [{ host: 'app.example.org', 'sec-fetch-site': 'cross-site' }],
    [{ host: 'app.example.org', 'sec-fetch-site': 'same-site' }],
    [
      {
        host: 'app.example.org',
        origin: 'https://app.example.org',
        'sec-fetch-site': 'cross-site',
      },
    ],
    [{ host: 'app.example.org' }],
    [
      {
        host: 'app.example.org',
        origin: 'https://app.example.org.evil.example',
      },
    ],
  ])('rejects %j', (init) => {
    expect(isSameOriginRequest(h(init))).toBe(false)
  })
})

describe('getClientIp', () => {
  it('prefers x-real-ip', () => {
    expect(
      getClientIp(
        new Headers({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '5.6.7.8' })
      )
    ).toBe('1.2.3.4')
  })

  it('uses the first x-forwarded-for entry', () => {
    expect(
      getClientIp(new Headers({ 'x-forwarded-for': ' 5.6.7.8 , 9.9.9.9' }))
    ).toBe('5.6.7.8')
  })

  it('falls back to unknown', () => {
    expect(getClientIp(new Headers())).toBe('unknown')
    expect(getClientIp(new Headers({ 'x-real-ip': 'x'.repeat(100) }))).toBe(
      'unknown'
    )
  })
})

describe('readBodyWithLimit', () => {
  const post = (body: BodyInit, headers: Record<string, string> = {}) =>
    new Request('http://localhost/api/feedback', {
      method: 'POST',
      body,
      headers,
    })

  it('reads a small body', async () => {
    await expect(
      readBodyWithLimit(post('{"a":"\u00E9"}'), 100)
    ).resolves.toEqual({ ok: true, text: '{"a":"\u00E9"}' })
  })

  it('rejects a declared oversize body', async () => {
    await expect(
      readBodyWithLimit(post('x', { 'content-length': '999999' }), 100)
    ).resolves.toEqual({ ok: false, reason: 'too_large' })
  })

  it('rejects an oversize body without trusting Content-Length', async () => {
    await expect(
      readBodyWithLimit(post('x'.repeat(101)), 100)
    ).resolves.toEqual({ ok: false, reason: 'too_large' })
  })

  it('rejects invalid UTF-8', async () => {
    await expect(
      readBodyWithLimit(post(new Uint8Array([0x7b, 0xff, 0xfe, 0x7d])), 100)
    ).resolves.toEqual({ ok: false, reason: 'unreadable' })
  })
})
