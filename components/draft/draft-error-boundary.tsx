'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'

import { AlertTriangle, Download, RefreshCw, RotateCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { discardAutosave, loadAutosave } from '@/lib/draft-storage'

import { buildWhitePaperFileName } from './file-names'
import { downloadBlob } from './save-file'

interface DraftErrorBoundaryProps {
  children: ReactNode
  /**
   * Returns the latest draft JSON held in memory, if any. Falls back to the
   * tab's autosave when absent or when it returns null.
   */
  getDraftJson?: () => string | null
  /** Where the fallback is shown: the whole page or just the form area. */
  variant?: 'page' | 'inline'
  /** Token type for "Start a new draft" (defaults to the autosaved one). */
  tokenType?: string
}

interface DraftErrorBoundaryState {
  error: Error | null
  downloadFailed: boolean
}

function readTokenType(json: string | null): string | null {
  if (!json) return null
  try {
    const parsed: unknown = JSON.parse(json)
    if (parsed && typeof parsed === 'object' && 'tokenType' in parsed) {
      const value = (parsed as { tokenType: unknown }).tokenType
      return typeof value === 'string' ? value : null
    }
  } catch {
    // Not JSON.
  }
  return null
}

/**
 * Catches render errors in the draft editor so a crash does not discard the
 * user's work: it offers the in-memory or autosaved draft as a JSON download
 * and a way to reload or start over.
 */
export class DraftErrorBoundary extends Component<
  DraftErrorBoundaryProps,
  DraftErrorBoundaryState
> {
  state: DraftErrorBoundaryState = { error: null, downloadFailed: false }

  static getDerivedStateFromError(
    error: Error
  ): Partial<DraftErrorBoundaryState> {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Draft editor crashed:', error, info.componentStack)
  }

  private getDraftJson(): string | null {
    let json: string | null = null
    try {
      json = this.props.getDraftJson?.() ?? null
    } catch {
      json = null
    }
    return json ?? loadAutosave()?.draftJson ?? null
  }

  private handleDownload = () => {
    const json = this.getDraftJson()
    if (!json) {
      this.setState({ downloadFailed: true })
      return
    }
    let pretty = json
    try {
      pretty = JSON.stringify(JSON.parse(json), null, 2)
    } catch {
      // Keep the raw text.
    }
    downloadBlob(
      new Blob([pretty], { type: 'application/json' }),
      buildWhitePaperFileName({
        tokenType: readTokenType(json) ?? 'draft',
        kind: 'draft',
      })
    )
  }

  private handleStartNew = () => {
    const confirmed = window.confirm(
      'Start a new draft? The autosaved draft in this tab will be deleted. Download it first if you still need it.'
    )
    if (!confirmed) return
    const tokenType =
      this.props.tokenType ?? readTokenType(this.getDraftJson()) ?? 'OTHR'
    discardAutosave()
    // Full reload on purpose: the editor state may be what crashed.
    window.location.replace(`/draft?token=${encodeURIComponent(tokenType)}`)
  }

  private handleRetry = () => {
    this.setState({ error: null, downloadFailed: false })
  }

  render(): ReactNode {
    const { error, downloadFailed } = this.state
    if (!error) return this.props.children
    const inline = this.props.variant === 'inline'

    return (
      <div
        role="alert"
        className={
          inline
            ? 'border-destructive/40 bg-card rounded-xl border p-6 shadow-sm'
            : 'bg-background flex min-h-dvh items-center justify-center p-6'
        }
      >
        <div className="max-w-lg space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              aria-hidden="true"
              className="text-destructive mt-0.5 h-5 w-5 shrink-0"
            />
            <div className="space-y-2">
              <h2 className="text-foreground text-lg font-semibold">
                Something went wrong while showing the form
              </h2>
              <p className="text-muted-foreground text-sm">
                Your latest changes are kept in this tab&apos;s autosave.
                Download them as a JSON draft before you do anything else, then
                reload the page. If the error comes back after reloading, start
                a new draft and load the JSON file you downloaded.
              </p>
              {downloadFailed && (
                <p className="text-destructive text-sm">
                  No autosaved draft was found in this tab, so there is nothing
                  to download.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:pl-8">
            <Button onClick={this.handleDownload}>
              <Download aria-hidden="true" className="h-4 w-4" />
              Download autosaved draft (JSON)
            </Button>
            {inline ? (
              <Button variant="outline" onClick={this.handleRetry}>
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                Try again
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => window.location.reload()}>
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Reload page
            </Button>
            <Button variant="ghost" onClick={this.handleStartNew}>
              Start a new draft
            </Button>
          </div>
        </div>
      </div>
    )
  }
}
