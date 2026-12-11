import { ImageResponse } from 'next/og'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { BRAND_COLORS, OG_IMAGE, SITE_NAME } from '@/lib/site'

// Site-wide share card (Open Graph; app/twitter-image.tsx re-exports it).
// cardano.org brand band: flat Cardano Blue, the Clarity logo top-left, text
// in Chivo Light. Generated once at build time from files on disk, so there
// are no runtime font or network fetches. Colours come from BRAND_COLORS
// because satori cannot read CSS variables.
export const alt = OG_IMAGE.alt
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height }
export const contentType = 'image/png'

const TOKEN_TYPES = [
  { code: 'OTHR', note: 'Other crypto-assets' },
  { code: 'ART', note: 'Beta' },
  { code: 'EMT', note: 'Beta' },
] as const

export default async function OpenGraphImage() {
  // satori reads TTF / OTF only (no WOFF2, no variable axes): a static Chivo
  // Light instance, licensed under assets/fonts/OFL.txt.
  const [chivoLight, logo] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/Chivo-Light.ttf')),
    readFile(join(process.cwd(), 'public/brand/logo-dark.svg'), 'utf8'),
  ])
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 80,
        background: BRAND_COLORS.primary,
        color: BRAND_COLORS.onPrimary,
        fontFamily: 'Chivo',
        fontWeight: 300,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {/* logo-dark.svg is 142.229 x 28.6816 */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={logoSrc} width={238} height={48} />
        <div
          style={{
            width: 1,
            height: 40,
            margin: '0 28px',
            background: BRAND_COLORS.onPrimary,
            opacity: 0.4,
          }}
        />
        <div
          style={{
            fontSize: 24,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            opacity: 0.8,
          }}
        >
          EU Markets in Crypto-Assets Regulation
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{ fontSize: 80, lineHeight: 1.1, letterSpacing: '-0.02em' }}
        >
          {SITE_NAME}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 34,
            lineHeight: 1.35,
            opacity: 0.8,
            maxWidth: 940,
          }}
        >
          Draft your white paper in the browser and export XHTML with inline
          XBRL for ESMA&apos;s MiCA taxonomy.
        </div>
      </div>

      <div style={{ display: 'flex' }}>
        {TOKEN_TYPES.map((token) => (
          <div
            key={token.code}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              marginRight: 20,
              padding: '10px 22px',
              borderRadius: 999,
              border: `1px solid ${BRAND_COLORS.onPrimary}`,
              fontSize: 28,
            }}
          >
            <span>{token.code}</span>
            <span style={{ marginLeft: 12, fontSize: 22, opacity: 0.8 }}>
              {token.note}
            </span>
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Chivo', data: chivoLight, style: 'normal', weight: 300 },
      ],
    }
  )
}
