import { prefersReducedMotion } from '@/lib/hooks/use-scroll-spy'

/** Element id of a form section (`section-partA`, `section-commonFields`, ...). */
export function sectionElementId(sectionId: string): string {
  return `section-${sectionId}`
}

/**
 * Scrolls a form section into view and moves keyboard focus to its heading,
 * so keyboard and screen-reader users continue from the section they chose.
 * Returns false when the section is not on the page.
 */
export function goToSection(sectionId: string): boolean {
  const section = document.getElementById(sectionElementId(sectionId))
  if (!section) return false
  const heading =
    section.querySelector<HTMLElement>('[data-section-heading]') ??
    section.querySelector<HTMLElement>('h2, h3') ??
    section
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  section.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  })
  return true
}

/**
 * Scrolls an input into view and focuses it. Every field component renders a
 * focusable element with id={fieldId}. Returns false when the input is not on
 * the page (for example a field that is hidden because it does not apply).
 */
export function goToField(fieldId: string): boolean {
  const field = document.getElementById(fieldId)
  if (!field) return false
  field.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'center',
  })
  field.focus({ preventScroll: true })
  return true
}
