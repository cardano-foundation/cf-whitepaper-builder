'use client'

import { type RefObject, useCallback, useEffect, useRef, useState } from 'react'

export interface UseScrollSpyOptions {
  /** Scroll container observed as the IntersectionObserver root. */
  rootRef: RefObject<HTMLElement | null>
  /** Section ids in document order; each element is `${idPrefix}${id}`. */
  ids: readonly string[]
  idPrefix?: string
  initialId?: string | null
  /** Change it to re-observe after the section elements were replaced. */
  refreshKey?: string | number
}

/**
 * Tracks which section is at the top of the scroll container. A thin band
 * just below the top edge decides: the first section (in document order)
 * that crosses it is active. Between sections the previous value is kept.
 */
export function useScrollSpy({
  rootRef,
  ids,
  idPrefix = 'section-',
  initialId = null,
  refreshKey = 0,
}: UseScrollSpyOptions): [
  activeId: string | null,
  setActiveId: (id: string, lockMs?: number) => void,
] {
  const [activeId, setActiveIdState] = useState<string | null>(initialId)
  const lockUntilRef = useRef(0)
  const idsKey = ids.join('|')

  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    const order = idsKey.split('|').filter(Boolean)
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id.slice(idPrefix.length)
          if (entry.isIntersecting) visible.add(id)
          else visible.delete(id)
        }
        if (Date.now() < lockUntilRef.current) return
        const current = order.find((id) => visible.has(id))
        if (current) setActiveIdState(current)
      },
      { root, rootMargin: '-8% 0px -82% 0px', threshold: 0 }
    )
    for (const id of order) {
      const element = document.getElementById(`${idPrefix}${id}`)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [rootRef, idsKey, idPrefix, refreshKey])

  /** Set the active section directly (e.g. on click) and ignore scroll updates briefly. */
  const setActiveId = useCallback((id: string, lockMs = 900) => {
    lockUntilRef.current = Date.now() + lockMs
    setActiveIdState(id)
  }, [])

  return [activeId, setActiveId]
}

/** True when the user asked the OS to reduce motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
