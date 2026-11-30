'use client'

import { useSyncExternalStore } from 'react'

function subscribe(): () => void {
  return () => {}
}

/**
 * False during server rendering and hydration, true afterwards. Use it to
 * render browser-only UI without a hydration mismatch and without calling
 * setState in an effect.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
