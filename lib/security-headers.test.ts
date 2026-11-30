import { describe, expect, it } from 'vitest'

import {
  type HeaderRule,
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from './security-headers'

function headersFor(rules: HeaderRule[], source: string) {
  const rule = rules.find((r) => r.source === source)
  return Object.fromEntries((rule?.headers ?? []).map((h) => [h.key, h.value]))
}

function directives(csp: string) {
  return Object.fromEntries(
    csp.split(';').map((d) => {
      const [name, ...values] = d.trim().split(/\s+/)
      return [name, values]
    })
  )
}

describe('buildSecurityHeaders', () => {
  it('sets the baseline headers on every route', () => {
    const all = headersFor(
      buildSecurityHeaders({ NODE_ENV: 'development' }),
      '/:path*'
    )
    expect(all).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      'Cross-Origin-Opener-Policy': 'same-origin',
    })
    expect(all['Permissions-Policy']).toContain('camera=()')
    expect(all['Permissions-Policy']).toContain('microphone=()')
    expect(all['Permissions-Policy']).toContain('geolocation=()')
  })

  it('omits the CSP in development', () => {
    const all = headersFor(
      buildSecurityHeaders({ NODE_ENV: 'development' }),
      '/:path*'
    )
    expect(all['Content-Security-Policy']).toBeUndefined()
  })

  it('adds the CSP to production builds', () => {
    const all = headersFor(
      buildSecurityHeaders({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
      }),
      '/:path*'
    )
    const csp = directives(all['Content-Security-Policy'])
    expect(csp['default-src']).toEqual(["'self'"])
    expect(csp['script-src']).toEqual(["'self'", "'unsafe-inline'"])
    expect(csp['connect-src']).toEqual(["'self'"])
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['base-uri']).toEqual(["'none'"])
    expect(csp['form-action']).toEqual(["'self'"])
    expect(csp['frame-src']).toEqual(["'self'", 'blob:'])
    expect(csp['img-src']).toEqual(["'self'", 'data:', 'blob:'])
    expect(csp).toHaveProperty('upgrade-insecure-requests')
    expect(all['Content-Security-Policy']).not.toContain('unsafe-eval')
  })

  it('does not upgrade requests for local production builds', () => {
    expect(
      buildContentSecurityPolicy({ NODE_ENV: 'production' })
    ).not.toContain('upgrade-insecure-requests')
  })

  it('allows the Vercel toolbar on previews only', () => {
    expect(
      buildContentSecurityPolicy({
        NODE_ENV: 'production',
        VERCEL_ENV: 'preview',
      })
    ).toContain('https://vercel.live')
    expect(
      buildContentSecurityPolicy({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
      })
    ).not.toContain('vercel.live')
  })

  it('marks non-production Vercel deployments noindex', () => {
    for (const VERCEL_ENV of ['preview', 'development', 'staging']) {
      const rules = buildSecurityHeaders({ NODE_ENV: 'production', VERCEL_ENV })
      expect(headersFor(rules, '/:path*')['X-Robots-Tag']).toBe(
        'noindex, nofollow'
      )
    }
  })

  it('keeps production and local indexable except the editor and API', () => {
    for (const env of [
      { NODE_ENV: 'production', VERCEL_ENV: 'production' },
      { NODE_ENV: 'production' },
    ]) {
      const rules = buildSecurityHeaders(env)
      expect(headersFor(rules, '/:path*')['X-Robots-Tag']).toBeUndefined()
      expect(headersFor(rules, '/draft')['X-Robots-Tag']).toBe(
        'noindex, nofollow'
      )
      expect(headersFor(rules, '/api/:path*')['X-Robots-Tag']).toBe(
        'noindex, nofollow'
      )
    }
  })
})
