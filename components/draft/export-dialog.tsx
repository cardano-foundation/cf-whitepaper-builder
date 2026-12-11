'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileCode,
  FileJson,
  FileText,
  ImagePlus,
  Loader2,
  Printer,
  X,
} from 'lucide-react'

import {
  completionText,
  completionTone,
} from '@/components/form/section-status'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { Progress } from '@/components/ui/progress'
import { StatusDot } from '@/components/ui/status-dot'
import {
  type ExportIssue,
  type ExportIssueKind,
  getExportIssues,
} from '@/lib/export/export-issues'
import { checkWellFormedXhtml } from '@/lib/export/xhtml-wellformed'
import {
  findFocusFallback,
  useDialogFocusReturn,
} from '@/lib/hooks/use-dialog-focus-return'
import { getNavigationSections } from '@/lib/token-config'
import { getTokenTypeMeta, isBetaTokenType } from '@/lib/token-types'
import type { WhitepaperData } from '@/lib/types/whitepaper'

import { describeExportError } from './export-errors'
import {
  type GroupedExportIssues,
  describeCompletion,
  groupExportIssues,
} from './export-issue-groups'
import { buildWhitePaperFileName } from './file-names'
import { LOGO_ACCEPT, readLogoFile } from './logo'
import {
  cancelPrintTarget,
  isAppleTouchDevice,
  preparePrintTarget,
  printDocument,
} from './print-document'
import { type SaveFileResult, saveFile } from './save-file'

type Busy = 'xhtml' | 'print' | 'json' | null

interface ExportDone {
  fileName: string
  result: Exclude<SaveFileResult, 'cancelled'>
}

/** Result of saving the JSON draft. `error` is null when the user cancelled. */
export type SaveDraftOutcome =
  | { saved: true }
  | { saved: false; error: string | null }

interface DialogError {
  title: string
  message: string
}

export interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: WhitepaperData
  /** Used for the suggested file name. */
  fileLabel: { abbreviation: string; name: string }
  totalStats: { filled: number; total: number }
  getIncompleteFields: () => { section: string; fields: string[] }[]
  /** Saves the JSON draft. Never rejects. */
  onSaveDraft: () => Promise<SaveDraftOutcome>
  /**
   * Called after the dialog has closed, to move to a form section and, when
   * given, to the input an issue concerns.
   */
  onNavigateToSection: (sectionId: string, fieldId?: string) => void
  /** Stores (or with null removes) the logo in the draft. */
  onLogoChange: (logoData: string | null) => void
}

/** Where focus goes after closing when the opener is gone. */
function exportFocusFallback() {
  return findFocusFallback('export', 'contents')
}

function loadGenerator() {
  return import('@/lib/export/xhtml-generator')
}

export function ExportDialog({
  open,
  onOpenChange,
  data,
  fileLabel,
  totalStats,
  getIncompleteFields,
  onSaveDraft,
  onNavigateToSection,
  onLogoChange,
}: ExportDialogProps) {
  // The logo is part of the draft, so it is saved and restored with it.
  const logoData = data.logoData ?? null
  const [logoError, setLogoError] = useState<string | null>(null)
  const [acknowledged, setAcknowledged] = useState(false)
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<DialogError | null>(null)
  const [printStatus, setPrintStatus] = useState<string | null>(null)
  const [done, setDone] = useState<ExportDone | null>(null)
  const [jsonSaved, setJsonSaved] = useState(false)
  const pendingSectionRef = useRef<{
    sectionId: string
    fieldId?: string
  } | null>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const ackId = useId()
  const focusReturn = useDialogFocusReturn(exportFocusFallback)

  // Fetch the generator chunk early, so a network problem shows up as soon
  // as possible and the export itself is instant.
  useEffect(() => {
    if (open) loadGenerator().catch(() => {})
  }, [open])

  const handleOpenChange = (next: boolean) => {
    if (!next && busy) return
    if (!next) {
      setAcknowledged(false)
      setError(null)
      setPrintStatus(null)
      setDone(null)
      setJsonSaved(false)
    }
    onOpenChange(next)
  }

  const navigateTo = (sectionId: string, fieldId?: string) => {
    pendingSectionRef.current = { sectionId, fieldId }
    handleOpenChange(false)
  }

  const fileName = (kind: 'xhtml' | 'draft') =>
    buildWhitePaperFileName({
      abbreviation: fileLabel.abbreviation,
      name: fileLabel.name,
      tokenType: data.tokenType,
      kind,
    })

  const handleLogoChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = await readLogoFile(file)
    if (result.ok) {
      onLogoChange(result.dataUrl)
      setLogoError(null)
    } else {
      setLogoError(result.error)
    }
  }

  const handleExportXhtml = async () => {
    setBusy('xhtml')
    setError(null)
    setPrintStatus(null)
    try {
      const { generateXHTML } = await loadGenerator()
      const xhtml = generateXHTML(data, logoData ?? undefined)
      const wellFormed = checkWellFormedXhtml(xhtml)
      if (!wellFormed.ok) {
        setError({
          title: 'Export failed',
          message: malformedMessage('it was not saved', wellFormed.error),
        })
        return
      }
      const name = fileName('xhtml')
      const result = await saveFile({
        blob: new Blob([xhtml], { type: 'application/xhtml+xml' }),
        suggestedName: name,
        description: 'XHTML white paper with inline XBRL',
        accept: { 'application/xhtml+xml': ['.xhtml'] },
      })
      if (result !== 'cancelled') setDone({ fileName: name, result })
    } catch (exportError) {
      setError({
        title: 'Export failed',
        message: describeExportError(exportError),
      })
    } finally {
      setBusy(null)
    }
  }

  const handlePrint = async () => {
    // Must run before any await so iOS keeps the user gesture for the new tab.
    const target = preparePrintTarget()
    setBusy('print')
    setError(null)
    setPrintStatus(null)
    try {
      const { generateXHTML } = await loadGenerator()
      const xhtml = generateXHTML(data, logoData ?? undefined)
      // A malformed document would print the browser's XML error page.
      const wellFormed = checkWellFormedXhtml(xhtml)
      if (!wellFormed.ok) {
        cancelPrintTarget(target)
        setError({
          title: 'Printing failed',
          message: malformedMessage('it was not printed', wellFormed.error),
        })
        return
      }
      const result = await printDocument(xhtml, target)
      if (result === 'failed') {
        cancelPrintTarget(target)
        setError({
          title: 'Printing failed',
          message:
            'The print dialog could not be opened. Try again, or download the XHTML file and print it from your browser.',
        })
      } else {
        setPrintStatus(
          result === 'opened-in-tab'
            ? 'The document opened in a new tab. Use the Share button there to print it or save it as a PDF.'
            : 'Print dialog opened. Choose "Save as PDF" as the printer to create a PDF.'
        )
      }
    } catch (exportError) {
      cancelPrintTarget(target)
      setError({
        title: 'Printing failed',
        message: describeExportError(exportError),
      })
    } finally {
      setBusy(null)
    }
  }

  const handleSaveJson = async () => {
    setBusy('json')
    setError(null)
    try {
      const outcome = await onSaveDraft()
      if (outcome.saved) setJsonSaved(true)
      else if (outcome.error) {
        setError({ title: 'The draft was not saved', message: outcome.error })
      }
    } finally {
      setBusy(null)
    }
  }

  const tokenMeta = getTokenTypeMeta(data.tokenType)
  // Only computed while the dialog is open; the draft cannot change then.
  const exportIssues = useExportIssues(data, open && !done)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        aria-busy={busy !== null}
        onOpenAutoFocus={focusReturn.onOpenAutoFocus}
        onCloseAutoFocus={(event) => {
          const pending = pendingSectionRef.current
          if (!pending) {
            // Back to the button that opened the dialog (WCAG 2.4.3).
            focusReturn.onCloseAutoFocus(event)
            return
          }
          pendingSectionRef.current = null
          event.preventDefault()
          onNavigateToSection(pending.sectionId, pending.fieldId)
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2.5 sm:justify-start">
            <FileText
              aria-hidden="true"
              className="text-accent-text size-5 shrink-0"
            />
            {done ? 'Export complete' : 'Export white paper'}
          </DialogTitle>
          <DialogDescription>
            {done
              ? 'Your XHTML file is ready. Check it before you file it.'
              : 'Download the XHTML file for your regulator, print a readable copy, or save the editable JSON draft.'}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <ExportDoneView
            done={done}
            error={error}
            jsonSaved={jsonSaved}
            busy={busy}
            onSaveJson={handleSaveJson}
            onClose={() => handleOpenChange(false)}
          />
        ) : (
          <>
            <div className="space-y-4">
              {isBetaTokenType(data.tokenType) && (
                <Alert variant="warning">
                  <AlertTriangle aria-hidden="true" />
                  <AlertTitle>
                    The {data.tokenType} template is in beta
                  </AlertTitle>
                  <AlertDescription>
                    <p>
                      The {tokenMeta.name.toLowerCase()} template is still being
                      completed and has been tested less than the OTHR template.
                      Review the exported file carefully and validate it before
                      you file it.
                    </p>
                  </AlertDescription>
                </Alert>
              )}

              <CompletionSummary
                totalStats={totalStats}
                getIncompleteFields={getIncompleteFields}
              />

              <ExportIssuesPanel
                issues={exportIssues}
                tokenType={data.tokenType}
                onNavigate={navigateTo}
              >
                {exportIssues.hasErrors && (
                  <div className="flex items-start gap-3 pt-1">
                    <Checkbox
                      id={ackId}
                      checked={acknowledged}
                      onCheckedChange={(value) =>
                        setAcknowledged(value === true)
                      }
                    />
                    <Label
                      htmlFor={ackId}
                      className="text-body-sm text-foreground block cursor-pointer font-light"
                    >
                      I understand this file is incomplete and must not be filed
                      as is.
                    </Label>
                  </div>
                )}
              </ExportIssuesPanel>

              <LogoPicker
                logoData={logoData}
                logoError={logoError}
                inputRef={logoInputRef}
                onChange={handleLogoChange}
                onRemove={() => {
                  onLogoChange(null)
                  setLogoError(null)
                }}
              />

              <p className="text-body-xs text-muted-foreground">
                <strong className="text-foreground font-semibold">
                  Print / Save as PDF
                </strong>{' '}
                opens your browser&apos;s print dialog; choose &quot;Save as
                PDF&quot; as the printer.
                {isAppleTouchDevice()
                  ? ' On iPhone and iPad the document opens in a new tab instead; print it from the Share menu.'
                  : ''}{' '}
                A PDF is a readable copy only: the XHTML file is the format
                regulators require.
              </p>

              <p className="text-body-xs text-muted-foreground">
                The export is an English-language white paper: headings, labels
                and the mandatory statements are in English and the file
                declares English as its language. Write your content in English.
              </p>

              <div aria-live="polite" className="space-y-2">
                <ErrorAlert error={error} />
                {printStatus && (
                  <p className="text-body-sm text-muted-foreground">
                    {printStatus}
                  </p>
                )}
              </div>
            </div>

            <ExportFooter
              busy={busy}
              requireAck={exportIssues.hasErrors}
              acknowledged={acknowledged}
              onCancel={() => handleOpenChange(false)}
              onSaveJson={handleSaveJson}
              onPrint={handlePrint}
              onExportXhtml={handleExportXhtml}
              jsonSaved={jsonSaved}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface ExportIssuesState {
  issues: ExportIssue[]
  failed: boolean
  hasErrors: boolean
}

const NO_ISSUES: ExportIssuesState = {
  issues: [],
  failed: false,
  hasErrors: false,
}

function useExportIssues(
  data: WhitepaperData,
  enabled: boolean
): ExportIssuesState {
  return useMemo(() => {
    if (!enabled) return NO_ISSUES
    try {
      const issues = getExportIssues(data)
      return {
        issues,
        failed: false,
        hasErrors: issues.some((issue) => issue.severity === 'error'),
      }
    } catch (issueError) {
      console.error('Export checks failed:', issueError)
      return { issues: [], failed: true, hasErrors: false }
    }
  }, [data, enabled])
}

function CompletionSummary({
  totalStats,
  getIncompleteFields,
}: {
  totalStats: { filled: number; total: number }
  getIncompleteFields: () => { section: string; fields: string[] }[]
}) {
  const { percentage, isComplete } = describeCompletion(totalStats)
  const incomplete = useMemo(
    () => (isComplete ? [] : getIncompleteFields()),
    [isComplete, getIncompleteFields]
  )
  const missingCount = incomplete.reduce(
    (count, group) => count + group.fields.length,
    0
  )
  const labelId = useId()

  return (
    <div className="bg-raised rounded-lg border p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span id={labelId} className="text-body-sm text-muted-foreground">
          Required fields completed
        </span>
        {/* The tone sits on the dot and the bar; the number stays primary
            text (status colours are not AA as text in Light). */}
        <span className="text-body-sm text-foreground inline-flex items-center gap-2 font-semibold tabular-nums">
          <StatusDot tone={completionTone(totalStats)} />
          {percentage}%
        </span>
      </div>
      <Progress
        value={percentage}
        aria-labelledby={labelId}
        getValueLabel={() => completionText(totalStats)}
        indicatorClassName={isComplete ? 'bg-status-dot-success' : undefined}
      />
      <p className="text-body-xs text-muted-foreground mt-2">
        {completionText(totalStats)}
      </p>
      {!isComplete && missingCount > 0 && (
        <details className="mt-3">
          <summary className="text-body-sm text-foreground cursor-pointer rounded-sm font-normal">
            Show the {missingCount} required{' '}
            {missingCount === 1 ? 'field' : 'fields'} still missing
          </summary>
          <div className="mt-2 max-h-40 overflow-y-auto pl-1">
            {incomplete.map((group) => (
              <div key={group.section} className="mb-2 last:mb-0">
                <p className="text-body-xs text-foreground font-semibold">
                  {group.section}
                </p>
                <ul className="text-body-xs text-muted-foreground list-disc pl-4">
                  {group.fields.map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

function IssueGroups({
  groups,
  onNavigate,
}: {
  groups: GroupedExportIssues['errors']
  onNavigate: (sectionId: string, fieldId?: string) => void
}) {
  return (
    <div className="max-h-48 w-full space-y-2 overflow-y-auto">
      {groups.map((group) => (
        <div key={group.sectionId || 'document'}>
          <p className="text-body-xs text-foreground font-semibold">
            {group.sectionLabel}
          </p>
          <ul className="text-body-xs space-y-1">
            {group.issues.map((issue, index) => (
              <li key={`${issue.code}-${index}`}>
                {group.sectionId ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(group.sectionId, issue.fieldId)}
                    className="cursor-pointer rounded-sm text-left decoration-1 underline-offset-[0.2em] hover:underline focus-visible:underline"
                  >
                    <IssueText issue={issue} />
                  </button>
                ) : (
                  <IssueText issue={issue} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const ISSUE_KIND_LABELS: Record<ExportIssueKind, string> = {
  esma: 'ESMA rule',
  legal: 'Regulation',
  invalid: 'Invalid value',
  app: 'Consistency check',
}

function IssueText({ issue }: { issue: ExportIssue }) {
  // OTHR labels already start with the ITS code ('A.1 Name').
  const label = issue.code
    ? issue.label.replace(new RegExp(`^${escapeRegExp(issue.code)}\\s+`), '')
    : issue.label
  return (
    <>
      {issue.code && (
        <span className="text-foreground font-mono">{issue.code} </span>
      )}
      <span className="text-foreground">{label}</span>
      {issue.message && (
        <span className="text-muted-foreground"> — {issue.message}</span>
      )}
      {issue.kind && ' '}
      {issue.kind && (
        <span className="text-muted-foreground text-body-xs ml-1 inline-block rounded-full border px-2 leading-4 whitespace-nowrap">
          {ISSUE_KIND_LABELS[issue.kind]}
        </span>
      )}
    </>
  )
}

function ExportIssuesPanel({
  issues: { issues, failed },
  tokenType,
  onNavigate,
  children,
}: {
  issues: ExportIssuesState
  tokenType: WhitepaperData['tokenType']
  onNavigate: (sectionId: string, fieldId?: string) => void
  /** Rendered inside the error panel (the acknowledgement checkbox). */
  children?: React.ReactNode
}) {
  const grouped = useMemo(
    () =>
      groupExportIssues(
        issues,
        getNavigationSections(tokenType).map((section) => ({
          id: section.id,
          label: section.label,
        }))
      ),
    [issues, tokenType]
  )

  if (failed) {
    return (
      <Alert variant="warning">
        <AlertTriangle aria-hidden="true" />
        <AlertTitle>The validation checks could not run</AlertTitle>
        <AlertDescription>
          <p>
            You can still export, but check the file with an XBRL validator
            before you file it.
          </p>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <>
      {grouped.errorCount > 0 && (
        <Alert variant="destructive">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>
            {grouped.errorCount}{' '}
            {grouped.errorCount === 1 ? 'problem' : 'problems'} must be fixed
            before you file this white paper
          </AlertTitle>
          <AlertDescription>
            <p>
              Each problem says whether ESMA&apos;s validation, the regulation
              or the format of a value is behind it. Select a problem to go to
              the field it concerns.
            </p>
            <IssueGroups groups={grouped.errors} onNavigate={onNavigate} />
            {children}
          </AlertDescription>
        </Alert>
      )}
      {grouped.warningCount > 0 && (
        <Alert variant="warning">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>
            {grouped.warningCount}{' '}
            {grouped.warningCount === 1 ? 'warning' : 'warnings'}
          </AlertTitle>
          <AlertDescription>
            <p>
              These do not block the export. Read each one: some name an ESMA
              validation rule that the file will fail unless you act on it.
            </p>
            <IssueGroups groups={grouped.warnings} onNavigate={onNavigate} />
          </AlertDescription>
        </Alert>
      )}
    </>
  )
}

function LogoPicker({
  logoData,
  logoError,
  inputRef,
  onChange,
  onRemove,
}: {
  logoData: string | null
  logoError: string | null
  inputRef: React.RefObject<HTMLInputElement | null>
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onRemove: () => void
}) {
  const hintId = useId()
  const errorId = useId()
  return (
    <div className="bg-raised rounded-lg border p-4">
      <p className="text-body-sm text-foreground mb-1 font-semibold">
        Logo (optional)
      </p>
      <p id={hintId} className="text-body-xs text-muted-foreground mb-3">
        PNG, JPEG or GIF, up to 1 MB. Shown at the top of the XHTML file and the
        printed copy. The logo is saved with the JSON draft.
      </p>
      {logoData ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
          <img
            src={logoData}
            alt="Logo preview"
            className="bg-card h-12 max-w-[160px] rounded-sm border object-contain"
          />
          <Button variant="ghost" size="icon" onClick={onRemove}>
            <X aria-hidden="true" />
            <span className="sr-only">Remove logo</span>
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          aria-describedby={logoError ? `${hintId} ${errorId}` : hintId}
        >
          <ImagePlus aria-hidden="true" />
          Upload logo
        </Button>
      )}
      {logoError && (
        // Danger is not AA as text in Light: the icon carries the tone.
        <p
          id={errorId}
          role="alert"
          className="text-body-xs text-foreground mt-2 flex items-start gap-1.5"
        >
          <AlertCircle
            aria-hidden="true"
            className="text-destructive mt-px size-3.5 shrink-0"
          />
          <span>{logoError}</span>
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={LOGO_ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onChange}
      />
    </div>
  )
}

function ExportFooter({
  busy,
  requireAck,
  acknowledged,
  jsonSaved,
  onCancel,
  onSaveJson,
  onPrint,
  onExportXhtml,
}: {
  busy: Busy
  requireAck: boolean
  acknowledged: boolean
  jsonSaved: boolean
  onCancel: () => void
  onSaveJson: () => void
  onPrint: () => void
  onExportXhtml: () => void
}) {
  const xhtmlBlocked = requireAck && !acknowledged
  return (
    <DialogFooter className="gap-2 sm:flex-wrap">
      <Button variant="ghost" onClick={onCancel} disabled={busy !== null}>
        Cancel
      </Button>
      <Button variant="outline" onClick={onSaveJson} disabled={busy !== null}>
        {busy === 'json' ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <FileJson aria-hidden="true" />
        )}
        {jsonSaved ? 'JSON draft saved' : 'Save JSON draft'}
      </Button>
      <Button variant="outline" onClick={onPrint} disabled={busy !== null}>
        {busy === 'print' ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <Printer aria-hidden="true" />
        )}
        Print / Save as PDF
      </Button>
      <Button
        onClick={onExportXhtml}
        disabled={busy !== null || xhtmlBlocked}
        title={
          xhtmlBlocked
            ? 'Confirm the incomplete-file notice above to download the XHTML file'
            : undefined
        }
      >
        {busy === 'xhtml' ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <FileCode aria-hidden="true" />
        )}
        Download XHTML
      </Button>
    </DialogFooter>
  )
}

function ErrorAlert({ error }: { error: DialogError | null }) {
  if (!error) return null
  return (
    <Alert variant="destructive" role="alert">
      <AlertTriangle aria-hidden="true" />
      <AlertTitle>{error.title}</AlertTitle>
      <AlertDescription>
        <p>{error.message}</p>
      </AlertDescription>
    </Alert>
  )
}

function malformedMessage(outcome: string, detail?: string): string {
  return `The generated file is not well-formed XHTML, so ${outcome}${
    detail ? ` (${detail})` : ''
  }. This is a problem in the generator, not in your input. Save your draft as JSON and send feedback so we can fix it.`
}

function ExportDoneView({
  done,
  error,
  jsonSaved,
  busy,
  onSaveJson,
  onClose,
}: {
  done: ExportDone
  error: DialogError | null
  jsonSaved: boolean
  busy: Busy
  onSaveJson: () => void
  onClose: () => void
}) {
  return (
    <>
      <div className="space-y-4">
        <Alert variant="success" role="status">
          <CheckCircle2 aria-hidden="true" />
          <AlertTitle>
            {done.result === 'saved'
              ? `Saved ${done.fileName}`
              : `Download started: ${done.fileName}`}
          </AlertTitle>
        </Alert>
        <div className="text-body-sm space-y-2">
          <p className="text-foreground font-semibold">Before you file it</p>
          <ol className="text-muted-foreground list-decimal space-y-2 pl-5">
            <li>
              Validate the file against ESMA&apos;s MiCA taxonomy with an XBRL
              validator, or ask your national competent authority (NCA) how they
              check submissions. The checks in this tool do not replace that
              validation.
            </li>
            <li>
              Check how your NCA wants the white paper submitted: the channel,
              the packaging (some ask for a ZIP file) and any documents that
              must accompany it.
            </li>
            <li>
              Keep the JSON draft. The XHTML file cannot be opened in this tool
              again, so you need the JSON draft to update the white paper later.
            </li>
          </ol>
        </div>
        <div aria-live="polite">
          <ErrorAlert error={error} />
        </div>
      </div>
      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onSaveJson} disabled={busy !== null}>
          {busy === 'json' ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <FileJson aria-hidden="true" />
          )}
          {jsonSaved ? 'JSON draft saved' : 'Save JSON draft'}
        </Button>
        <Button onClick={onClose} disabled={busy !== null}>
          Done
        </Button>
      </DialogFooter>
    </>
  )
}
