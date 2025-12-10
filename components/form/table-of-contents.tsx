'use client'

import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  CircleCheck,
  FileText,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useWhitepaper, type SectionStats } from '@/lib/context/whitepaper-context'
import { SECTIONS, type SectionId } from '@/lib/types/whitepaper'

interface TableOfContentsProps {
  activeSection: SectionId
  onSectionClick: (sectionId: SectionId) => void
}

function getStatusIcon(stats: SectionStats) {
  if (stats.percentage === 0) {
    return <Circle className="h-4 w-4 text-zinc-600" />
  }
  if (stats.percentage === 100) {
    return <CircleCheck className="h-4 w-4 text-emerald-500" />
  }
  return <CircleDot className="h-4 w-4 text-amber-500" />
}

function getStatusColor(stats: SectionStats) {
  if (stats.percentage === 0) return 'text-zinc-500'
  if (stats.percentage === 100) return 'text-emerald-500'
  return 'text-amber-500'
}

export function TableOfContents({
  activeSection,
  onSectionClick,
}: TableOfContentsProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { getSectionStats, getTotalStats } = useWhitepaper()
  const totalStats = getTotalStats()

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className={cn(
          'relative flex h-full flex-shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-80'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 p-4">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-500" />
              <span className="font-semibold text-white">Contents</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'h-8 w-8 text-zinc-400 hover:text-white',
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
          <div className="border-b border-zinc-800 p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-zinc-400">Overall Progress</span>
              <span className="font-medium text-white">
                {totalStats.percentage}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-500"
                style={{ width: `${totalStats.percentage}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              {totalStats.filled} of {totalStats.total} fields completed
            </p>
          </div>
        )}

        {/* Sections list */}
        <div className="flex-1 overflow-y-auto">
          <div className={cn('space-y-1 p-2', isCollapsed && 'px-2')}>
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
                            ? 'bg-cyan-500/10 text-cyan-400'
                            : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                        )}
                      >
                        {getStatusIcon(stats)}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      className="border-zinc-800 bg-zinc-900"
                    >
                      <div className="text-sm">
                        <p className="font-medium text-white">
                          {section.shortLabel}
                        </p>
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
                      ? 'bg-cyan-500/10 text-cyan-400'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                  )}
                >
                  <div className="flex items-center justify-center">
                    {getStatusIcon(stats)}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'truncate text-sm font-medium',
                        isActive ? 'text-white' : ''
                      )}
                    >
                      {section.shortLabel}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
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
        {!isCollapsed && (
          <>
            <Separator className="bg-zinc-800" />
            <div className="p-4">
              <p className="text-xs text-zinc-500">
                Fill in all sections to generate a complete MiCA-compliant white
                paper.
              </p>
            </div>
          </>
        )}
      </div>
    </TooltipProvider>
  )
}

