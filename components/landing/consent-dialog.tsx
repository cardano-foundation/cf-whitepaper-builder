'use client'

import Link from 'next/link'
import { useId, useState } from 'react'

import { AlertTriangle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { canPersistConsent, saveConsent } from '@/lib/consent'
import { INTERNAL_LINKS } from '@/lib/links'
import { cn } from '@/lib/utils'

const panelClass = 'bg-raised rounded-lg border p-4'
const panelHeadingClass = 'text-body-sm text-foreground mb-1.5 font-semibold'
const checkRowClass = 'bg-card flex items-start gap-3 rounded-lg border p-4'
const checkLabelClass =
  'text-body-sm text-foreground block cursor-pointer font-light'

interface ConsentDialogProps {
  open: boolean
  /** Called after the consent record has been saved. */
  onAccepted: () => void
  /** Called on Cancel, Escape or a click outside the dialog. */
  onCancel: () => void
}

/**
 * The "Important Information" dialog: the user must tick both boxes before
 * the editor opens. Accepting stores the record via saveConsent().
 */
export function ConsentDialog({
  open,
  onAccepted,
  onCancel,
}: ConsentDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel()
      }}
    >
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden sm:max-w-lg">
        {/* Mounted only while open, so the checkboxes start unticked each time. */}
        <ConsentForm onAccepted={onAccepted} onCancel={onCancel} />
      </DialogContent>
    </Dialog>
  )
}

function ConsentForm({
  onAccepted,
  onCancel,
}: Omit<ConsentDialogProps, 'open'>) {
  const id = useId()
  const informationId = `${id}-information`
  const specificTermsId = `${id}-specific-terms`
  const hintId = `${id}-hint`
  const [informationAccepted, setInformationAccepted] = useState(false)
  const [specificTermsAccepted, setSpecificTermsAccepted] = useState(false)
  const allAccepted = informationAccepted && specificTermsAccepted
  // The form mounts only while the dialog is open (client side), so the
  // probe runs in the browser.
  const [storageBlocked, setStorageBlocked] = useState(
    () => typeof window !== 'undefined' && !canPersistConsent()
  )

  const handleAccept = () => {
    if (!allAccepted) return
    const { persisted } = saveConsent()
    if (!persisted) setStorageBlocked(true)
    onAccepted()
  }

  return (
    <>
      <DialogHeader className="pb-4">
        <DialogTitle className="flex items-center justify-center gap-2.5 sm:justify-start">
          <AlertTriangle
            className="text-status-dot-warning size-5 shrink-0"
            aria-hidden="true"
          />
          Important Information
        </DialogTitle>
        <DialogDescription>
          Please read and accept the following before you open the editor.
        </DialogDescription>
      </DialogHeader>

      {/* Only this part scrolls; the header and the footer stay in place. */}
      <div className="-mx-6 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 pt-1 pb-4">
        <div className="text-body-sm space-y-3">
          {/* Warning callout: the tone sits on the left rule, the text stays
              primary / secondary (status colours are not AA as text). */}
          <div
            className={cn(
              panelClass,
              'border-l-status-dot-warning border-l-[3px]'
            )}
          >
            <h3 className={panelHeadingClass}>Regulatory Compliance</h3>
            <p className="text-muted-foreground mb-2">
              This tool helps you prepare crypto-asset white papers in the XHTML
              and inline XBRL format set by Commission Implementing Regulation
              (EU) 2024/2984 and the European Securities and Markets Authority
              (ESMA) under the Markets in Crypto-Assets Regulation (EU)
              2023/1114 (MiCA). Using this tool does not guarantee regulatory
              compliance, and regulatory requirements may change over time.
            </p>
            <p className="text-muted-foreground mb-2">
              The tool produces English-language white papers only. The
              templates for asset-referenced tokens (ART) and e-money tokens
              (EMT) are in beta.
            </p>
            <p className="text-muted-foreground">
              It is your sole responsibility to verify that the output meets the
              latest applicable standards and to ensure that all information
              entered into the tool is accurate, complete, and up to date.
            </p>
          </div>

          <div className={panelClass}>
            <h3 className={panelHeadingClass}>No Legal Advice</h3>
            <p className="text-muted-foreground mb-2">
              This tool is provided for informational and formatting purposes
              only. Nothing in this application or its output constitutes legal,
              financial, tax, or regulatory advice.
            </p>
            <p className="text-muted-foreground">
              You should consult with qualified legal and financial
              professionals before issuing, distributing, or submitting any
              white paper to a national competent authority.
            </p>
          </div>

          <div className={panelClass}>
            <h3 className={panelHeadingClass}>Data Responsibility</h3>
            <p className="text-muted-foreground mb-2">
              Your white paper content stays in your browser. It is kept in this
              tab and saved automatically to the tab&apos;s session storage,
              which your browser normally discards when the tab is closed, but
              may restore if you reopen the tab or restore a previous session.
              To keep a draft, save it as a JSON file. The optional feedback
              form is the only feature that sends what you type to a server.
            </p>
            <p className="text-muted-foreground">
              You are solely responsible for securing, backing up, and managing
              your draft files.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className={checkRowClass}>
            <Checkbox
              id={informationId}
              checked={informationAccepted}
              onCheckedChange={(checked) =>
                setInformationAccepted(checked === true)
              }
            />
            <Label htmlFor={informationId} className={checkLabelClass}>
              I have read and understand the information above. I acknowledge
              and accept that my use of this tool, and any reliance on its
              generated output, is entirely at my own risk and under my sole
              responsibility.
            </Label>
          </div>

          <div className={checkRowClass}>
            <Checkbox
              id={specificTermsId}
              checked={specificTermsAccepted}
              onCheckedChange={(checked) =>
                setSpecificTermsAccepted(checked === true)
              }
            />
            <Label htmlFor={specificTermsId} className={checkLabelClass}>
              <span>
                I have read and agree to the{' '}
                <Link
                  href={INTERNAL_LINKS.specificTerms}
                  target="_blank"
                  className="text-accent-text cursor-pointer rounded-sm underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  Specific Terms &amp; Disclaimers
                  <span className="sr-only"> (opens in a new tab)</span>
                </Link>
                .
              </span>
            </Label>
          </div>
        </div>

        {storageBlocked && (
          <p
            role="note"
            className="bg-raised border-l-status-dot-warning text-body-xs text-foreground flex items-start gap-2 rounded-lg border border-l-[3px] p-3"
          >
            <AlertTriangle
              aria-hidden="true"
              className="text-status-dot-warning mt-px size-3.5 shrink-0"
            />
            <span>
              Your browser blocks site storage, so your acceptance lasts only
              until you reload the page; you will then be asked again.
            </span>
          </p>
        )}
      </div>

      <DialogFooter className="static shrink-0 gap-3 border-t pt-4">
        {!allAccepted && (
          <p
            id={hintId}
            className="text-body-xs text-muted-foreground self-center sm:mr-auto"
          >
            Tick both boxes to continue.
          </p>
        )}
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={handleAccept}
          disabled={!allAccepted}
          aria-describedby={allAccepted ? undefined : hintId}
        >
          Accept &amp; Continue
        </Button>
      </DialogFooter>
    </>
  )
}
