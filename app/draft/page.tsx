'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Save,
  Download,
  Home,
  FileText,
  AlertTriangle,
  Check,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  WhitepaperProvider,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import { TableOfContents } from '@/components/form/table-of-contents'
import {
  GeneralInfoSection,
  SummarySection,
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
} from '@/components/form/sections'
import type { SectionId, WhitepaperData } from '@/lib/types/whitepaper'

function DraftForm() {
  const router = useRouter()
  const { data, setData, getTotalStats } = useWhitepaper()
  const [activeSection, setActiveSection] = useState<SectionId>('generalInfo')
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  // Load draft from sessionStorage on mount
  useEffect(() => {
    const savedDraft = sessionStorage.getItem('whitepaper-draft')
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as WhitepaperData
        setData(parsed)
        sessionStorage.removeItem('whitepaper-draft')
      } catch (e) {
        console.error('Failed to load draft:', e)
      }
    }
  }, [setData])

  // Handle section navigation
  const handleSectionClick = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId)
    const element = document.getElementById(`section-${sectionId}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  // Save draft to JSON file
  const handleSaveDraft = useCallback(() => {
    setSaveStatus('saving')
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mica-whitepaper-draft-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }, 500)
  }, [data])

  // Export to XHTML
  const handleExport = useCallback(async () => {
    // Dynamically import the generator to avoid loading it initially
    const { generateXHTML } = await import('@/lib/export/xhtml-generator')
    const xhtml = generateXHTML(data)
    
    const blob = new Blob([xhtml], { type: 'application/xhtml+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mica-whitepaper-${data.partD.abbreviation || 'OTHR'}-${new Date().toISOString().slice(0, 10)}.xhtml`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    setShowExportDialog(false)
  }, [data])

  const totalStats = getTotalStats()

  return (
    <div className="flex h-screen bg-[#0a0e17]">
      {/* Sidebar TOC */}
      <TableOfContents
        activeSection={activeSection}
        onSectionClick={handleSectionClick}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-6 py-3">
          <div className="flex items-center gap-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.push('/')}
                    className="text-zinc-400 hover:text-white"
                  >
                    <Home className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Back to home</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Separator orientation="vertical" className="h-6 bg-zinc-700" />
            <div>
              <h1 className="text-lg font-semibold text-white">
                MiCA White Paper Draft
              </h1>
              <p className="text-xs text-zinc-500">
                {data.partD.projectName || 'Untitled'} &middot;{' '}
                {totalStats.percentage}% complete
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1 text-sm text-emerald-400">
                <Check className="h-4 w-4" />
                Saved
              </span>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              disabled={saveStatus === 'saving'}
              className="border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <Save className="mr-2 h-4 w-4" />
              {saveStatus === 'saving' ? 'Saving...' : 'Save Draft'}
            </Button>

            <Button
              size="sm"
              onClick={() => setShowExportDialog(true)}
              className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white hover:from-cyan-600 hover:to-cyan-700"
            >
              <Download className="mr-2 h-4 w-4" />
              Export XHTML
            </Button>
          </div>
        </header>

        {/* Form content */}
        <ScrollArea className="flex-1">
          <div className="mx-auto max-w-4xl space-y-6 p-6">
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

            {/* Bottom padding */}
            <div className="h-24" />
          </div>
        </ScrollArea>
      </div>

      {/* Export dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="border-zinc-800 bg-zinc-900 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-400" />
              Export White Paper
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Generate the final XHTML document with embedded XBRL tags.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Completion status */}
            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-zinc-300">Completion Status</span>
                <span
                  className={cn(
                    'font-medium',
                    totalStats.percentage === 100
                      ? 'text-emerald-400'
                      : totalStats.percentage > 50
                        ? 'text-amber-400'
                        : 'text-red-400'
                  )}
                >
                  {totalStats.percentage}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-700">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    totalStats.percentage === 100
                      ? 'bg-emerald-500'
                      : totalStats.percentage > 50
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                  )}
                  style={{ width: `${totalStats.percentage}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                {totalStats.filled} of {totalStats.total} fields completed
              </p>
            </div>

            {totalStats.percentage < 100 && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" />
                <p className="text-sm text-zinc-300">
                  Some fields are incomplete. You can still export, but the
                  white paper may not meet all regulatory requirements.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowExportDialog(false)}
              className="border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white hover:from-cyan-600 hover:to-cyan-700"
            >
              <Download className="mr-2 h-4 w-4" />
              Export XHTML
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function DraftPage() {
  return (
    <WhitepaperProvider>
      <DraftForm />
    </WhitepaperProvider>
  )
}

