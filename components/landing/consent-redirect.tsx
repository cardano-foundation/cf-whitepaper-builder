'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { ShieldAlert } from 'lucide-react'

import { Alert } from '@/components/ui/alert'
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
          // Opaque raised callout (it sits over the landing hero art); the
          // warning tone is on the left rule and the icon only.
          <Alert variant="warning" className="mb-8">
            <ShieldAlert aria-hidden="true" />
            <div className="col-start-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                The editor opens only after you accept the Important Information
                and the Specific Terms &amp; Disclaimers.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="self-start sm:self-auto"
                onClick={() => setDeclinedKey(null)}
              >
                Review and accept
              </Button>
            </div>
          </Alert>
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
