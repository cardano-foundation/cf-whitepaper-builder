'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { ShieldAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { hasValidConsent } from '@/lib/consent'

import { ConsentDialog } from './consent-dialog'
import { getConsentRequest } from './draft-handoff'

function subscribeToStorage(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

/**
 * Handles `/?consent=required&next=<path>`, where /draft sends visitors who
 * have not accepted the current terms. Opens the consent dialog, then
 * continues to `next`; on cancel shows why the editor did not open.
 *
 * Uses useSearchParams, so render it inside a <Suspense> boundary.
 */
export function ConsentRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { requested, next } = getConsentRequest(searchParams)
  const requestKey = searchParams.toString()
  const consented = useSyncExternalStore(
    subscribeToStorage,
    hasValidConsent,
    () => false
  )
  // The request the user cancelled; a new request (other URL) opens the dialog again.
  const [declinedKey, setDeclinedKey] = useState<string | null>(null)
  const [accepted, setAccepted] = useState(false)

  // Consent was given in the meantime (for example in another tab): go on.
  useEffect(() => {
    if (requested && consented) router.replace(next)
  }, [requested, consented, next, router])

  if (!requested || consented) return null

  const declined = declinedKey === requestKey

  return (
    <>
      <div role="status" aria-live="polite">
        {declined && (
          <div className="mb-8 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-amber-800 dark:text-amber-200">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 flex-shrink-0"
                aria-hidden="true"
              />
              The editor opens only after you accept the Important Information
              and the Specific Terms &amp; Disclaimers.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeclinedKey(null)}
            >
              Review and accept
            </Button>
          </div>
        )}
      </div>
      <ConsentDialog
        open={!declined && !accepted}
        onAccepted={() => {
          setAccepted(true)
          router.replace(next)
        }}
        onCancel={() => setDeclinedKey(requestKey)}
      />
    </>
  )
}
