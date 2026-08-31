'use client'

import { type ReactNode } from 'react'

import { ChevronDown, ChevronUp } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  type SectionStats,
  useWhitepaper,
} from '@/lib/context/whitepaper-context'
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
  const stats = getSectionStats(sectionId)
  const section = getNavigationSections(data.tokenType).find(
    (candidate) => candidate.id === sectionId
  )

  if (!section) return null

  return (
    <section
      id={`section-${sectionId}`}
      className="border-border bg-card scroll-mt-20 rounded-xl border shadow-sm"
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
          <h2 className="text-card-foreground text-lg font-semibold">
            {section.label}
          </h2>
          <p className="text-muted-foreground text-sm">{section.description}</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Progress indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden w-24 sm:block">
              <Progress value={stats.percentage} className="h-2" />
            </div>
            <span
              className={cn(
                'text-sm font-medium tabular-nums',
                stats.percentage === 0
                  ? 'text-muted-foreground'
                  : stats.percentage === 100
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-amber-600 dark:text-amber-400'
              )}
            >
              {stats.filled}/{stats.total}
            </span>
          </div>

          {/* Toggle button */}
          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground h-8 w-8"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {isExpanded && <div className="space-y-6 p-4 md:p-6">{children}</div>}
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
