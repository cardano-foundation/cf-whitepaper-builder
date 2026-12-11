import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  BRAND_COLORS,
  SITE_NAME,
  brandMarkDots,
  getSiteUrl,
  isIndexableDeployment,
  siteUrlWarning,
} from './site'

describe('getSiteUrl', () => {
  it('prefers NEXT_PUBLIC_SITE_URL', () => {
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: 'https://example.org/some/path/',
        VERCEL_ENV: 'production',
        VERCEL_PROJECT_PRODUCTION_URL: 'prod.example.org',
      })
    ).toBe('https://example.org')
  })

  it('accepts a host without scheme', () => {
    expect(getSiteUrl({ NEXT_PUBLIC_SITE_URL: 'example.org' })).toBe(
      'https://example.org'
    )
  })

  it('ignores an invalid NEXT_PUBLIC_SITE_URL', () => {
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: 'ftp://x',
        VERCEL_URL: 'dep.vercel.app',
      })
    ).toBe('https://dep.vercel.app')
  })

  it('uses the production domain on Vercel production', () => {
    expect(
      getSiteUrl({
        VERCEL_ENV: 'production',
        VERCEL_PROJECT_PRODUCTION_URL: 'prod.example.org',
        VERCEL_URL: 'dep-123.vercel.app',
      })
    ).toBe('https://prod.example.org')
  })

  it('uses the deployment URL on previews', () => {
    expect(
      getSiteUrl({
        VERCEL_ENV: 'preview',
        VERCEL_PROJECT_PRODUCTION_URL: 'prod.example.org',
        VERCEL_URL: 'dep-123.vercel.app',
      })
    ).toBe('https://dep-123.vercel.app')
  })

  it('falls back to localhost', () => {
    expect(getSiteUrl({})).toBe('http://localhost:3000')
  })
})

describe('isIndexableDeployment', () => {
  it('indexes Vercel production only among Vercel deployments', () => {
    expect(isIndexableDeployment({ VERCEL_ENV: 'production' })).toBe(true)
    expect(isIndexableDeployment({ VERCEL_ENV: 'preview' })).toBe(false)
    expect(isIndexableDeployment({ VERCEL_ENV: 'development' })).toBe(false)
    expect(
      isIndexableDeployment({
        VERCEL_ENV: 'preview',
        NEXT_PUBLIC_SITE_URL: 'https://example.org',
      })
    ).toBe(false)
  })

  it('indexes a self-hosted build only when it has a real site URL', () => {
    // Without one, canonical and OpenGraph URLs would be localhost.
    expect(isIndexableDeployment({})).toBe(false)
    expect(isIndexableDeployment({ NEXT_PUBLIC_SITE_URL: '  ' })).toBe(false)
    expect(isIndexableDeployment({ NEXT_PUBLIC_SITE_URL: 'ftp://x' })).toBe(
      false
    )
    expect(
      isIndexableDeployment({ NEXT_PUBLIC_SITE_URL: 'https://example.org' })
    ).toBe(true)
  })
})

describe('siteUrlWarning', () => {
  it('warns for production builds outside Vercel without a site URL', () => {
    expect(siteUrlWarning({ NODE_ENV: 'production' })).toMatch(
      /NEXT_PUBLIC_SITE_URL/
    )
    expect(
      siteUrlWarning({
        NODE_ENV: 'production',
        NEXT_PUBLIC_SITE_URL: 'ftp://x',
      })
    ).toMatch(/NEXT_PUBLIC_SITE_URL/)
  })

  it('stays quiet otherwise', () => {
    expect(siteUrlWarning({ NODE_ENV: 'development' })).toBeNull()
    expect(
      siteUrlWarning({ NODE_ENV: 'production', VERCEL_ENV: 'preview' })
    ).toBeNull()
    expect(
      siteUrlWarning({
        NODE_ENV: 'production',
        NEXT_PUBLIC_SITE_URL: 'https://example.org',
      })
    ).toBeNull()
  })
})

describe('brand constants', () => {
  /** WCAG 2 contrast ratio of two #rrggbb colours. */
  function contrast(a: string, b: string): number {
    const luminance = (hex: string) => {
      const [r, g, bl] = [1, 3, 5].map((i) => {
        const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl
    }
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }

  it('uses a primary that its text colour can sit on (WCAG AA)', () => {
    expect(
      contrast(BRAND_COLORS.onPrimary, BRAND_COLORS.primary)
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('meets WCAG AA for page text in both themes', () => {
    expect(
      contrast(BRAND_COLORS.foregroundLight, BRAND_COLORS.backgroundLight)
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(BRAND_COLORS.foregroundDark, BRAND_COLORS.backgroundDark)
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('matches the design tokens in app/styles/tokens.css', () => {
    const tokens = readFileSync(
      join(__dirname, '../app/styles/tokens.css'),
      'utf8'
    )
    // The first match is the :root base palette.
    const token = (name: string) =>
      tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]
    const blue = token('site-cardano-blue')
    const clarity = token('site-clarity')
    const obsidian = token('site-obsidian')
    expect(blue).toBeDefined()
    expect(clarity).toBeDefined()
    expect(obsidian).toBeDefined()
    const same = (a: string, b: string | undefined) =>
      expect(a.toLowerCase()).toBe(b?.toLowerCase())
    same(BRAND_COLORS.primary, blue)
    same(BRAND_COLORS.onPrimary, clarity)
    same(BRAND_COLORS.backgroundLight, clarity)
    same(BRAND_COLORS.foregroundDark, clarity)
    same(BRAND_COLORS.backgroundDark, obsidian)
    same(BRAND_COLORS.foregroundLight, obsidian)
  })

  it('draws the brand mark inside its 32x32 grid', () => {
    const dots = brandMarkDots()
    expect(dots).toHaveLength(30)
    for (const { x, y, d } of dots) {
      expect(x - d / 2).toBeGreaterThan(0)
      expect(y - d / 2).toBeGreaterThan(0)
      expect(x + d / 2).toBeLessThan(32)
      expect(y + d / 2).toBeLessThan(32)
    }
  })
})

it('uses the agreed product name', () => {
  expect(SITE_NAME).toBe('MiCA White Paper Generator')
})

it('accepts host:port without scheme', () => {
  expect(getSiteUrl({ NEXT_PUBLIC_SITE_URL: 'localhost:4000' })).toBe(
    'https://localhost:4000'
  )
})
