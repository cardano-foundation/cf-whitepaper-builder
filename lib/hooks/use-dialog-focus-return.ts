'use client'

import { useCallback, useRef } from 'react'

/** Attribute that marks the elements a closed dialog may return focus to. */
export const FOCUS_FALLBACK_ATTRIBUTE = 'data-focus-fallback'

function canReceiveFocus(element: HTMLElement | null): element is HTMLElement {
  if (!element || !element.isConnected) return false
  if (element === document.body) return false
  if (element.matches(':disabled')) return false
  // Hidden by an ancestor (e.g. a closing drawer or a responsive variant).
  if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false
  if (typeof window.getComputedStyle === 'function') {
    for (
      let node: HTMLElement | null = element;
      node;
      node = node.parentElement
    ) {
      const style = window.getComputedStyle(node)
      if (style.display === 'none' || style.visibility === 'hidden') {
        return false
      }
    }
  }
  return true
}

/** First element marked with FOCUS_FALLBACK_ATTRIBUTE=`name` that can take focus. */
export function findFocusFallback(...names: string[]): HTMLElement | null {
  for (const name of names) {
    const candidates = document.querySelectorAll<HTMLElement>(
      `[${FOCUS_FALLBACK_ATTRIBUTE}="${name}"]`
    )
    for (const candidate of candidates) {
      if (canReceiveFocus(candidate)) return candidate
    }
  }
  return null
}

/**
 * Focus return for a controlled Radix dialog without a DialogTrigger. Radix
 * returns focus to its trigger ref, which is null for such dialogs, so focus
 * would fall to <body> on close (WCAG 2.4.3).
 *
 * Pass the handlers to DialogContent. The element focused when the dialog
 * opened gets focus back; when it is gone or hidden (e.g. it was inside a
 * closed drawer), `fallback()` is focused instead.
 */
export function useDialogFocusReturn(fallback?: () => HTMLElement | null) {
  const openerRef = useRef<HTMLElement | null>(null)

  // Radix fires this before it moves focus into the dialog.
  const onOpenAutoFocus = useCallback(() => {
    const active = document.activeElement
    openerRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null
  }, [])

  const onCloseAutoFocus = useCallback(
    (event: Event) => {
      const opener = openerRef.current
      openerRef.current = null
      const target = canReceiveFocus(opener) ? opener : (fallback?.() ?? null)
      if (!target) return
      event.preventDefault()
      target.focus()
    },
    [fallback]
  )

  return { onOpenAutoFocus, onCloseAutoFocus }
}
