'use client'

import Link from 'next/link'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

import { ChevronLeft, ChevronRight, Layers, MessageSquare } from 'lucide-react'

import { FeedbackDialog } from '@/components/feedback/feedback-dialog'
import { SiteLockup } from '@/components/shared/site-lockup'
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
import { StatusDot } from '@/components/ui/status-dot'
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

import { completionText, completionTone } from './section-status'

/** Sections the table of contents can highlight, including Common Fields. */
export type TocSectionId = NavigationSectionId | 'commonFields'

interface TableOfContentsProps {
  activeSection: TocSectionId | null
  onSectionClick: (sectionId: NavigationSectionId) => void
  onCommonFieldsClick: () => void
  isMobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

function OverallProgress({
  stats,
  label,
}: {
  stats: SectionStats
  /** "Contents" label set above the progress (desktop text, sheet title). */
  label: ReactNode
}) {
  const labelId = useId()
  const tone = completionTone(stats)
  return (
    <div className="border-border border-b px-4 py-4">
      <div className="mb-3">{label}</div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span id={labelId} className="text-body-sm text-muted-foreground">
          Overall progress
        </span>
        <span className="text-body-sm text-foreground flex items-center gap-2 font-semibold tabular-nums">
          <StatusDot tone={tone} shape="shaped" />
          {stats.filled}/{stats.total}
        </span>
      </div>
      <Progress
        value={stats.total > 0 ? (stats.filled / stats.total) * 100 : 100}
        aria-labelledby={labelId}
        getValueLabel={() => completionText(stats)}
        indicatorClassName={
          tone === 'success' ? 'bg-status-dot-success' : undefined
        }
      />
      <p className="text-body-xs text-muted-foreground mt-2">
        {stats.filled} of {stats.total} required fields completed
      </p>
    </div>
  )
}

/** "Contents" label above the section list. */
const contentsLabelClass = 'eyebrow text-body-xs text-muted-foreground'

// Sidebar row: DS menu item. Hover = weak tint and accent text; the current
// section = strong tint, semibold primary text (secondary text on the strong
// tint is under 4.5:1 in Light, so the row's small text turns primary too).
const ROW_CLASS =
  'text-foreground ease-site w-full rounded-md text-left transition-colors duration-(--site-duration-fast) hover:bg-tint-weak hover:text-accent-text active:bg-tint-strong focus-visible:outline-offset-0'
const ROW_ACTIVE_CLASS =
  'bg-tint-strong hover:bg-tint-strong hover:text-foreground'

const linkClass =
  'rounded-sm underline-offset-[0.2em] hover:text-foreground hover:underline'

/** Same links and labels as the site footer. */
function SidebarLinks() {
  return (
    <ul className="text-body-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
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
    <ul className="space-y-0.5 p-2">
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
                  ROW_CLASS,
                  'flex items-center justify-center p-3',
                  commonActive && ROW_ACTIVE_CLASS
                )}
              >
                <Layers aria-hidden="true" className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="font-semibold">Common Fields</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={onCommonFieldsClick}
            aria-current={commonActive ? 'location' : undefined}
            className={cn(
              ROW_CLASS,
              'group grid grid-cols-[16px_1fr] items-center gap-3 px-3 py-2',
              commonActive && ROW_ACTIVE_CLASS
            )}
          >
            <span className="flex items-center justify-center">
              <Layers
                aria-hidden="true"
                className="text-muted-foreground group-hover:text-accent-text size-4"
              />
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  'text-body-sm block truncate font-normal',
                  commonActive && 'font-semibold'
                )}
              >
                Common Fields
              </span>
              <span
                className={cn(
                  'text-body-xs block truncate',
                  commonActive ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                Shared entity, legal &amp; tech fields
              </span>
            </span>
          </button>
        )}
      </li>
      <li role="separator" aria-hidden="true" className="mx-2 py-1">
        <div className="border-border border-b" />
      </li>

      {sections.map((section) => {
        const stats = getSectionStats(section.id)
        const isActive = activeSection === section.id
        const tone = completionTone(stats)

        if (collapsed) {
          return (
            <li key={section.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSectionClick(section.id)}
                    aria-label={`${section.shortLabel}: ${completionText(stats)}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      ROW_CLASS,
                      'flex h-10 items-center justify-center',
                      isActive && ROW_ACTIVE_CLASS
                    )}
                  >
                    {/* No visible label here: the dot's shape carries the
                        tone; the name and count are in the tooltip and the
                        accessible name. */}
                    <StatusDot tone={tone} shape="shaped" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="font-semibold">{section.shortLabel}</p>
                  <p className="tabular-nums">
                    {stats.filled}/{stats.total} fields
                  </p>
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
                ROW_CLASS,
                'grid grid-cols-[16px_1fr_auto] items-center gap-3 px-3 py-2',
                isActive && ROW_ACTIVE_CLASS
              )}
            >
              <span className="flex items-center justify-center">
                <StatusDot tone={tone} shape="shaped" />
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'text-body-sm block truncate font-normal',
                    isActive && 'font-semibold'
                  )}
                >
                  {section.shortLabel}
                </span>
                <span
                  className={cn(
                    'text-body-xs block truncate',
                    isActive ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {section.description}
                </span>
              </span>
              <span className="w-10 text-right">
                <span
                  className={cn(
                    'text-body-xs tabular-nums',
                    isActive ? 'text-foreground' : 'text-muted-foreground'
                  )}
                  aria-hidden="true"
                >
                  {stats.filled}/{stats.total}
                </span>
                <span className="sr-only">{completionText(stats)}</span>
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
              'border-border bg-page ease-site relative flex h-full shrink-0 flex-col border-r transition-[width] duration-(--site-duration-base)',
              isCollapsed ? 'w-16' : 'w-80'
            )}
          >
            <div
              className={cn(
                'border-border flex min-h-[69px] items-center justify-between gap-2 border-b',
                isCollapsed ? 'px-2' : 'pr-2 pl-4'
              )}
            >
              {/* Not a link: leaving the editor goes through the header's
                  Home button, which asks before discarding work. */}
              {!isCollapsed && <SiteLockup twoLine />}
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
                  'text-muted-foreground hover:text-foreground shrink-0',
                  isCollapsed && 'mx-auto'
                )}
              >
                {isCollapsed ? (
                  <ChevronRight aria-hidden="true" />
                ) : (
                  <ChevronLeft aria-hidden="true" />
                )}
              </Button>
            </div>

            {!isCollapsed && (
              <OverallProgress
                stats={totalStats}
                label={<p className={contentsLabelClass}>Contents</p>}
              />
            )}

            <nav
              id={desktopListId}
              aria-label="Sections"
              className="relative flex-1 overflow-y-auto"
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
                      className={cn(
                        ROW_CLASS,
                        'text-muted-foreground flex items-center justify-center p-3'
                      )}
                    >
                      <MessageSquare aria-hidden="true" className="size-4" />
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
                  <MessageSquare aria-hidden="true" />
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
          className="bg-page w-80 max-w-[85vw] gap-0 p-0 max-[374px]:max-w-[calc(100vw-1rem)] md:hidden"
          onCloseAutoFocus={(event) => {
            const action = afterDrawerCloseRef.current
            if (!action) return
            afterDrawerCloseRef.current = null
            event.preventDefault()
            action()
          }}
        >
          <div className="border-border flex min-h-[69px] items-center border-b pr-14 pl-4">
            {/* The sheet is wider below 375px (with the lockup's smaller
                logo there), so the lockup clears the close button. */}
            <SiteLockup twoLine />
          </div>

          <OverallProgress
            stats={totalStats}
            label={
              <SheetHeader className="gap-0 p-0">
                <SheetTitle className={contentsLabelClass}>Contents</SheetTitle>
                <SheetDescription className="sr-only">
                  Jump to a section of the white paper.
                </SheetDescription>
              </SheetHeader>
            }
          />

          <nav
            aria-label="Sections"
            className="relative flex-1 overflow-y-auto"
          >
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
              <MessageSquare aria-hidden="true" />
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
