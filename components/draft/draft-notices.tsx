'use client'

import { AlertTriangle, History, Info, X } from 'lucide-react'

import { formatLegalDate } from '@/components/shared/legal-date'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  OTHR_EXPORT_FIX_RELEASE_DATE,
  OTHR_REEXPORT_NOTICE_KEY,
} from '@/lib/draft-storage'
import type { AutosaveStatus } from '@/lib/hooks/use-draft-autosave'
import { useLocalStorageFlag } from '@/lib/hooks/use-local-storage-flag'
import type { TokenType } from '@/lib/types/token'

import type { SupersededAutosave } from './initial-draft'

const fixReleaseDate = formatLegalDate(OTHR_EXPORT_FIX_RELEASE_DATE)

function formatTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const sameDay = date.toDateString() === new Date().toDateString()
  return sameDay
    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleString([], {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
}

function DismissButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-foreground absolute top-2 right-2 h-8 w-8"
      onClick={onClick}
    >
      <X aria-hidden="true" className="h-4 w-4" />
      <span className="sr-only">{label}</span>
    </Button>
  )
}

export interface DraftNoticesProps {
  tokenType: TokenType
  /** Set when the draft was restored from this tab's autosave. */
  restoredAt: string | null
  onDismissRestored: () => void
  onStartNew: () => void
  /** Import warnings from the last loaded file. */
  warnings: string[]
  /** Stored data that could not be used. */
  errors: string[]
  onDismissMessages: () => void
  autosaveStatus: AutosaveStatus
  superseded: SupersededAutosave | null
  onDownloadSuperseded: () => void
  onRestoreSuperseded: () => void
  onDismissSuperseded: () => void
}

export function DraftNotices({
  tokenType,
  restoredAt,
  onDismissRestored,
  onStartNew,
  warnings,
  errors,
  onDismissMessages,
  autosaveStatus,
  superseded,
  onDownloadSuperseded,
  onRestoreSuperseded,
  onDismissSuperseded,
}: DraftNoticesProps) {
  const [reexportDismissed, dismissReexport] = useLocalStorageFlag(
    OTHR_REEXPORT_NOTICE_KEY
  )
  const showReexport = tokenType === 'OTHR' && reexportDismissed === false

  const hasNotices =
    autosaveStatus === 'blocked' ||
    autosaveStatus === 'quota' ||
    restoredAt !== null ||
    superseded !== null ||
    warnings.length > 0 ||
    errors.length > 0 ||
    showReexport

  if (!hasNotices) return null

  return (
    <div className="space-y-3" aria-label="Notices" role="region">
      {autosaveStatus === 'blocked' && (
        <Alert variant="warning" role="alert">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>This browser is blocking site storage</AlertTitle>
          <AlertDescription>
            <p>
              Nothing is kept if you reload or close this tab. Use Save Draft
              regularly to keep your work in a JSON file.
            </p>
          </AlertDescription>
        </Alert>
      )}

      {autosaveStatus === 'quota' && (
        <Alert variant="warning" role="alert">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Autosave has stopped</AlertTitle>
          <AlertDescription>
            <p>
              The draft is too large for this browser&apos;s tab storage, so
              your latest changes are not kept if you reload. Use Save Draft to
              keep your work in a JSON file.
            </p>
          </AlertDescription>
        </Alert>
      )}

      {errors.length > 0 && (
        <Alert variant="destructive" className="pr-12">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Some stored data could not be used</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
          <DismissButton label="Dismiss" onClick={onDismissMessages} />
        </Alert>
      )}

      {warnings.length > 0 && (
        <Alert variant="warning" className="pr-12">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Check the imported draft</AlertTitle>
          <AlertDescription>
            <p>The file was loaded with these changes:</p>
            <ul className="list-disc pl-4">
              {warnings.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
          <DismissButton
            label="Dismiss import warnings"
            onClick={onDismissMessages}
          />
        </Alert>
      )}

      {restoredAt && (
        <Alert variant="info" className="pr-12">
          <History aria-hidden="true" />
          <AlertTitle>Draft restored</AlertTitle>
          <AlertDescription>
            <p>
              Your draft was restored from this tab&apos;s autosave
              {formatTime(restoredAt) ? ` (${formatTime(restoredAt)})` : ''}.
              Your browser normally discards the autosave when you close the
              tab, so keep using Save Draft.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-1"
              onClick={onStartNew}
            >
              Start a new draft
            </Button>
          </AlertDescription>
          <DismissButton
            label="Dismiss restore notice"
            onClick={onDismissRestored}
          />
        </Alert>
      )}

      {superseded && (
        <Alert variant="warning" className="pr-12">
          <History aria-hidden="true" />
          <AlertTitle>Your previous draft was not saved to a file</AlertTitle>
          <AlertDescription>
            <p>
              The {superseded.data.tokenType} draft autosaved in this tab
              {formatTime(superseded.savedAt)
                ? ` at ${formatTime(superseded.savedAt)}`
                : ''}{' '}
              has changes that were never saved as JSON. It will be replaced by
              this new draft once you start typing.
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onDownloadSuperseded}
              >
                Download previous draft (JSON)
              </Button>
              <Button variant="outline" size="sm" onClick={onRestoreSuperseded}>
                Go back to previous draft
              </Button>
            </div>
          </AlertDescription>
          <DismissButton
            label="Dismiss previous draft notice"
            onClick={onDismissSuperseded}
          />
        </Alert>
      )}

      {showReexport && (
        <Alert variant="info" className="pr-12">
          <Info aria-hidden="true" />
          <AlertTitle>
            Exported before {fixReleaseDate}? Export again
          </AlertTitle>
          <AlertDescription>
            <p>
              OTHR exports created before {fixReleaseDate} were incomplete and
              failed ESMA validation. If you exported a white paper with this
              tool before then, load your JSON draft and export it again.
            </p>
          </AlertDescription>
          <DismissButton
            label="Dismiss re-export notice"
            onClick={dismissReexport}
          />
        </Alert>
      )}
    </div>
  )
}
