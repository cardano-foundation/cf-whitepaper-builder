'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleDot,
  FileText,
  Layers,
  MessageSquare,
  X,
} from 'lucide-react'

import { FeedbackDialog } from '@/components/feedback/feedback-dialog'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  type SectionStats,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
import { EXTERNAL_LINKS } from '@/lib/links'
import { getNavigationSections } from '@/lib/token-config'
import type { NavigationSectionId } from '@/lib/types/token'
import { cn } from '@/lib/utils'

interface TableOfContentsProps {
  activeSection: NavigationSectionId
  onSectionClick: (sectionId: NavigationSectionId) => void
  onCommonFieldsClick: () => void
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

function getStatusIcon(stats: SectionStats) {
  if (stats.percentage === 0) {
    return <Circle className="text-muted-foreground/50 h-4 w-4" />
  }
  if (stats.percentage === 100) {
    return (
      <CircleCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
    )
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
  const { data, getSectionStats, getTotalStats } = useWhitepaper()
  const totalStats = getTotalStats()
  const sections = getNavigationSections(data.tokenType)

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [isMobileOpen])

  const handleSectionClickMobile = (sectionId: NavigationSectionId) => {
    onSectionClick(sectionId)
    onMobileClose?.()
  }

  const sidebarContent = (
    <TooltipProvider delayDuration={0}>
      <div
        className={cn(
          'border-border bg-card relative flex h-full flex-shrink-0 flex-col border-r transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-80'
        )}
      >
        {/* Header */}
        <div className="border-border flex items-center justify-between border-b p-4">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <FileText className="text-primary h-5 w-5" />
              <span className="text-foreground font-semibold">Contents</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'text-muted-foreground hover:text-foreground h-8 w-8',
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
          <div className="border-border border-b p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="text-foreground font-medium">
                {totalStats.percentage}%
              </span>
            </div>
            <div className="bg-muted h-2 overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${totalStats.percentage}%` }}
              />
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              {totalStats.filled} of {totalStats.total} fields completed
            </p>
          </div>
        )}

        {/* Sections list */}
        <div className="flex-1 overflow-y-auto">
          <div className={cn('space-y-1 p-2', isCollapsed && 'px-2')}>
            {isCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onCommonFieldsClick}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center justify-center rounded-lg p-3 transition-colors"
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
                className="text-muted-foreground hover:bg-muted hover:text-foreground grid w-full grid-cols-[16px_1fr] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
              >
                <div className="flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">Common Fields</p>
                  <p className="text-muted-foreground truncate text-xs">
                    Shared entity, legal &amp; tech fields
                  </p>
                </div>
              </button>
            )}
            <div className="border-border mx-2 border-b" />

            {sections.map((section) => {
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
                    <p className="text-muted-foreground truncate text-xs">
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
                  className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center justify-center rounded-lg p-3 transition-colors"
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
            <div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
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
      <div className="hidden h-full md:flex">{sidebarContent}</div>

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
            'border-border bg-card relative z-10 flex h-full w-80 flex-col border-r shadow-xl transition-transform duration-300 ease-out',
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Close button */}
          <div className="border-border flex items-center justify-between border-b p-4">
            <div className="flex items-center gap-2">
              <FileText className="text-primary h-5 w-5" />
              <span className="text-foreground font-semibold">Contents</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onMobileClose}
              className="text-muted-foreground hover:text-foreground h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Total progress */}
          <div className="border-border border-b p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="text-foreground font-medium">
                {totalStats.percentage}%
              </span>
            </div>
            <div className="bg-muted h-2 overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${totalStats.percentage}%` }}
              />
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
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
                className="text-muted-foreground hover:bg-muted hover:text-foreground grid w-full grid-cols-[16px_1fr] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
              >
                <div className="flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">Common Fields</p>
                  <p className="text-muted-foreground truncate text-xs">
                    Shared entity, legal &amp; tech fields
                  </p>
                </div>
              </button>
              <div className="border-border mx-2 border-b" />

              {sections.map((section) => {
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
                      <p className="text-muted-foreground truncate text-xs">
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
            <div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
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
          <FeedbackDialog open={showFeedback} onOpenChange={setShowFeedback} />
        </div>
      </div>
    </>
  )
}
