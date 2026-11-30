'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleDot,
  FileText,
  Layers,
  MessageSquare,
} from 'lucide-react'

import { FeedbackDialog } from '@/components/feedback/feedback-dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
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
import { EXTERNAL_LINKS, LEGAL_LINKS } from '@/lib/links'
import { getNavigationSections } from '@/lib/token-config'
import type { NavigationSectionId } from '@/lib/types/token'
import { cn } from '@/lib/utils'

/** Sections the table of contents can highlight, including Common Fields. */
export type TocSectionId = NavigationSectionId | 'commonFields'

interface TableOfContentsProps {
  activeSection: TocSectionId | null
  onSectionClick: (sectionId: NavigationSectionId) => void
  onCommonFieldsClick: () => void
  isMobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

function isSectionComplete(stats: SectionStats) {
  return stats.filled >= stats.total
}

function StatusIcon({ stats }: { stats: SectionStats }) {
  if (isSectionComplete(stats)) {
    return (
      <CircleCheck
        aria-hidden="true"
        className="h-4 w-4 text-green-700 dark:text-green-400"
      />
    )
  }
  if (stats.filled === 0) {
    return (
      <Circle aria-hidden="true" className="text-muted-foreground h-4 w-4" />
    )
  }
  return (
    <CircleDot
      aria-hidden="true"
      className="h-4 w-4 text-amber-700 dark:text-amber-400"
    />
  )
}

// -800 in light mode: the -700 shades fall below 4.5:1 on the active
// item's bg-primary/10 tint.
function statusColor(stats: SectionStats) {
  if (isSectionComplete(stats)) {
    return 'text-green-800 dark:text-green-400'
  }
  if (stats.filled === 0) return 'text-muted-foreground'
  return 'text-amber-800 dark:text-amber-400'
}

function statusText(stats: SectionStats) {
  return `${stats.filled} of ${stats.total} required fields completed`
}

function OverallProgress({ stats }: { stats: SectionStats }) {
  const labelId = useId()
  return (
    <div className="border-border border-b p-4">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span id={labelId} className="text-muted-foreground">
          Overall progress
        </span>
        <span className="text-foreground font-medium tabular-nums">
          {stats.filled}/{stats.total}
        </span>
      </div>
      <Progress
        value={stats.total > 0 ? (stats.filled / stats.total) * 100 : 100}
        aria-labelledby={labelId}
        getValueLabel={() => statusText(stats)}
      />
      <p className="text-muted-foreground mt-2 text-xs">
        {stats.filled} of {stats.total} required fields completed
      </p>
    </div>
  )
}

const linkClass = 'hover:text-foreground transition-colors'

/** Same links and labels as the site footer. */
function SidebarLinks() {
  return (
    <ul className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {LEGAL_LINKS.map((link) => (
        <li key={link.href}>
          {link.external ? (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <Link href={link.href} target="_blank" className={linkClass}>
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          )}
        </li>
      ))}
      <li>
        <a
          href={EXTERNAL_LINKS.repository}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
    </ul>
  )
}

interface SectionListProps {
  collapsed: boolean
  activeSection: TocSectionId | null
  onSectionClick: (sectionId: NavigationSectionId) => void
  onCommonFieldsClick: () => void
}

function SectionList({
  collapsed,
  activeSection,
  onSectionClick,
  onCommonFieldsClick,
}: SectionListProps) {
  const { data, getSectionStats } = useWhitepaper()
  const sections = getNavigationSections(data.tokenType)
  const commonActive = activeSection === 'commonFields'

  return (
    <ul className="space-y-1 p-2">
      <li>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onCommonFieldsClick}
                aria-label="Common Fields"
                aria-current={commonActive ? 'location' : undefined}
                className={cn(
                  'flex w-full items-center justify-center rounded-lg p-3 transition-colors',
                  commonActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Layers aria-hidden="true" className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-sm font-medium">Common Fields</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={onCommonFieldsClick}
            aria-current={commonActive ? 'location' : undefined}
            className={cn(
              'grid w-full grid-cols-[16px_1fr] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
              commonActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <span className="flex items-center justify-center">
              <Layers aria-hidden="true" className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  'block truncate text-sm font-medium',
                  commonActive && 'text-foreground'
                )}
              >
                Common Fields
              </span>
              <span className="text-muted-foreground block truncate text-xs">
                Shared entity, legal &amp; tech fields
              </span>
            </span>
          </button>
        )}
      </li>
      <li role="separator" aria-hidden="true" className="mx-2">
        <div className="border-border border-b" />
      </li>

      {sections.map((section) => {
        const stats = getSectionStats(section.id)
        const isActive = activeSection === section.id

        if (collapsed) {
          return (
            <li key={section.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSectionClick(section.id)}
                    aria-label={`${section.shortLabel}: ${statusText(stats)}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'flex w-full items-center justify-center rounded-lg p-3 transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <StatusIcon stats={stats} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <div className="text-sm">
                    <p className="font-medium">{section.shortLabel}</p>
                    <p className="text-xs">
                      {stats.filled}/{stats.total} fields
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </li>
          )
        }

        return (
          <li key={section.id}>
            <button
              type="button"
              onClick={() => onSectionClick(section.id)}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'grid w-full grid-cols-[16px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <span className="flex items-center justify-center">
                <StatusIcon stats={stats} />
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'block truncate text-sm font-medium',
                    isActive && 'text-foreground'
                  )}
                >
                  {section.shortLabel}
                </span>
                <span className="text-muted-foreground block truncate text-xs">
                  {section.description}
                </span>
              </span>
              <span className="w-12 text-right">
                <span
                  className={cn(
                    'text-xs font-medium tabular-nums',
                    statusColor(stats)
                  )}
                  aria-hidden="true"
                >
                  {stats.filled}/{stats.total}
                </span>
                <span className="sr-only">{statusText(stats)}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function TableOfContents({
  activeSection,
  onSectionClick,
  onCommonFieldsClick,
  isMobileOpen = false,
  onMobileOpenChange,
}: TableOfContentsProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const { getTotalStats } = useWhitepaper()
  const totalStats = getTotalStats()
  const desktopListId = useId()

  // Actions chosen in the mobile drawer run after it has closed, so focus
  // can move to the section (or the feedback dialog) instead of returning
  // to the menu button.
  const afterDrawerCloseRef = useRef<(() => void) | null>(null)
  const closeDrawerThen = (action: () => void) => {
    afterDrawerCloseRef.current = action
    onMobileOpenChange?.(false)
  }

  // The drawer is mobile-only; close it if the viewport grows past the
  // breakpoint while it is open, so its overlay does not stay behind.
  useEffect(() => {
    if (!isMobileOpen || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(min-width: 768px)')
    const handleChange = () => {
      if (query.matches) onMobileOpenChange?.(false)
    }
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [isMobileOpen, onMobileOpenChange])

  return (
    <>
      {/* Desktop sidebar */}
      <aside aria-label="Draft contents" className="hidden h-full md:flex">
        <TooltipProvider delayDuration={0}>
          <div
            className={cn(
              'border-border bg-card relative flex h-full flex-shrink-0 flex-col border-r transition-[width] duration-300',
              isCollapsed ? 'w-16' : 'w-80'
            )}
          >
            <div className="border-border flex items-center justify-between border-b p-4">
              {!isCollapsed && (
                <div className="flex items-center gap-2">
                  <FileText
                    aria-hidden="true"
                    className="text-primary h-5 w-5"
                  />
                  <span className="text-foreground font-semibold">
                    Contents
                  </span>
                </div>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsCollapsed(!isCollapsed)}
                aria-label={
                  isCollapsed ? 'Expand contents' : 'Collapse contents'
                }
                aria-expanded={!isCollapsed}
                aria-controls={desktopListId}
                className={cn(
                  'text-muted-foreground hover:text-foreground h-8 w-8',
                  isCollapsed && 'mx-auto'
                )}
              >
                {isCollapsed ? (
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                )}
              </Button>
            </div>

            {!isCollapsed && <OverallProgress stats={totalStats} />}

            <nav
              id={desktopListId}
              aria-label="Sections"
              className="flex-1 overflow-y-auto"
            >
              <SectionList
                collapsed={isCollapsed}
                activeSection={activeSection}
                onSectionClick={onSectionClick}
                onCommonFieldsClick={onCommonFieldsClick}
              />
            </nav>

            <Separator />
            {isCollapsed ? (
              <div className="p-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setShowFeedback(true)}
                      data-focus-fallback="feedback"
                      aria-label="Send feedback"
                      className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center justify-center rounded-lg p-3 transition-colors"
                    >
                      <MessageSquare aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Send feedback</TooltipContent>
                </Tooltip>
              </div>
            ) : (
              <div className="space-y-3 p-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setShowFeedback(true)}
                  data-focus-fallback="feedback"
                >
                  <MessageSquare aria-hidden="true" className="h-4 w-4" />
                  Send feedback
                </Button>
                <SidebarLinks />
              </div>
            )}
          </div>
        </TooltipProvider>
      </aside>

      {/* Mobile drawer: a modal dialog, so it traps focus, closes on Escape
          and is not in the page at all while closed. */}
      <Sheet open={isMobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          closeLabel="Close contents"
          className="bg-card w-80 max-w-[85vw] gap-0 p-0 md:hidden"
          onCloseAutoFocus={(event) => {
            const action = afterDrawerCloseRef.current
            if (!action) return
            afterDrawerCloseRef.current = null
            event.preventDefault()
            action()
          }}
        >
          <SheetHeader className="border-border border-b pr-12">
            <SheetTitle className="flex items-center gap-2">
              <FileText aria-hidden="true" className="text-primary h-5 w-5" />
              Contents
            </SheetTitle>
            <SheetDescription className="sr-only">
              Jump to a section of the white paper.
            </SheetDescription>
          </SheetHeader>

          <OverallProgress stats={totalStats} />

          <nav aria-label="Sections" className="flex-1 overflow-y-auto">
            <TooltipProvider>
              <SectionList
                collapsed={false}
                activeSection={activeSection}
                onSectionClick={(sectionId) =>
                  closeDrawerThen(() => onSectionClick(sectionId))
                }
                onCommonFieldsClick={() => closeDrawerThen(onCommonFieldsClick)}
              />
            </TooltipProvider>
          </nav>

          <Separator />
          <div className="space-y-3 p-4">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => closeDrawerThen(() => setShowFeedback(true))}
            >
              <MessageSquare aria-hidden="true" className="h-4 w-4" />
              Send feedback
            </Button>
            <SidebarLinks />
          </div>
        </SheetContent>
      </Sheet>

      {/* Mounted once for both layouts. */}
      <FeedbackDialog open={showFeedback} onOpenChange={setShowFeedback} />
    </>
  )
}
