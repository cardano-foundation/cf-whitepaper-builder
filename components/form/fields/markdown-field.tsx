'use client'

import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useRef,
  useState,
} from 'react'

import {
  Bold,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
  Pencil,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { exceedsMarkdownLimits, markdownToHtml } from '@/lib/markdown'
import { cn } from '@/lib/utils'

import { FormField } from './form-field'
import { type MarkdownAction, applyMarkdownAction } from './markdown-actions'

interface MarkdownFieldProps {
  label: string
  fieldId: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  error?: string
  placeholder?: string
  rows?: number
  className?: string
}

interface ToolbarItem {
  icon: typeof Bold
  label: string
  /** Shortcut letter used with Ctrl (Windows/Linux) or Cmd (macOS). */
  shortcut?: string
  action: MarkdownAction
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  {
    icon: Bold,
    label: 'Bold',
    shortcut: 'B',
    action: { type: 'wrap', before: '**', after: '**', placeholder: 'text' },
  },
  {
    icon: Italic,
    label: 'Italic',
    shortcut: 'I',
    action: { type: 'wrap', before: '_', after: '_', placeholder: 'text' },
  },
  {
    icon: Heading2,
    label: 'Heading 2',
    action: { type: 'line-prefix', prefix: '## ' },
  },
  {
    icon: Heading3,
    label: 'Heading 3',
    action: { type: 'line-prefix', prefix: '### ' },
  },
  {
    icon: List,
    label: 'Bullet list',
    action: { type: 'line-prefix', prefix: '- ' },
  },
  {
    icon: ListOrdered,
    label: 'Numbered list',
    action: { type: 'line-prefix', prefix: '1. ', numbered: true },
  },
  { icon: Link, label: 'Link', shortcut: 'K', action: { type: 'link' } },
]

const SHORTCUTS = new Map<string, MarkdownAction>(
  TOOLBAR_ITEMS.flatMap((item) =>
    item.shortcut ? [[item.shortcut.toLowerCase(), item.action] as const] : []
  )
)

// Toolbar buttons: 32px on fine pointers, 44px on touch screens.
const TOOL_BUTTON_CLASS =
  'text-muted-foreground hover:text-foreground size-8 p-0 pointer-coarse:size-11'

// Write / Preview segmented toggle. The pressed button is raised onto the
// page surface with a hairline and shadow and primary text, not colour alone.
const VIEW_BUTTON_CLASS =
  'text-body-xs text-muted-foreground hover:text-foreground h-8 gap-1 border px-3 has-[>svg]:px-2.5 pointer-coarse:h-11'
const VIEW_BUTTON_ON =
  'border-border bg-page text-foreground hover:bg-page shadow-xs'

function openPreviewLinkInNewTab(event: MouseEvent<HTMLElement>) {
  if (!(event.target instanceof Element)) return
  const anchor = event.target.closest('a')
  if (!anchor || !anchor.href) return
  event.preventDefault()
  window.open(anchor.href, '_blank', 'noopener,noreferrer')
}

export function MarkdownField({
  label,
  fieldId,
  value,
  onChange,
  required = false,
  hint,
  error,
  placeholder,
  rows = 4,
  className,
}: MarkdownFieldProps) {
  const text = value ?? ''
  const [preview, setPreview] = useState(false)
  const [activeTool, setActiveTool] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const toolRefs = useRef<(HTMLButtonElement | null)[]>([])

  const applyAction = useCallback(
    (action: MarkdownAction) => {
      const ta = textareaRef.current
      if (!ta) return
      // The textarea stays mounted (hidden) during preview, so its last
      // selection is still available here.
      const result = applyMarkdownAction(
        text,
        ta.selectionStart,
        ta.selectionEnd,
        action
      )
      setPreview(false)
      onChange(result.text)
      requestAnimationFrame(() => {
        ta.focus()
        ta.setSelectionRange(result.selectionStart, result.selectionEnd)
      })
    },
    [text, onChange]
  )

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
      return
    }
    const action = SHORTCUTS.get(event.key.toLowerCase())
    if (action) {
      event.preventDefault()
      applyAction(action)
    }
  }

  // Toolbar pattern: one tab stop, arrow keys move between buttons.
  const handleToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = TOOLBAR_ITEMS.length - 1
    let next: number | null = null
    if (event.key === 'ArrowRight')
      next = activeTool === last ? 0 : activeTool + 1
    else if (event.key === 'ArrowLeft')
      next = activeTool === 0 ? last : activeTool - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    setActiveTool(next)
    toolRefs.current[next]?.focus()
  }

  const previewId = `${fieldId}-preview`
  const previewHtml = preview ? markdownToHtml(text) : ''
  const formattingDropped = preview && exceedsMarkdownLimits(text)

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={text.trim() !== '' && !error}
      className={className}
    >
      {(control) => (
        <div>
          <div className="border-input bg-tint-weak flex flex-wrap items-center gap-x-0.5 gap-y-1 rounded-t-md border border-b-0 p-1">
            <div
              role="toolbar"
              aria-label={`Formatting for ${label}`}
              aria-controls={fieldId}
              onKeyDown={handleToolbarKeyDown}
              className="flex flex-wrap items-center gap-0.5"
            >
              {TOOLBAR_ITEMS.map((item, index) => {
                const tip = item.shortcut
                  ? `${item.label} (Ctrl or Cmd + ${item.shortcut})`
                  : item.label
                return (
                  <Tooltip key={item.label}>
                    <TooltipTrigger asChild>
                      <Button
                        ref={(el) => {
                          toolRefs.current[index] = el
                        }}
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className={TOOL_BUTTON_CLASS}
                        tabIndex={index === activeTool ? 0 : -1}
                        aria-label={item.label}
                        aria-keyshortcuts={
                          item.shortcut
                            ? `Control+${item.shortcut} Meta+${item.shortcut}`
                            : undefined
                        }
                        onFocus={() => setActiveTool(index)}
                        // Keep the textarea selection when clicking a button.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => applyAction(item.action)}
                      >
                        <item.icon aria-hidden="true" className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      {tip}
                      {preview ? ' - returns to editing' : ''}
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>

            <div
              role="group"
              aria-label={`Editor view for ${label}`}
              className="ml-auto flex items-center gap-0.5"
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={!preview}
                className={cn(VIEW_BUTTON_CLASS, !preview && VIEW_BUTTON_ON)}
                onClick={() => {
                  setPreview(false)
                  requestAnimationFrame(() => textareaRef.current?.focus())
                }}
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                Write
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={preview}
                aria-controls={previewId}
                className={cn(VIEW_BUTTON_CLASS, preview && VIEW_BUTTON_ON)}
                onClick={() => setPreview(true)}
              >
                <Eye aria-hidden="true" className="size-3.5" />
                Preview
              </Button>
            </div>
          </div>

          {preview && (
            <div
              id={previewId}
              role="region"
              aria-label={`Preview of ${label}`}
              className="markdown-preview border-input bg-page text-foreground rounded-b-md border px-3 py-2 text-base font-normal break-words"
              style={{ minHeight: `${rows * 1.5 + 1}rem` }}
            >
              {formattingDropped && (
                <p className="text-body-xs text-muted-foreground mb-2">
                  Formatting is not shown because this text is too long or
                  complex; it will be exported as plain text.
                </p>
              )}
              {text.trim() === '' ? (
                <p className="text-muted-foreground">Nothing to preview yet.</p>
              ) : (
                // Links in the preview open in a new tab so the editor is not
                // left; the exported XHTML cannot carry target="_blank".
                // Enter on a focused link fires the same click event.
                <div
                  onClick={openPreviewLinkInNewTab}
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
            </div>
          )}

          {/* Stays mounted during preview so the label keeps its target and
              toolbar actions can use the last selection. */}
          <Textarea
            {...control}
            ref={textareaRef}
            hidden={preview}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder={placeholder}
            rows={rows}
            className="rounded-t-none"
          />
        </div>
      )}
    </FormField>
  )
}
