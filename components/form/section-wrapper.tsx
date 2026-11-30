'use client'

import { type ReactNode, useId } from 'react'

import { ChevronDown, ChevronUp } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { getNavigationSections } from '@/lib/token-config'
import type { NavigationSectionId } from '@/lib/types/token'
import { cn } from '@/lib/utils'

interface SectionWrapperProps {
  sectionId: NavigationSectionId
  children: ReactNode
  isExpanded?: boolean
  onToggle?: () => void
}

export function SectionWrapper({
  sectionId,
  children,
  isExpanded = true,
  onToggle,
}: SectionWrapperProps) {
  const { data, getSectionStats } = useWhitepaper()
  const contentId = useId()
  const stats = getSectionStats(sectionId)
  const section = getNavigationSections(data.tokenType).find(
    (candidate) => candidate.id === sectionId
  )

  if (!section) return null

  const headingId = `section-${sectionId}-heading`
  const isComplete = stats.filled >= stats.total
  const statusText = `${stats.filled} of ${stats.total} required fields completed`

  return (
    <section
      id={`section-${sectionId}`}
      aria-labelledby={headingId}
      className="border-border bg-card scroll-mt-4 rounded-xl border shadow-sm"
    >
      {/* Header */}
      <div
        className={cn(
          'border-border flex items-center justify-between border-b p-4',
          onToggle && 'hover:bg-muted/50 cursor-pointer'
        )}
        onClick={onToggle}
      >
        <div className="min-w-0 flex-1">
          {/* Focus target for table-of-contents jumps */}
          <h2
            id={headingId}
            tabIndex={-1}
            data-section-heading=""
            className="text-card-foreground focus-visible:ring-ring rounded-sm text-lg font-semibold focus:outline-none focus-visible:ring-2"
          >
            {section.label}
          </h2>
          <p className="text-muted-foreground text-sm">{section.description}</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Progress indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden w-24 sm:block">
              <Progress
                value={stats.percentage}
                className="h-2"
                aria-label={`${section.label} completion`}
                getValueLabel={() => statusText}
              />
            </div>
            <span
              aria-hidden="true"
              className={cn(
                'text-sm font-medium tabular-nums',
                isComplete
                  ? 'text-green-700 dark:text-green-400'
                  : stats.filled === 0
                    ? 'text-muted-foreground'
                    : 'text-amber-700 dark:text-amber-400'
              )}
            >
              {stats.filled}/{stats.total}
            </span>
            <span className="sr-only sm:hidden">{statusText}</span>
          </div>

          {/* Toggle button */}
          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground h-8 w-8"
              aria-expanded={isExpanded}
              aria-controls={contentId}
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${section.label}`}
              onClick={(event) => {
                event.stopPropagation()
                onToggle()
              }}
            >
              {isExpanded ? (
                <ChevronUp aria-hidden="true" className="h-4 w-4" />
              ) : (
                <ChevronDown aria-hidden="true" className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div id={contentId} className="space-y-6 p-4 md:p-6">
          {children}
        </div>
      )}
    </section>
  )
}

// Subsection for grouping related fields
interface SubsectionProps {
  title: string
  children: ReactNode
  className?: string
}

export function Subsection({ title, children, className }: SubsectionProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-foreground text-sm font-medium">{title}</h3>
      <div className="border-border bg-muted/5 dark:bg-muted/20 space-y-4 rounded-lg border p-4">
        {children}
      </div>
    </div>
  )
}

// Grid layout for fields
interface FieldGridProps {
  children: ReactNode
  columns?: 1 | 2 | 3
  className?: string
}

export function FieldGrid({
  children,
  columns = 2,
  className,
}: FieldGridProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 1 && 'grid-cols-1',
        columns === 2 && 'grid-cols-1 md:grid-cols-2',
        columns === 3 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
        className
      )}
    >
      {children}
    </div>
  )
}
