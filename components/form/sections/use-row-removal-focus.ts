'use client'

import { useRef } from 'react'

/** Marks the focusable heading of each row of a repeatable list. */
export const ROW_HEADING_ATTRIBUTE = 'data-row-heading'

/** Classes for a row heading that receives focus programmatically. */
// Repeatable-row heading ("Member #2"): Body Small semibold. It is a focus
// target after a row is removed; the global :focus-visible outline shows it.
export const ROW_HEADING_CLASS =
  'text-body-sm text-foreground rounded-sm font-semibold'

/**
 * Keeps keyboard and screen-reader users in place when a row of a
 * repeatable list (management body members, persons involved) is removed:
 * focus moves to the heading of the previous row (or of the new first row),
 * or to the Add button when no row is left, instead of falling to <body>.
 *
 * Put `listRef` on the element that contains the rows, `addRef` on the Add
 * button, and ROW_HEADING_ATTRIBUTE plus tabIndex={-1} on each row heading.
 */
export function useRowRemovalFocus() {
  const listRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)

  const focusAfterRemoval = (removedIndex: number) => {
    const target = Math.max(removedIndex - 1, 0)
    // Wait for React to commit the shorter list.
    requestAnimationFrame(() => {
      const headings = listRef.current?.querySelectorAll<HTMLElement>(
        `[${ROW_HEADING_ATTRIBUTE}]`
      )
      const heading = headings?.[target]
      ;(heading ?? addRef.current)?.focus()
    })
  }

  return { listRef, addRef, focusAfterRemoval }
}
