'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  FileCode,
  FileJson,
  FileText,
  FolderOpen,
  Home,
  ImagePlus,
  Layers,
  Menu,
  Save,
  X,
} from 'lucide-react'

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
import { TableOfContents } from '@/components/form/table-of-contents'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  WhitepaperProvider,
  isWhitepaperDraft,
  normalizeWhitepaperData,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import {
  getTokenSchema,
  getTokenTypeMeta,
  getVariantDisplayValue,
  isTokenType,
} from '@/lib/token-config'
import type { NavigationSectionId, TokenType } from '@/lib/types/token'
import { cn } from '@/lib/utils'

function DraftForm() {
  const router = useRouter()
  const { data, setData, getTotalStats, getIncompleteFields } = useWhitepaper()
  const [activeSection, setActiveSection] =
    useState<NavigationSectionId>('generalInfo')
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle'
  )
  const [showLeaveDialog, setShowLeaveDialog] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [logoData, setLogoData] = useState<string | null>(null)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [commonFieldsExpandTrigger, setCommonFieldsExpandTrigger] = useState(0)
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const leavingRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const tokenMeta = getTokenTypeMeta(data.tokenType)
  const tokenSchema = getTokenSchema(data.tokenType)
  const documentName =
    data.tokenType === 'OTHR'
      ? data.partD.projectName
      : getVariantDisplayValue(
          data.tokenType,
          data.variantFields,
          tokenSchema?.primaryNameField
        ) ||
        getVariantDisplayValue(
          data.tokenType,
          data.variantFields,
          tokenSchema?.fallbackNameField
        )
  const documentCode =
    (data.tokenType === 'OTHR'
      ? data.partD.abbreviation
      : getVariantDisplayValue(
          data.tokenType,
          data.variantFields,
          tokenSchema?.abbreviationField
        )) || data.tokenType

  // Warn on browser reload / close tab (native prompt, can't be customized)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!leavingRef.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [])

  // Intercept browser back/forward button — show custom dialog instead
  useEffect(() => {
    history.pushState(null, '', location.href)
    const handlePopState = () => {
      if (leavingRef.current) return
      history.pushState(null, '', location.href)
      setShowLeaveDialog(true)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Load draft from sessionStorage on mount
  useEffect(() => {
    const savedDraft = sessionStorage.getItem('whitepaper-draft')
    if (savedDraft) {
      try {
        const parsed: unknown = JSON.parse(savedDraft)
        if (!isWhitepaperDraft(parsed)) {
          throw new Error('Invalid draft file format')
        }
        setData(normalizeWhitepaperData(parsed))
        sessionStorage.removeItem('whitepaper-draft')
      } catch (e) {
        console.error('Failed to load draft:', e)
      }
    }
  }, [setData])

  // Handle section navigation
  const handleSectionClick = useCallback((sectionId: NavigationSectionId) => {
    setActiveSection(sectionId)
    const element = document.getElementById(`section-${sectionId}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  // Scroll to Common Fields section
  const scrollToCommonFields = useCallback(() => {
    setCommonFieldsExpandTrigger((c) => c + 1)
    const el = document.getElementById('section-commonFields')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Track scroll position for floating button
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current
    if (container) {
      setShowFloatingButton(container.scrollTop > 300)
    }
  }, [])

  // Save file with native "Save As" dialog (fallback to auto-download)
  const saveFile = useCallback(
    async (
      blob: Blob,
      suggestedName: string,
      description: string,
      accept: Record<string, string[]>
    ) => {
      if ('showSaveFilePicker' in window) {
        try {
          const handle = await (
            window as unknown as {
              showSaveFilePicker: (opts: {
                suggestedName: string
                types: {
                  description: string
                  accept: Record<string, string[]>
                }[]
              }) => Promise<FileSystemFileHandle>
            }
          ).showSaveFilePicker({
            suggestedName,
            types: [{ description, accept }],
          })
          const writable = await handle.createWritable()
          await writable.write(blob)
          await writable.close()
          return
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return
        }
      }
      // Fallback for browsers without File System Access API
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = suggestedName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    },
    []
  )

  // Save draft to JSON file
  const handleSaveDraft = useCallback(async () => {
    setSaveStatus('saving')
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    await saveFile(
      blob,
      `mica-whitepaper-draft-${new Date().toISOString().slice(0, 10)}.json`,
      'JSON Draft',
      { 'application/json': ['.json'] }
    )
    setSaveStatus('saved')
    setTimeout(() => setSaveStatus('idle'), 2000)
  }, [data, saveFile])

  // Load draft from JSON file
  const handleLoadDraft = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        const parsed = JSON.parse(text)

        if (!isWhitepaperDraft(parsed)) {
          throw new Error('Invalid draft file format')
        }

        setData(normalizeWhitepaperData(parsed))
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : 'Failed to load draft file'
        )
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [setData]
  )

  // Export to XHTML
  const handleExportXHTML = useCallback(async () => {
    const { generateXHTML } = await import('@/lib/export/xhtml-generator')
    const xhtml = generateXHTML(data, logoData ?? undefined)

    const blob = new Blob([xhtml], { type: 'application/xhtml+xml' })
    await saveFile(
      blob,
      `mica-whitepaper-${documentCode}-${new Date().toISOString().slice(0, 10)}.xhtml`,
      'XHTML + XBRL Document',
      { 'application/xhtml+xml': ['.xhtml'] }
    )
    setShowExportDialog(false)
  }, [data, documentCode, logoData, saveFile])

  // Export to PDF (print-based, via hidden iframe)
  const handleExportPDF = useCallback(async () => {
    const { generateXHTML } = await import('@/lib/export/xhtml-generator')
    const xhtml = generateXHTML(data, logoData ?? undefined)

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = 'none'
    iframe.style.opacity = '0'
    document.body.appendChild(iframe)

    const doc = iframe.contentDocument || iframe.contentWindow?.document
    if (doc) {
      doc.open()
      doc.write(xhtml)
      doc.close()
      iframe.onload = () => {
        iframe.contentWindow?.print()
        setTimeout(() => document.body.removeChild(iframe), 1000)
      }
    }

    setShowExportDialog(false)
  }, [data, logoData])

  // Export to JSON
  const handleExportJSON = useCallback(async () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    await saveFile(
      blob,
      `mica-whitepaper-${documentCode}-${new Date().toISOString().slice(0, 10)}.json`,
      'JSON Document',
      { 'application/json': ['.json'] }
    )
    setShowExportDialog(false)
  }, [data, documentCode, saveFile])

  const totalStats = getTotalStats()

  return (
    <div className="bg-background flex h-screen">
      {/* Sidebar TOC */}
      <TableOfContents
        activeSection={activeSection}
        onSectionClick={handleSectionClick}
        onCommonFieldsClick={scrollToCommonFields}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="border-border bg-card flex items-center justify-between border-b px-4 py-3 md:px-6">
          <div className="flex items-center gap-1 sm:gap-4">
            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="text-muted-foreground hover:text-foreground md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLeaveDialog(true)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Home className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Back to home</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <span
              className="border-primary/30 bg-primary/10 text-primary shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-medium sm:hidden"
              title={`${data.tokenType} — ${tokenMeta.name}`}
              aria-label={`Token type: ${data.tokenType} — ${tokenMeta.name}`}
            >
              {data.tokenType}
            </span>
            <Separator orientation="vertical" className="hidden h-6 sm:block" />
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <h1 className="text-foreground text-lg font-semibold">
                  MiCA White Paper Draft
                </h1>
                <span
                  className="border-primary/30 bg-primary/10 text-primary rounded-md border px-2 py-0.5 text-xs font-medium"
                  title={tokenMeta.description}
                >
                  <span className="hidden lg:inline">
                    {data.tokenType} — {tokenMeta.name}
                  </span>
                  <span className="lg:hidden">{data.tokenType}</span>
                </span>
              </div>
              <p className="text-muted-foreground text-xs">
                {documentName || 'Untitled'} &middot; {totalStats.percentage}%
                complete
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                <Check className="h-4 w-4" />
                <span className="hidden sm:inline">Saved</span>
              </span>
            )}

            <ThemeToggle />

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FolderOpen className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Load Draft</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">
                  Load Draft
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveDraft}
                    disabled={saveStatus === 'saving'}
                  >
                    <Save className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">
                      {saveStatus === 'saving' ? 'Saving...' : 'Save Draft'}
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">
                  Save Draft
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" onClick={() => setShowExportDialog(true)}>
                    <Download className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">Export</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </header>

        {/* Form content */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="bg-muted/30 flex-1 overflow-y-auto"
        >
          <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6 md:pr-20">
            {data.tokenType === 'OTHR' ? (
              <>
                <CommonFieldsSection
                  expandTrigger={commonFieldsExpandTrigger}
                />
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
                  tokenType={data.tokenType}
                  expandTrigger={commonFieldsExpandTrigger}
                />
                <RegulatoryTokenForm />
              </>
            )}

            {/* Bottom padding */}
            <div className="h-24" />
          </div>
        </div>

        {/* Floating Common Fields button */}
        <Button
          variant="outline"
          className={cn(
            'border-primary/30 bg-card hover:bg-primary/10 absolute right-4 bottom-6 z-10 hidden h-9 items-center gap-1.5 rounded-full px-3.5 shadow-lg transition-all md:flex',
            showFloatingButton
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-4 opacity-0'
          )}
          onClick={scrollToCommonFields}
        >
          <Layers className="text-primary h-3.5 w-3.5" />
          <span className="text-primary text-xs font-medium">
            Common Fields
          </span>
        </Button>
      </div>

      {/* Export dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="text-primary h-5 w-5" />
              Export White Paper
            </DialogTitle>
            <DialogDescription>
              Choose a format to export your white paper.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Logo upload */}
            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <span className="text-muted-foreground mb-2 block text-sm">
                Logo (optional)
              </span>
              {logoData ? (
                <div className="flex items-center gap-3">
                  <img
                    src={logoData}
                    alt="Logo preview"
                    className="h-12 max-w-[160px] rounded border object-contain"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setLogoData(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <ImagePlus className="mr-2 h-4 w-4" />
                  Upload Logo
                </Button>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => setLogoData(reader.result as string)
                  reader.readAsDataURL(file)
                  if (logoInputRef.current) logoInputRef.current.value = ''
                }}
              />
            </div>

            {/* Completion status */}
            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  Completion Status
                </span>
                <span
                  className={cn(
                    'font-medium',
                    totalStats.percentage === 100
                      ? 'text-green-600 dark:text-green-400'
                      : totalStats.percentage > 50
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                  )}
                >
                  {totalStats.percentage}%
                </span>
              </div>
              <div className="bg-muted h-2 overflow-hidden rounded-full">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    totalStats.percentage === 100
                      ? 'bg-green-500'
                      : totalStats.percentage > 50
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                  )}
                  style={{ width: `${totalStats.percentage}%` }}
                />
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                {totalStats.filled} of {totalStats.total} fields completed
              </p>
            </div>

            {totalStats.percentage < 100 && (
              <div className="space-y-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                  <p className="text-muted-foreground text-sm">
                    Some fields are incomplete. You can still export, but the
                    white paper may not meet all regulatory requirements.
                  </p>
                </div>
                <div className="max-h-40 overflow-y-auto pl-6">
                  {getIncompleteFields().map((group) => (
                    <div key={group.section} className="mb-2 last:mb-0">
                      <p className="text-foreground text-xs font-medium">
                        {group.section}
                      </p>
                      <ul className="text-muted-foreground list-disc pl-4 text-xs">
                        {group.fields.map((field) => (
                          <li key={field}>{field}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowExportDialog(false)}
            >
              Cancel
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="relative flex w-full justify-center sm:inline-flex sm:w-auto">
                  <span className="inline-flex items-center gap-1.5">
                    <Download className="h-4 w-4" />
                    Export to
                  </span>
                  <ChevronDown className="absolute right-3 h-3.5 w-3.5 sm:static" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportXHTML}>
                  <FileCode className="mr-2 h-4 w-4" />
                  XHTML + XBRL
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPDF}>
                  <FileText className="mr-2 h-4 w-4" />
                  PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportJSON}>
                  <FileJson className="mr-2 h-4 w-4" />
                  JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Leave confirmation dialog */}
      <Dialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Unsaved Changes
            </DialogTitle>
            <DialogDescription>
              You have unsaved progress. If you leave without saving, your
              changes will be lost.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowLeaveDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                handleSaveDraft()
                setShowLeaveDialog(false)
              }}
            >
              <Save className="mr-2 h-4 w-4" />
              Save Draft
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                leavingRef.current = true
                router.push('/')
              }}
            >
              Leave Without Saving
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Hidden file input for loading drafts */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleLoadDraft}
        className="hidden"
      />

      {/* Load error dialog */}
      <Dialog open={!!loadError} onOpenChange={() => setLoadError(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Import Error
            </DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">{loadError}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLoadError(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function DraftPage() {
  const [initialTokenType, setInitialTokenType] = useState<TokenType | null>(
    null
  )

  useEffect(() => {
    let tokenType: TokenType = 'OTHR'
    const savedDraft = sessionStorage.getItem('whitepaper-draft')
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as { tokenType?: unknown }
        if (isTokenType(parsed.tokenType)) tokenType = parsed.tokenType
      } catch {
        // DraftForm will surface the invalid JSON with the existing load flow.
      }
    } else {
      const queryTokenType = new URLSearchParams(window.location.search).get(
        'token'
      )
      const selected = isTokenType(queryTokenType)
        ? queryTokenType
        : sessionStorage.getItem('whitepaper-token-type')
      if (isTokenType(selected)) tokenType = selected
    }
    sessionStorage.removeItem('whitepaper-token-type')
    setInitialTokenType(tokenType)
  }, [])

  if (!initialTokenType) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground text-sm">
          Preparing your white paper…
        </p>
      </div>
    )
  }

  return (
    <WhitepaperProvider initialTokenType={initialTokenType}>
      <DraftForm />
    </WhitepaperProvider>
  )
}
