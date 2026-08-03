'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  CircleCheck,
  FileText,
  Layers,
  MessageSquare,
  X,
} from 'lucide-react'

import { FeedbackDialog } from '@/components/feedback/feedback-dialog'

import { EXTERNAL_LINKS } from '@/lib/links'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  useWhitepaper,
  type SectionStats,
} from '@/lib/context/whitepaper-context'
import { SECTIONS, type SectionId } from '@/lib/types/whitepaper'

interface TableOfContentsProps {
  activeSection: SectionId
  onSectionClick: (sectionId: SectionId) => void
  onCommonFieldsClick: () => void
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

function getStatusIcon(stats: SectionStats) {
  if (stats.percentage === 0) {
    return <Circle className="h-4 w-4 text-muted-foreground/50" />
  }
  if (stats.percentage === 100) {
    return <CircleCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
  }
  return <CircleDot className="h-4 w-4 text-amber-600 dark:text-amber-400" />
}

function getStatusColor(stats: SectionStats) {
  if (stats.percentage === 0) return 'text-muted-foreground'
  if (stats.percentage === 100) return 'text-green-600 dark:text-green-400'
  return 'text-amber-600 dark:text-amber-400'
}

export function TableOfContents({
  activeSection,
  onSectionClick,
  onCommonFieldsClick,
  isMobileOpen,
  onMobileClose,
}: TableOfContentsProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const { getSectionStats, getTotalStats } = useWhitepaper()
  const totalStats = getTotalStats()

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [isMobileOpen])

  const handleSectionClickMobile = (sectionId: SectionId) => {
    onSectionClick(sectionId)
    onMobileClose?.()
  }

  const sidebarContent = (
    <TooltipProvider delayDuration={0}>
      <div
        className={cn(
          'relative flex h-full flex-shrink-0 flex-col border-r border-border bg-card transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-80'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-4">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">Contents</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'h-8 w-8 text-muted-foreground hover:text-foreground',
              isCollapsed && 'mx-auto'
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Total progress */}
        {!isCollapsed && (
          <div className="border-b border-border p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium text-foreground">
                {totalStats.percentage}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${totalStats.percentage}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {totalStats.filled} of {totalStats.total} fields completed
            </p>
          </div>
        )}

        {/* Sections list */}
        <div className="flex-1 overflow-y-auto">
          <div className={cn('space-y-1 p-2', isCollapsed && 'px-2')}>
            {/* Common Fields entry */}
            {isCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onCommonFieldsClick}
                    className="flex w-full items-center justify-center rounded-lg p-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Layers className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="text-sm font-medium">Common Fields</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                onClick={onCommonFieldsClick}
                className="grid w-full grid-cols-[16px_1fr] items-center gap-3 rounded-lg px-3 py-2.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <div className="flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">Common Fields</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Shared entity, legal &amp; tech fields
                  </p>
                </div>
              </button>
            )}
            <div className="mx-2 border-b border-border" />

            {SECTIONS.map((section) => {
              const stats = getSectionStats(section.id)
              const isActive = activeSection === section.id

              if (isCollapsed) {
                return (
                  <Tooltip key={section.id}>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => onSectionClick(section.id)}
                        className={cn(
                          'flex w-full items-center justify-center rounded-lg p-3 transition-colors',
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        )}
                      >
                        {getStatusIcon(stats)}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      <div className="text-sm">
                        <p className="font-medium">{section.shortLabel}</p>
                        <p className={cn('text-xs', getStatusColor(stats))}>
                          {stats.filled}/{stats.total} fields
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <button
                  key={section.id}
                  onClick={() => onSectionClick(section.id)}
                  className={cn(
                    'grid w-full grid-cols-[16px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <div className="flex items-center justify-center">
                    {getStatusIcon(stats)}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'truncate text-sm font-medium',
                        isActive ? 'text-foreground' : ''
                      )}
                    >
                      {section.shortLabel}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {section.description}
                    </p>
                  </div>
                  <div className="w-12 text-right">
                    <span
                      className={cn(
                        'text-xs font-medium tabular-nums',
                        getStatusColor(stats)
                      )}
                    >
                      {stats.filled}/{stats.total}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <Separator />
        {isCollapsed ? (
          <div className="p-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setShowFeedback(true)}
                  className="flex w-full items-center justify-center rounded-lg p-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <MessageSquare className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Send Feedback</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setShowFeedback(true)}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Send Feedback
            </Button>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <a
                href={EXTERNAL_LINKS.privacyPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                Privacy
              </a>
              <a
                href={EXTERNAL_LINKS.termsAndConditions}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                Terms &amp; Conditions
              </a>
              <Link
                href="/disclaimer"
                target="_blank"
                className="hover:text-foreground transition-colors"
              >
                Specific Terms &amp; Disclaimers
              </Link>
              <a
                href={EXTERNAL_LINKS.repository}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        )}

        <FeedbackDialog open={showFeedback} onOpenChange={setShowFeedback} />
      </div>
    </TooltipProvider>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full">{sidebarContent}</div>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 md:hidden',
          isMobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
      >
        {/* Backdrop */}
        <div
          className={cn(
            'absolute inset-0 bg-black/50 transition-opacity duration-300 ease-out',
            isMobileOpen ? 'opacity-100' : 'opacity-0'
          )}
          onClick={onMobileClose}
        />
        {/* Drawer panel */}
        <div
          className={cn(
            'relative z-10 flex h-full w-80 flex-col border-r border-border bg-card shadow-xl transition-transform duration-300 ease-out',
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
            {/* Close button */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Contents</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onMobileClose}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Total progress */}
            <div className="border-b border-border p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-medium text-foreground">
                  {totalStats.percentage}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${totalStats.percentage}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {totalStats.filled} of {totalStats.total} fields completed
              </p>
            </div>

            {/* Sections list */}
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-1 p-2">
                {/* Common Fields entry */}
                <button
                  onClick={() => {
                    onCommonFieldsClick()
                    onMobileClose?.()
                  }}
                  className="grid w-full grid-cols-[16px_1fr] items-center gap-3 rounded-lg px-3 py-2.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <div className="flex items-center justify-center">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">Common Fields</p>
                    <p className="truncate text-xs text-muted-foreground">
                      Shared entity, legal &amp; tech fields
                    </p>
                  </div>
                </button>
                <div className="mx-2 border-b border-border" />

                {SECTIONS.map((section) => {
                  const stats = getSectionStats(section.id)
                  const isActive = activeSection === section.id

                  return (
                    <button
                      key={section.id}
                      onClick={() => handleSectionClickMobile(section.id)}
                      className={cn(
                        'grid w-full grid-cols-[16px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <div className="flex items-center justify-center">
                        {getStatusIcon(stats)}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'truncate text-sm font-medium',
                            isActive ? 'text-foreground' : ''
                          )}
                        >
                          {section.shortLabel}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {section.description}
                        </p>
                      </div>
                      <div className="w-12 text-right">
                        <span
                          className={cn(
                            'text-xs font-medium tabular-nums',
                            getStatusColor(stats)
                          )}
                        >
                          {stats.filled}/{stats.total}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Footer */}
            <Separator />
            <div className="space-y-3 p-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setShowFeedback(true)}
              >
                <MessageSquare className="mr-2 h-4 w-4" />
                Send Feedback
              </Button>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  className="hover:text-foreground transition-colors"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  target="_blank"
                  className="hover:text-foreground transition-colors"
                >
                  Terms
                </Link>
                <Link
                  href="/disclaimer"
                  target="_blank"
                  className="hover:text-foreground transition-colors"
                >
                  Disclaimer
                </Link>
              </div>
            </div>
            <FeedbackDialog
              open={showFeedback}
              onOpenChange={setShowFeedback}
            />
          </div>
        </div>
    </>
  )
}
