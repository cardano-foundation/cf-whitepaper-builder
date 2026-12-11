'use client'

import {
  AlertCircle,
  Check,
  Download,
  FolderOpen,
  Home,
  Menu,
  Save,
} from 'lucide-react'

import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { StatusDot } from '@/components/ui/status-dot'
import { Tag } from '@/components/ui/tag'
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

// Where a toolbar button shows only its icon, its tooltip carries the label:
// `mobile` below sm; `compact` also from md to xl, where the sidebar leaves
// the header too narrow for the Load / Save labels.
const ICON_ONLY_TOOLTIP_CLASS = {
  mobile: 'sm:hidden',
  compact: 'sm:max-md:hidden xl:hidden',
} as const

// Visible label for the `compact` buttons (ranges do not overlap, so the
// sr-only / not-sr-only order does not matter).
const COMPACT_LABEL_CLASS = 'sr-only sm:max-md:not-sr-only xl:not-sr-only'

function IconTooltip({
  label,
  children,
  iconOnly,
}: {
  label: string
  children: React.ReactNode
  iconOnly?: keyof typeof ICON_ONLY_TOOLTIP_CLASS
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        className={iconOnly ? ICON_ONLY_TOOLTIP_CLASS[iconOnly] : undefined}
      >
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
    <header className="border-border bg-page @container flex min-h-[69px] items-center justify-between gap-2 border-b px-3 py-2 md:px-6">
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
            <Menu aria-hidden="true" className="size-5" />
          </Button>

          <IconTooltip label="Back to home">
            <Button
              variant="ghost"
              size="icon"
              onClick={onHome}
              aria-label="Back to home"
              className="text-muted-foreground hover:text-foreground"
            >
              <Home aria-hidden="true" className="size-5" />
            </Button>
          </IconTooltip>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              {/* One line, shown once the header (a size container) has room
                  for it beside the toolbar; narrower headers keep it for
                  screen readers only instead of wrapping it into a tall
                  header or pushing the tag over the toolbar. */}
              <h1 className="text-h5 text-foreground sr-only md:@min-[40rem]:not-sr-only">
                {/* not-sr-only resets white-space, so nowrap sits here. */}
                <span className="whitespace-nowrap">
                  MiCA White Paper Draft
                </span>
              </h1>
              <Tag
                variant="outline"
                size="sm"
                className="shrink-0 max-sm:px-2"
                title={tokenMeta.description}
              >
                <span className="sr-only">Token type: </span>
                {/* Full name only once the header itself is wide enough
                    (container query): the sidebar and the labelled toolbar
                    leave too little room below that. */}
                <span className="hidden @min-[60rem]:inline">
                  {tokenType} — {tokenMeta.name}
                </span>
                <span className="@min-[60rem]:hidden">
                  {tokenType}
                  <span className="sr-only"> — {tokenMeta.name}</span>
                </span>
              </Tag>
              {beta && (
                <IconTooltip label="This template is still being completed. Review and validate the export carefully before filing.">
                  {/* DS Tag / Status: warning dot, primary-text label. */}
                  <Badge tabIndex={0} className="shrink-0" variant="outline">
                    <StatusDot tone="warning" />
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
            <p className="text-body-xs text-muted-foreground hidden truncate sm:block">
              {documentName || 'Untitled'} &middot; {completion.percentage}%
              complete
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span role="status" aria-live="polite" className="flex items-center">
            {(saveStatus === 'saved' || saveStatus === 'downloaded') && (
              <span className="text-body-sm text-foreground flex items-center gap-1.5">
                <Check
                  aria-hidden="true"
                  className="text-status-dot-success size-4"
                  strokeWidth={2.5}
                />
                <span className="sr-only sm:not-sr-only">
                  {saveStatus === 'saved' ? 'Saved' : 'Downloaded'}
                </span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-body-sm text-foreground flex items-center gap-1.5">
                <AlertCircle
                  aria-hidden="true"
                  className="text-destructive size-4"
                />
                Not saved
              </span>
            )}
          </span>

          <ThemeToggle />

          <IconTooltip label="Load draft" iconOnly="compact">
            <Button variant="outline" size="sm" onClick={onLoadDraft}>
              <FolderOpen aria-hidden="true" />
              <span className={COMPACT_LABEL_CLASS}>Load Draft</span>
            </Button>
          </IconTooltip>

          <IconTooltip label="Save draft" iconOnly="compact">
            <Button
              variant="outline"
              size="sm"
              onClick={onSaveDraft}
              disabled={saveStatus === 'saving'}
            >
              <Save aria-hidden="true" />
              <span className={COMPACT_LABEL_CLASS}>
                {saveStatus === 'saving' ? 'Saving…' : 'Save Draft'}
              </span>
            </Button>
          </IconTooltip>

          <IconTooltip label="Export" iconOnly="mobile">
            <Button size="sm" onClick={onExport} data-focus-fallback="export">
              <Download aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Export</span>
            </Button>
          </IconTooltip>
        </div>
      </TooltipProvider>
    </header>
  )
}
