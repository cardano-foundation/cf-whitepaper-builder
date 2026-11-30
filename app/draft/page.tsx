'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, useSyncExternalStore } from 'react'

import { DraftEditor } from '@/components/draft/draft-editor'
import { DraftErrorBoundary } from '@/components/draft/draft-error-boundary'
import {
  type InitialDraft,
  resolveInitialDraft,
} from '@/components/draft/initial-draft'
import { buildConsentRedirect, hasValidConsent } from '@/lib/consent'
import { WhitepaperProvider } from '@/lib/context/whitepaper-context'
import {
  hasAutosaveValue,
  isSessionStorageAvailable,
  loadAutosave,
  readDraftHandoff,
} from '@/lib/draft-storage'
import type { TokenType } from '@/lib/types/token'

type ConsentState = 'pending' | 'granted' | 'missing'

function subscribeToConsent(onChange: () => void): () => void {
  // Consent given in another tab arrives as a storage event.
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

function useConsentState(): ConsentState {
  return useSyncExternalStore<ConsentState>(
    subscribeToConsent,
    () => (hasValidConsent() ? 'granted' : 'missing'),
    () => 'pending'
  )
}

function DraftPlaceholder({ message }: { message: string }) {
  return (
    <div className="bg-background flex min-h-dvh items-center justify-center">
      <p role="status" className="text-muted-foreground text-sm">
        {message}
      </p>
    </div>
  )
}

/** Reads storage once, when the editor mounts in the browser. */
function DraftBoot({
  queryTokenType,
  forceFresh,
  onStartNew,
}: {
  /**
   * ?token= from the router. Not read from window.location: after a
   * client-side navigation (e.g. back from the consent dialog) this renders
   * before Next.js commits the new URL to history.
   */
  queryTokenType: string | null
  forceFresh: TokenType | null
  onStartNew: (tokenType: TokenType) => void
}) {
  const [boot] = useState<{
    initial: InitialDraft
    storageAvailable: boolean
  }>(() => {
    const handoff = readDraftHandoff()
    const autosave = loadAutosave()
    return {
      storageAvailable: isSessionStorageAvailable(),
      initial: resolveInitialDraft({
        handoffDraftJson: handoff.draftJson,
        handoffWarnings: handoff.warnings,
        handoffTokenType: handoff.tokenType,
        queryTokenType,
        autosave,
        autosaveUnreadable: autosave === null && hasAutosaveValue(),
        forceFresh,
      }),
    }
  })

  return (
    <WhitepaperProvider initialTokenType={boot.initial.tokenType}>
      <DraftEditor
        initial={boot.initial}
        storageAvailable={boot.storageAvailable}
        onStartNew={onStartNew}
      />
    </WhitepaperProvider>
  )
}

export default function DraftPage() {
  // useSearchParams needs a Suspense boundary for the static prerender.
  return (
    <Suspense
      fallback={<DraftPlaceholder message="Preparing your white paper…" />}
    >
      <DraftPageContent />
    </Suspense>
  )
}

function DraftPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryTokenType = searchParams.get('token')
  const consent = useConsentState()
  const [session, setSession] = useState<{
    key: number
    forceFresh: TokenType | null
  }>({ key: 0, forceFresh: null })

  // Without accepted terms the editor is never rendered: send the user to
  // the landing page's consent dialog, which brings them back here.
  useEffect(() => {
    if (consent !== 'missing') return
    router.replace(
      buildConsentRedirect(window.location.pathname + window.location.search)
    )
  }, [consent, router])

  if (consent === 'pending') {
    return <DraftPlaceholder message="Preparing your white paper…" />
  }
  if (consent === 'missing') {
    return (
      <DraftPlaceholder message="Please accept the terms first. Redirecting…" />
    )
  }

  return (
    <DraftErrorBoundary variant="page">
      <DraftBoot
        key={session.key}
        queryTokenType={queryTokenType}
        forceFresh={session.forceFresh}
        onStartNew={(tokenType) =>
          setSession((current) => ({
            key: current.key + 1,
            forceFresh: tokenType,
          }))
        }
      />
    </DraftErrorBoundary>
  )
}
