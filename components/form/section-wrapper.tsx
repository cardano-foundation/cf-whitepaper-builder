'use client'

import { type ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import {
  useWhitepaper,
  type SectionStats,
} from '@/lib/context/whitepaper-context'
import type { SectionId } from '@/lib/types/whitepaper'
import { SECTIONS } from '@/lib/types/whitepaper'

interface SectionWrapperProps {
  sectionId: SectionId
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
  const { getSectionStats } = useWhitepaper()
  const stats = getSectionStats(sectionId)
  const section = SECTIONS.find((s) => s.id === sectionId)

  if (!section) return null

  return (
    <section
      id={`section-${sectionId}`}
      className="scroll-mt-20 rounded-xl border border-border bg-card shadow-sm"
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between border-b border-border p-4',
          onToggle && 'cursor-pointer hover:bg-muted/50'
        )}
        onClick={onToggle}
      >
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-card-foreground">
            {section.label}
          </h2>
          <p className="text-sm text-muted-foreground">{section.description}</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Progress indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block w-24">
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
              className="h-8 w-8 text-muted-foreground"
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
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      <div className="space-y-4 rounded-lg border border-border bg-muted/5 dark:bg-muted/20 p-4">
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
