'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { type StorageWriteResult, saveAutosave } from '@/lib/draft-storage'

export type AutosaveStatus = 'idle' | StorageWriteResult

export interface UseDraftAutosaveOptions<T> {
  data: T
  /** Checked when a write is due; return false to skip (e.g. untouched draft). */
  shouldWrite: () => boolean
  /** Whether the content differs from the last JSON file the user saved. */
  hasUnsavedChanges: () => boolean
  /** Storage was found unusable when the page loaded. */
  initiallyBlocked?: boolean
  delayMs?: number
}

/**
 * Debounced autosave of the draft to this tab's sessionStorage. Pending
 * changes are also written when the page is hidden or unloaded, and when the
 * editor unmounts (including after a render error).
 */
export function useDraftAutosave<T>({
  data,
  shouldWrite,
  hasUnsavedChanges,
  initiallyBlocked = false,
  delayMs = 800,
}: UseDraftAutosaveOptions<T>): {
  status: AutosaveStatus
  /** Writes immediately (e.g. right after a JSON save). */
  flush: () => void
} {
  const [status, setStatus] = useState<AutosaveStatus>(
    initiallyBlocked ? 'blocked' : 'idle'
  )
  const latestRef = useRef({ data, shouldWrite, hasUnsavedChanges })
  const pendingRef = useRef(false)

  useEffect(() => {
    latestRef.current = { data, shouldWrite, hasUnsavedChanges }
  })

  const write = useCallback(() => {
    pendingRef.current = false
    const latest = latestRef.current
    if (!latest.shouldWrite()) return
    const result = saveAutosave(latest.data, {
      unsavedChanges: latest.hasUnsavedChanges(),
    })
    setStatus(result)
  }, [])

  useEffect(() => {
    pendingRef.current = true
    const timer = window.setTimeout(write, delayMs)
    return () => window.clearTimeout(timer)
  }, [data, delayMs, write])

  useEffect(() => {
    const flushPending = () => {
      if (pendingRef.current) write()
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushPending()
    }
    window.addEventListener('pagehide', flushPending)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('pagehide', flushPending)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      flushPending()
    }
  }, [write])

  return { status, flush: write }
}
