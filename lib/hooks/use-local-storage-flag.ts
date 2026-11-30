'use client'

import { useCallback, useSyncExternalStore } from 'react'

import { readLocal, writeLocal } from '@/lib/draft-storage'

const CHANGE_EVENT = 'whitepaper-local-flag-change'

/** Flags set while localStorage is blocked; they hold until the page reloads. */
const memoryFlags = new Set<string>()

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

/**
 * A boolean flag kept in localStorage (for example "notice dismissed").
 * Returns `null` while rendering on the server or hydrating, so callers can
 * avoid flashing UI that depends on the stored value.
 */
export function useLocalStorageFlag(
  key: string
): [value: boolean | null, set: () => void] {
  const value = useSyncExternalStore<boolean | null>(
    subscribe,
    () => memoryFlags.has(key) || readLocal(key) !== null,
    () => null
  )
  const set = useCallback(() => {
    if (writeLocal(key, new Date().toISOString()) !== 'ok') {
      memoryFlags.add(key)
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [key])
  return [value, set]
}
