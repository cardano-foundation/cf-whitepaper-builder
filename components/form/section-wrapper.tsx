'use client'

import { type ReactNode, useId } from 'react'

import { ChevronDown, ChevronUp } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { StatusPill } from '@/components/ui/status-dot'
import { useWhitepaper } from '@/lib/context/whitepaper-context'
import { getNavigationSections } from '@/lib/token-config'
import type { NavigationSectionId } from '@/lib/types/token'
import { cn } from '@/lib/utils'

import { completionText, completionTone } from './section-status'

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
  const tone = completionTone(stats)
  const statusText = completionText(stats)

  return (
    <section
      id={`section-${sectionId}`}
      aria-labelledby={headingId}
      className="border-border bg-card scroll-mt-4 rounded-xl border"
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between gap-4 rounded-t-xl p-4 md:px-6',
          isExpanded ? 'border-border border-b' : 'rounded-b-xl',
          onToggle &&
            'hover:bg-tint-weak ease-site cursor-pointer transition-colors duration-(--site-duration-fast)'
        )}
        onClick={onToggle}
      >
        <div className="min-w-0 flex-1">
          {/* Focus target for table-of-contents jumps */}
          <h2
            id={headingId}
            tabIndex={-1}
            data-section-heading=""
            className="text-h5 text-card-foreground rounded-sm"
          >
            {section.label}
          </h2>
          <p className="text-body-sm text-muted-foreground mt-0.5">
            {section.description}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress indicator: bar plus a status pill whose dot carries
              the tone and whose label carries the count. */}
          <div className="flex items-center gap-3">
            <div className="hidden w-24 sm:block">
              <Progress
                value={stats.percentage}
                aria-label={`${section.label} completion`}
                getValueLabel={() => statusText}
                indicatorClassName={
                  tone === 'success' ? 'bg-status-dot-success' : undefined
                }
              />
            </div>
            <StatusPill
              tone={tone}
              size="sm"
              aria-hidden="true"
              className="tabular-nums"
            >
              {stats.filled}/{stats.total}
            </StatusPill>
            <span className="sr-only sm:hidden">{statusText}</span>
          </div>

          {/* Toggle button */}
          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              aria-expanded={isExpanded}
              aria-controls={contentId}
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${section.label}`}
              onClick={(event) => {
                event.stopPropagation()
                onToggle()
              }}
            >
              {isExpanded ? (
                <ChevronUp aria-hidden="true" />
              ) : (
                <ChevronDown aria-hidden="true" />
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
      <h3 className="text-body text-foreground font-normal">{title}</h3>
      <div className="border-border bg-page space-y-4 rounded-lg border p-4">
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
