'use client'

import { Check, Download, FolderOpen, Home, Menu, Save } from 'lucide-react'

import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { getTokenTypeMeta, isBetaTokenType } from '@/lib/token-types'
import type { TokenType } from '@/lib/types/token'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'downloaded' | 'error'

export interface DraftHeaderProps {
  tokenType: TokenType
  documentName: string
  completion: { percentage: number; filled: number; total: number }
  saveStatus: SaveStatus
  isMobileNavOpen: boolean
  onOpenMobileNav: () => void
  onHome: () => void
  onLoadDraft: () => void
  onSaveDraft: () => void
  onExport: () => void
}

function IconTooltip({
  label,
  children,
  mobileOnly = false,
}: {
  label: string
  children: React.ReactNode
  mobileOnly?: boolean
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className={mobileOnly ? 'sm:hidden' : undefined}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export function DraftHeader({
  tokenType,
  documentName,
  completion,
  saveStatus,
  isMobileNavOpen,
  onOpenMobileNav,
  onHome,
  onLoadDraft,
  onSaveDraft,
  onExport,
}: DraftHeaderProps) {
  const tokenMeta = getTokenTypeMeta(tokenType)
  const beta = isBetaTokenType(tokenType)

  return (
    <header className="border-border bg-card flex items-center justify-between gap-2 border-b px-3 py-3 md:px-6">
      <TooltipProvider>
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileNav}
            data-focus-fallback="contents"
            aria-label="Open contents"
            aria-haspopup="dialog"
            aria-expanded={isMobileNavOpen}
            className="text-muted-foreground hover:text-foreground md:hidden"
          >
            <Menu aria-hidden="true" className="h-5 w-5" />
          </Button>

          <IconTooltip label="Back to home">
            <Button
              variant="ghost"
              size="icon"
              onClick={onHome}
              aria-label="Back to home"
              className="text-muted-foreground hover:text-foreground"
            >
              <Home aria-hidden="true" className="h-5 w-5" />
            </Button>
          </IconTooltip>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="text-foreground sr-only text-lg font-semibold sm:not-sr-only">
                MiCA White Paper Draft
              </h1>
              <span
                className="border-primary/30 bg-primary/10 text-primary shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-medium sm:px-2"
                title={tokenMeta.description}
              >
                <span className="sr-only">Token type: </span>
                <span className="hidden lg:inline">
                  {tokenType} — {tokenMeta.name}
                </span>
                <span className="lg:hidden">
                  {tokenType}
                  <span className="sr-only"> — {tokenMeta.name}</span>
                </span>
              </span>
              {beta && (
                <IconTooltip label="This template is still being completed. Review and validate the export carefully before filing.">
                  <Badge
                    tabIndex={0}
                    className="shrink-0 border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    variant="outline"
                  >
                    Beta
                    <span className="sr-only">
                      {' '}
                      template: still being completed. Review and validate the
                      export carefully before filing.
                    </span>
                  </Badge>
                </IconTooltip>
              )}
            </div>
            <p className="text-muted-foreground hidden truncate text-xs sm:block">
              {documentName || 'Untitled'} &middot; {completion.percentage}%
              complete
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span role="status" aria-live="polite" className="flex items-center">
            {(saveStatus === 'saved' || saveStatus === 'downloaded') && (
              <span className="flex items-center gap-1 text-sm text-green-700 dark:text-green-400">
                <Check aria-hidden="true" className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">
                  {saveStatus === 'saved' ? 'Saved' : 'Downloaded'}
                </span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-destructive text-sm">Not saved</span>
            )}
          </span>

          <ThemeToggle />

          <IconTooltip label="Load draft" mobileOnly>
            <Button variant="outline" size="sm" onClick={onLoadDraft}>
              <FolderOpen aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Load Draft</span>
            </Button>
          </IconTooltip>

          <IconTooltip label="Save draft" mobileOnly>
            <Button
              variant="outline"
              size="sm"
              onClick={onSaveDraft}
              disabled={saveStatus === 'saving'}
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">
                {saveStatus === 'saving' ? 'Saving…' : 'Save Draft'}
              </span>
            </Button>
          </IconTooltip>

          <IconTooltip label="Export" mobileOnly>
            <Button size="sm" onClick={onExport} data-focus-fallback="export">
              <Download aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Export</span>
            </Button>
          </IconTooltip>
        </div>
      </TooltipProvider>
    </header>
  )
}
