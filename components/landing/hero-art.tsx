/** Arcs of the Figma "Hero Shape", in paint order (styled by position). */
const ARC_COUNT = 8

/**
 * Decorative artwork behind the landing hero, drawn as vectors: the Figma
 * "Hero Shape" swirl, accent glow and grain, plus a small "Hero / Art" disc
 * cluster on desktop. Static (no motion, no JS); the theme is switched in CSS
 * (app/styles/hero-art.css).
 * Mount it as the first child of a `relative` container; the content that
 * follows needs `relative` too so it paints above the art.
 */
export function HeroArt() {
  return (
    <div aria-hidden="true" data-slot="hero-art" className="hero-art">
      <span className="hero-art__shape">
        {Array.from({ length: ARC_COUNT }, (_, i) => (
          <span key={i} className="hero-art__arc" />
        ))}
      </span>
      <span className="hero-art__accent" />
      <span className="hero-art__disc hero-art__disc--purple" />
      <span className="hero-art__disc hero-art__disc--photon" />
      <span className="hero-art__disc hero-art__disc--lens" />
      <span className="hero-art__noise" />
    </div>
  )
}
