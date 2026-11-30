import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import DisclaimerPage from '@/app/disclaimer/page'
import { LandingPage } from '@/components/landing/landing-page'

import { Footer } from './footer'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}))

const NEW_TAB_NOTE = '(opens in a new tab)'

/** Every `<a target="_blank">…</a>` in the markup, with its inner HTML. */
function newTabAnchors(html: string): string[] {
  return [
    ...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g),
  ].map((match) => match[1])
}

describe.each([
  ['Footer', () => <Footer />],
  ['LandingPage', () => <LandingPage />],
  ['DisclaimerPage', () => <DisclaimerPage />],
])('%s links that open a new tab', (_name, render) => {
  it('tell screen-reader users that they open a new tab', () => {
    const anchors = newTabAnchors(renderToStaticMarkup(render()))
    expect(anchors.length).toBeGreaterThan(0)
    for (const inner of anchors) {
      expect(inner).toContain(NEW_TAB_NOTE)
    }
  })
})
