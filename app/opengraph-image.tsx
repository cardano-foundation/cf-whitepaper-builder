import { ImageResponse } from 'next/og'

import { BRAND_COLORS, OG_IMAGE, SITE_NAME } from '@/lib/site'

// Generated once at build time; uses the font bundled with next/og, so there
// are no runtime font or network fetches.
export const alt = OG_IMAGE.alt
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height }
export const contentType = 'image/png'

const TOKEN_TYPES = [
  { code: 'OTHR', note: 'Other crypto-assets' },
  { code: 'ART', note: 'Beta' },
  { code: 'EMT', note: 'Beta' },
] as const

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px',
        background: BRAND_COLORS.backgroundDark,
        color: BRAND_COLORS.foregroundDark,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div
          style={{
            width: 56,
            height: 8,
            borderRadius: 4,
            background: BRAND_COLORS.primaryOnDark,
          }}
        />
        <div
          style={{
            marginLeft: 20,
            fontSize: 28,
            color: BRAND_COLORS.mutedOnDark,
            letterSpacing: 1,
          }}
        >
          EU Markets in Crypto-Assets Regulation
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>
          {SITE_NAME}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 36,
            lineHeight: 1.35,
            color: BRAND_COLORS.mutedOnDark,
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
              padding: '14px 26px',
              borderRadius: 12,
              border: `2px solid ${BRAND_COLORS.primaryOnDark}`,
              fontSize: 30,
            }}
          >
            <span style={{ color: BRAND_COLORS.foregroundDark }}>
              {token.code}
            </span>
            <span
              style={{
                marginLeft: 12,
                fontSize: 24,
                color: BRAND_COLORS.mutedOnDark,
              }}
            >
              {token.note}
            </span>
          </div>
        ))}
      </div>
    </div>,
    size
  )
}
