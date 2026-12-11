'use client'

import { useRouter } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { AlertCircle, AlertTriangle, Layers, Save } from 'lucide-react'

import { RegulatoryTokenForm } from '@/components/form/regulatory-token-form'
import {
  CommonFieldsSection,
  GeneralInfoSection,
  PartASection,
  PartBSection,
  PartCSection,
  PartDSection,
  PartESection,
  PartFSection,
  PartGSection,
  PartHSection,
  PartISection,
  PartJSection,
  RegulatoryCommonFieldsSection,
  SummarySection,
} from '@/components/form/sections'
import {
  TableOfContents,
  type TocSectionId,
} from '@/components/form/table-of-contents'
import { readDraftFile } from '@/components/landing/draft-handoff'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import {
  clearAutosave,
  clearDraftHandoff,
  discardAutosave,
  isAutosaveSuspended,
  resumeAutosave,
} from '@/lib/draft-storage'
import { useDraftAutosave } from '@/lib/hooks/use-draft-autosave'
import { useScrollSpy } from '@/lib/hooks/use-scroll-spy'
import {
  getNavigationSections,
  getTokenSchema,
  getTokenTypeMeta,
  getVariantDisplayValue,
} from '@/lib/token-config'
import type { NavigationSectionId, TokenType } from '@/lib/types/token'
import type { WhitepaperData } from '@/lib/types/whitepaper'
import { cn } from '@/lib/utils'

import { DraftErrorBoundary } from './draft-error-boundary'
import { DraftHeader, type SaveStatus } from './draft-header'
import { DraftNotices } from './draft-notices'
import { ExportDialog, type SaveDraftOutcome } from './export-dialog'
import { describeCompletion } from './export-issue-groups'
import { buildWhitePaperFileName } from './file-names'
import { type InitialDraft, draftSnapshot } from './initial-draft'
import { downloadBlob, saveFile } from './save-file'
import { goToField, goToSection } from './section-navigation'

const GUARD_STATE_KEY = '__whitepaperDraftGuard'

interface PendingLoad {
  fileName: string
  data: WhitepaperData
  warnings: string[]
  /** The current draft has changes not saved to a file. */
  discardsChanges: boolean
}

type PendingConfirm =
  | { kind: 'start-new' }
  | { kind: 'restore-superseded' }
  | null

function isGuardState(state: unknown): boolean {
  return Boolean(
    state &&
    typeof state === 'object' &&
    (state as Record<string, unknown>)[GUARD_STATE_KEY]
  )
}

function getFileLabel(data: WhitepaperData): {
  abbreviation: string
  name: string
} {
  if (data.tokenType === 'OTHR') {
    return {
      abbreviation: data.partD.abbreviation ?? '',
      name: data.partD.projectName ?? '',
    }
  }
  const schema = getTokenSchema(data.tokenType)
  return {
    abbreviation:
      getVariantDisplayValue(
        data.tokenType,
        data.variantFields,
        schema?.abbreviationField
      ) ?? '',
    name:
      getVariantDisplayValue(
        data.tokenType,
        data.variantFields,
        schema?.primaryNameField
      ) ||
      getVariantDisplayValue(
        data.tokenType,
        data.variantFields,
        schema?.fallbackNameField
      ) ||
      '',
  }
}

/**
 * A failed JSON save, shown inside the dialog that started it (or above the
 * form). Danger is not AA as text in Light: the icon carries the tone, the
 * message stays primary text.
 */
function DialogSaveError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="text-body-sm text-foreground flex items-start gap-2"
    >
      <AlertCircle
        aria-hidden="true"
        className="text-destructive mt-0.5 size-4 shrink-0"
      />
      <span>{message}</span>
    </p>
  )
}

function draftBlob(data: WhitepaperData): Blob {
  return new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
}

export interface DraftEditorProps {
  initial: InitialDraft
  storageAvailable: boolean
  /** Replace this draft with a fresh one of the given type. */
  onStartNew: (tokenType: TokenType) => void
}

export function DraftEditor({
  initial,
  storageAvailable,
  onStartNew,
}: DraftEditorProps) {
  const router = useRouter()
  const { data, setData, setLogoData, getTotalStats, getIncompleteFields } =
    useWhitepaper()

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [commonFieldsExpandTrigger, setCommonFieldsExpandTrigger] = useState(0)
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [showLeaveDialog, setShowLeaveDialog] = useState(false)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingLoad, setPendingLoad] = useState<PendingLoad | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null)
  const [restoredAt, setRestoredAt] = useState(initial.restoredAt)
  const [warnings, setWarnings] = useState(initial.warnings)
  const [errors, setErrors] = useState(initial.errors)
  const [superseded, setSuperseded] = useState(initial.supersededAutosave)
  const [formKey, setFormKey] = useState(0)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const scrollContainerRef = useRef<HTMLElement>(null)
  const saveStatusTimerRef = useRef<number | undefined>(undefined)
  const leavingRef = useRef(false)
  const dataRef = useRef(data)
  /**
   * Snapshot of the content last saved to (or loaded from) a JSON file.
   * undefined: take the first observed state (fresh draft); null: never saved.
   */
  const baselineRef = useRef<string | null | undefined>(undefined)
  /** True once the draft holds content worth autosaving. */
  const persistRef = useRef(initial.source !== 'fresh')

  // -------------------------------------------------------------------------
  // Initial load and change tracking
  // -------------------------------------------------------------------------

  // Before the first paint, so the empty form never flashes.
  useLayoutEffect(() => {
    if (initial.data) {
      baselineRef.current = initial.startsDirty
        ? null
        : draftSnapshot(initial.data)
      setData(initial.data)
    }
  }, [initial, setData])

  // The hand-off is consumed once /draft has it. Runs after any previous
  // editor's unmount clean-up, so autosave can safely resume here.
  useEffect(() => {
    resumeAutosave()
    clearDraftHandoff()
    if (initial.discardAutosave) clearAutosave()
  }, [initial])

  useEffect(() => {
    dataRef.current = data
    if (baselineRef.current === undefined) {
      baselineRef.current = draftSnapshot(data)
    }
  }, [data])

  const isDirty = useCallback(() => {
    const baseline = baselineRef.current
    if (baseline === undefined) return false
    if (baseline === null) return true
    return draftSnapshot(dataRef.current) !== baseline
  }, [])

  const hasContent = useCallback(() => {
    if (persistRef.current) return true
    if (isDirty()) {
      persistRef.current = true
      return true
    }
    return false
  }, [isDirty])

  const { status: autosaveStatus, flush: flushAutosave } = useDraftAutosave({
    data,
    shouldWrite: hasContent,
    hasUnsavedChanges: isDirty,
    initiallyBlocked: !storageAvailable,
  })

  const markSaved = useCallback(
    (saved: WhitepaperData) => {
      baselineRef.current = draftSnapshot(saved)
      persistRef.current = true
      flushAutosave()
    },
    [flushAutosave]
  )

  // Keep ?token= in step with the draft, so a reload or shared link opens
  // the right form. Next.js keeps its own state in history.state.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('token') === data.tokenType) return
    url.searchParams.set('token', data.tokenType)
    window.history.replaceState(window.history.state, '', url)
  }, [data.tokenType])

  // -------------------------------------------------------------------------
  // Leaving the page
  // -------------------------------------------------------------------------

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      // A suspended autosave means the user already discarded this draft
      // (e.g. "Start a new draft" in the error fallback): asking again would
      // let them cancel and keep editing with autosave switched off.
      if (leavingRef.current || isAutosaveSuspended() || !isDirty()) return
      event.preventDefault()
      // Older Chromium and Safari need returnValue set.
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  // Back button: one guard entry per visit. With unsaved changes, Back shows
  // the leave dialog; without, it continues back as normal.
  useEffect(() => {
    if (!isGuardState(window.history.state)) {
      window.history.pushState(
        { ...(window.history.state ?? {}), [GUARD_STATE_KEY]: true },
        '',
        window.location.href
      )
    }
    let resumeTimer: number | undefined
    const handlePopState = (event: PopStateEvent) => {
      if (leavingRef.current || isGuardState(event.state)) return
      if (isDirty()) {
        window.history.pushState(
          { ...(window.history.state ?? {}), [GUARD_STATE_KEY]: true },
          '',
          window.location.href
        )
        setShowLeaveDialog(true)
        return
      }
      leavingRef.current = true
      window.history.back()
      // Nothing to go back to (first page of the tab): stay and re-arm.
      resumeTimer = window.setTimeout(() => {
        leavingRef.current = false
        if (!isGuardState(window.history.state)) {
          window.history.pushState(
            { ...(window.history.state ?? {}), [GUARD_STATE_KEY]: true },
            '',
            window.location.href
          )
        }
      }, 1000)
    }
    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.clearTimeout(resumeTimer)
    }
  }, [isDirty])

  const leave = useCallback(() => {
    leavingRef.current = true
    router.replace('/')
  }, [router])

  const handleHome = useCallback(() => {
    if (isDirty()) setShowLeaveDialog(true)
    else leave()
  }, [isDirty, leave])

  // -------------------------------------------------------------------------
  // Save / load
  // -------------------------------------------------------------------------

  const fileLabel = getFileLabel(data)

  const flashSaveStatus = useCallback((status: SaveStatus) => {
    window.clearTimeout(saveStatusTimerRef.current)
    setSaveStatus(status)
    if (status === 'saved' || status === 'downloaded') {
      saveStatusTimerRef.current = window.setTimeout(
        () => setSaveStatus('idle'),
        3000
      )
    }
  }, [])

  useEffect(() => () => window.clearTimeout(saveStatusTimerRef.current), [])

  /**
   * Saves the current draft as JSON. Never rejects; on failure the message
   * is also kept in saveError so the dialog that started the save shows it.
   */
  const handleSaveDraft = useCallback(async (): Promise<SaveDraftOutcome> => {
    const snapshot = dataRef.current
    flashSaveStatus('saving')
    setSaveError(null)
    try {
      const result = await saveFile({
        blob: draftBlob(snapshot),
        suggestedName: buildWhitePaperFileName({
          ...getFileLabel(snapshot),
          tokenType: snapshot.tokenType,
          kind: 'draft',
        }),
        description: 'White paper draft (JSON)',
        accept: { 'application/json': ['.json'] },
      })
      if (result === 'cancelled') {
        flashSaveStatus('idle')
        return { saved: false, error: null }
      }
      markSaved(snapshot)
      flashSaveStatus(result)
      return { saved: true }
    } catch (error) {
      const message = `The draft could not be saved${
        error instanceof Error && error.message ? ` (${error.message})` : ''
      }. Try again, or choose another folder.`
      flashSaveStatus('error')
      setSaveError(message)
      return { saved: false, error: message }
    }
  }, [flashSaveStatus, markSaved])

  const applyLoadedDraft = useCallback(
    (loaded: WhitepaperData, loadWarnings: string[], savedToFile: boolean) => {
      baselineRef.current = savedToFile ? draftSnapshot(loaded) : null
      persistRef.current = true
      setData(loaded)
      setWarnings(loadWarnings)
      setErrors([])
      setRestoredAt(null)
      setFormKey((key) => key + 1)
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0
    },
    [setData]
  )

  const handleLoadFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file) return
      // Checks the size before reading, like the landing page's import.
      const parsed = await readDraftFile(file)
      if (!parsed.ok) {
        setLoadError(parsed.error)
        return
      }
      if (hasContent()) {
        setPendingLoad({
          fileName: file.name,
          data: parsed.data,
          warnings: parsed.warnings,
          discardsChanges: isDirty(),
        })
      } else {
        applyLoadedDraft(parsed.data, parsed.warnings, true)
      }
    },
    [applyLoadedDraft, hasContent, isDirty]
  )

  const confirmPendingLoad = useCallback(
    async (saveFirst: boolean) => {
      const load = pendingLoad
      if (!load) return
      if (saveFirst && !(await handleSaveDraft()).saved) return
      setPendingLoad(null)
      applyLoadedDraft(load.data, load.warnings, true)
    },
    [applyLoadedDraft, handleSaveDraft, pendingLoad]
  )

  // -------------------------------------------------------------------------
  // Notices
  // -------------------------------------------------------------------------

  const startNew = useCallback(() => {
    discardAutosave()
    onStartNew(dataRef.current.tokenType)
  }, [onStartNew])

  const requestStartNew = useCallback(() => {
    if (isDirty()) setPendingConfirm({ kind: 'start-new' })
    else startNew()
  }, [isDirty, startNew])

  const restoreSuperseded = useCallback(() => {
    if (!superseded) return
    applyLoadedDraft(superseded.data, [], false)
    setSuperseded(null)
  }, [applyLoadedDraft, superseded])

  const requestRestoreSuperseded = useCallback(() => {
    if (isDirty()) setPendingConfirm({ kind: 'restore-superseded' })
    else restoreSuperseded()
  }, [isDirty, restoreSuperseded])

  const downloadSuperseded = useCallback(() => {
    if (!superseded) return
    downloadBlob(
      draftBlob(superseded.data),
      buildWhitePaperFileName({
        ...getFileLabel(superseded.data),
        tokenType: superseded.data.tokenType,
        kind: 'draft',
      })
    )
  }, [superseded])

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------

  const spyIds = useMemo(
    () => [
      'commonFields',
      ...getNavigationSections(data.tokenType).map((section) => section.id),
    ],
    [data.tokenType]
  )

  const [activeSection, setActiveSection] = useScrollSpy({
    rootRef: scrollContainerRef,
    ids: spyIds,
    initialId: null,
    // Sections remount when a draft is loaded.
    refreshKey: formKey,
  })

  const handleSectionClick = useCallback(
    (sectionId: string) => {
      setActiveSection(sectionId)
      goToSection(sectionId)
    },
    [setActiveSection]
  )

  const scrollToCommonFields = useCallback(() => {
    setCommonFieldsExpandTrigger((count) => count + 1)
    setActiveSection('commonFields')
    goToSection('commonFields')
  }, [setActiveSection])

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current
    if (container) setShowFloatingButton(container.scrollTop > 300)
  }, [])

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  // The section tree only depends on the token type; memoising it keeps
  // editor-only state changes (scroll position, dialogs, notices) from
  // re-rendering every section.
  const tokenType = data.tokenType
  const formSections = useMemo(
    () =>
      tokenType === 'OTHR' ? (
        <>
          <CommonFieldsSection expandTrigger={commonFieldsExpandTrigger} />
          <GeneralInfoSection />
          <SummarySection />
          <PartASection />
          <PartBSection />
          <PartCSection />
          <PartDSection />
          <PartESection />
          <PartFSection />
          <PartGSection />
          <PartHSection />
          <PartISection />
          <PartJSection />
        </>
      ) : (
        <>
          <RegulatoryCommonFieldsSection
            tokenType={tokenType}
            expandTrigger={commonFieldsExpandTrigger}
          />
          <RegulatoryTokenForm />
        </>
      ),
    [tokenType, commonFieldsExpandTrigger]
  )

  const totalStats = getTotalStats()
  const completion = {
    ...describeCompletion(totalStats),
    filled: totalStats.filled,
    total: totalStats.total,
  }
  const tokenMeta = getTokenTypeMeta(data.tokenType)
  const pendingLoadMeta = pendingLoad
    ? getTokenTypeMeta(pendingLoad.data.tokenType)
    : null

  return (
    <div className="bg-page flex h-dvh">
      <a
        href="#draft-main"
        className="focus:bg-page focus:text-foreground focus:text-body-sm sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:border focus:px-4 focus:py-2 focus:shadow-md"
      >
        Skip to the form
      </a>

      <TableOfContents
        activeSection={activeSection as TocSectionId | null}
        onSectionClick={(sectionId: NavigationSectionId) =>
          handleSectionClick(sectionId)
        }
        onCommonFieldsClick={scrollToCommonFields}
        isMobileOpen={isMobileNavOpen}
        onMobileOpenChange={setIsMobileNavOpen}
      />

      {/* overflow-clip, not overflow-hidden: a clip box is not a scroll
          container, so scrollIntoView() cannot scroll the header away. */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-clip">
        <DraftHeader
          tokenType={data.tokenType}
          documentName={fileLabel.name}
          completion={completion}
          saveStatus={saveStatus}
          isMobileNavOpen={isMobileNavOpen}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          onHome={handleHome}
          onLoadDraft={() => fileInputRef.current?.click()}
          onSaveDraft={() => void handleSaveDraft()}
          onExport={() => setShowExportDialog(true)}
        />

        <main
          id="draft-main"
          ref={scrollContainerRef}
          tabIndex={-1}
          onScroll={handleScroll}
          aria-label="White paper form"
          /* relative: absolutely positioned descendants (sr-only text) must
             use main as their containing block, or they extend the outer
             column's scrollable overflow. No outline: main is only focused
             as the skip link's target, never operated. */
          className="bg-page relative flex-1 overflow-y-auto outline-none"
        >
          <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6 md:pr-20">
            <DialogSaveError message={saveError} />
            <DraftNotices
              tokenType={data.tokenType}
              restoredAt={restoredAt}
              onDismissRestored={() => setRestoredAt(null)}
              onStartNew={requestStartNew}
              warnings={warnings}
              errors={errors}
              onDismissMessages={() => {
                setWarnings([])
                setErrors([])
              }}
              autosaveStatus={autosaveStatus}
              superseded={superseded}
              onDownloadSuperseded={downloadSuperseded}
              onRestoreSuperseded={requestRestoreSuperseded}
              onDismissSuperseded={() => setSuperseded(null)}
            />

            <DraftErrorBoundary
              key={formKey}
              variant="inline"
              tokenType={data.tokenType}
              getDraftJson={() => JSON.stringify(dataRef.current)}
            >
              <div className="space-y-6">{formSections}</div>
            </DraftErrorBoundary>

            <div className="h-24" />
          </div>
        </main>

        {/* The drop shadow sits on a wrapper: the button's hover state
            layer is drawn with box-shadow too. */}
        <div
          className={cn(
            'ease-site absolute right-4 bottom-6 z-10 hidden rounded-full shadow-md transition-[opacity,translate] duration-(--site-duration-base) md:block',
            showFloatingButton
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-4 opacity-0'
          )}
        >
          <Button
            variant="outline"
            size="sm"
            inert={!showFloatingButton}
            aria-hidden={!showFloatingButton}
            className="bg-page"
            onClick={scrollToCommonFields}
          >
            <Layers aria-hidden="true" />
            Common Fields
          </Button>
        </div>
      </div>

      {/* Keyed by draft: a loaded draft starts with a fresh dialog state
          (acknowledgement, errors). The logo is part of the draft. */}
      <ExportDialog
        key={formKey}
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        data={data}
        fileLabel={fileLabel}
        totalStats={totalStats}
        getIncompleteFields={getIncompleteFields}
        onSaveDraft={handleSaveDraft}
        onLogoChange={setLogoData}
        onNavigateToSection={(sectionId, fieldId) => {
          if (sectionId === 'commonFields') scrollToCommonFields()
          else if (fieldId && goToField(fieldId)) setActiveSection(sectionId)
          else handleSectionClick(sectionId)
        }}
      />

      {/* Leave confirmation */}
      <Dialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {/* Inline icon: it stays with the text when the title wraps. */}
              <AlertTriangle
                aria-hidden="true"
                className="text-status-dot-warning mr-2 inline-block size-5 align-[-0.15em]"
              />
              Leave this draft?
            </DialogTitle>
            <DialogDescription>
              You have changes that are not saved to a JSON file. If you leave
              now, they are discarded.
            </DialogDescription>
          </DialogHeader>
          <DialogSaveError message={saveError} />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowLeaveDialog(false)}>
              Stay
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                if ((await handleSaveDraft()).saved) {
                  setShowLeaveDialog(false)
                  leave()
                }
              }}
              disabled={saveStatus === 'saving'}
            >
              <Save aria-hidden="true" />
              Save and leave
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                discardAutosave()
                leave()
              }}
            >
              Discard and leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace the current draft with a loaded file */}
      <Dialog
        open={pendingLoad !== null}
        onOpenChange={(open) => {
          if (!open) setPendingLoad(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace the current draft?</DialogTitle>
            <DialogDescription>
              Loading “{pendingLoad?.fileName}” replaces everything in your
              current {data.tokenType} draft.
              {pendingLoad?.discardsChanges
                ? ' Your changes since the last save will be lost.'
                : ''}
            </DialogDescription>
          </DialogHeader>
          {pendingLoadMeta &&
            pendingLoad?.data.tokenType !== data.tokenType && (
              <p className="text-body-sm text-foreground">
                {/* OTHR, ART and EMT all take "an". */}
                The file is an{' '}
                <strong>
                  {pendingLoad?.data.tokenType} ({pendingLoadMeta.name})
                </strong>{' '}
                draft, so the form switches from {data.tokenType} (
                {tokenMeta.name}) to {pendingLoad?.data.tokenType}.
              </p>
            )}
          <DialogSaveError message={saveError} />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setPendingLoad(null)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={() => void confirmPendingLoad(true)}
              disabled={saveStatus === 'saving'}
            >
              <Save aria-hidden="true" />
              Save current draft first
            </Button>
            <Button
              variant="destructive"
              onClick={() => void confirmPendingLoad(false)}
            >
              Replace draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discard unsaved changes for a notice action */}
      <Dialog
        open={pendingConfirm !== null}
        onOpenChange={(open) => {
          if (!open) setPendingConfirm(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {pendingConfirm?.kind === 'start-new'
                ? 'Start a new draft?'
                : 'Go back to the previous draft?'}
            </DialogTitle>
            <DialogDescription>
              The current draft has changes that are not saved to a JSON file.
              They are discarded unless you save them first.
            </DialogDescription>
          </DialogHeader>
          <DialogSaveError message={saveError} />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setPendingConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              disabled={saveStatus === 'saving'}
              onClick={async () => {
                const action = pendingConfirm
                if (!(await handleSaveDraft()).saved) return
                setPendingConfirm(null)
                if (action?.kind === 'start-new') startNew()
                else restoreSuperseded()
              }}
            >
              <Save aria-hidden="true" />
              Save first
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const action = pendingConfirm
                setPendingConfirm(null)
                if (action?.kind === 'start-new') startNew()
                else restoreSuperseded()
              }}
            >
              Discard changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Load error */}
      <Dialog
        open={loadError !== null}
        onOpenChange={(open) => {
          if (!open) setLoadError(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {/* Inline icon: it stays with the text when the title wraps. */}
              <AlertTriangle
                aria-hidden="true"
                className="text-destructive mr-2 inline-block size-5 align-[-0.15em]"
              />
              The draft could not be loaded
            </DialogTitle>
            <DialogDescription>{loadError}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLoadError(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleLoadFile}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}
