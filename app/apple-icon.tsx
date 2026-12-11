import { ImageResponse } from 'next/og'

import { BRAND_COLORS, brandMarkDots } from '@/lib/site'

// Generated once at build time. iOS applies its own rounded mask, so the
// background is opaque and the mark keeps a margin on every side.
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Share of the icon's width covered by the mark. */
const MARK_SHARE = 0.72

export default function AppleIcon() {
  const dots = brandMarkDots()
  // Outer edge of the mark on its 32x32 grid, measured from the centre.
  const extent = Math.max(
    ...dots.map(({ x, y, d }) => Math.hypot(x - 16, y - 16) + d / 2)
  )
  const scale = (size.width * MARK_SHARE) / (2 * extent)
  const centre = size.width / 2

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: BRAND_COLORS.backgroundLight,
      }}
    >
      {dots.map(({ x, y, d }, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: centre + (x - 16 - d / 2) * scale,
            top: centre + (y - 16 - d / 2) * scale,
            width: d * scale,
            height: d * scale,
            borderRadius: '50%',
            background: BRAND_COLORS.foregroundLight,
          }}
        />
      ))}
    </div>,
    size
  )
}
