'use client'

import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import {
  Bold,
  Ellipsis,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
  Pencil,
} from 'lucide-react'
import { flushSync } from 'react-dom'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
// When the field is too narrow for the labels next to every formatting button
// (26rem with a mouse, 31.5rem on touch, where the buttons are 44px), the
// toggle shows icons only, as square buttons; the label stays for screen
// readers. The container is the field's wrapper (`@container` below).
const VIEW_BUTTON_CLASS =
  'text-body-xs text-muted-foreground hover:text-foreground h-8 gap-1 border has-[>svg]:px-2.5 pointer-coarse:h-11 not-pointer-coarse:@max-[26rem]:w-8 not-pointer-coarse:@max-[26rem]:has-[>svg]:px-0 pointer-coarse:@max-[31.5rem]:w-11 pointer-coarse:@max-[31.5rem]:has-[>svg]:px-0'
const VIEW_LABEL_CLASS =
  'not-pointer-coarse:@max-[26rem]:sr-only pointer-coarse:@max-[31.5rem]:sr-only'
const VIEW_BUTTON_ON =
  'border-border bg-page text-foreground hover:bg-page shadow-xs'

/**
 * How many formatting buttons fit in the toolbar row next to the view toggle.
 * The rest go into a "More formatting" menu, so the row never wraps. Measured
 * from the rendered button size, so it follows the touch size and text zoom.
 */
function countFittingTools(
  row: HTMLElement,
  toolbar: HTMLElement,
  view: HTMLElement
): number | null {
  const rowStyle = getComputedStyle(row)
  const content =
    row.clientWidth -
    (parseFloat(rowStyle.paddingLeft) || 0) -
    (parseFloat(rowStyle.paddingRight) || 0)
  const button = toolbar.querySelector('button')
  const size = button?.getBoundingClientRect().width ?? 0
  // Not laid out (hidden ancestor, or a test DOM): keep the last count.
  if (content <= 0 || size <= 0) return null
  const gap = parseFloat(getComputedStyle(toolbar).columnGap) || 0
  const rowGap = parseFloat(rowStyle.columnGap) || 0
  // Half a pixel of slack for subpixel widths.
  const available = content - view.getBoundingClientRect().width - rowGap + 0.5
  const slots = Math.floor((available + gap) / (size + gap))
  if (slots >= TOOLBAR_ITEMS.length) return TOOLBAR_ITEMS.length
  // One slot goes to the "More formatting" button.
  return Math.max(0, slots - 1)
}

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
  const [fittingTools, setFittingTools] = useState(TOOLBAR_ITEMS.length)
  const fittingRef = useRef(TOOLBAR_ITEMS.length)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuOpenRef = useRef(false)
  const [moreTipOpen, setMoreTipOpen] = useState(false)
  // Set when the closing menu hands focus back to its button, so that focus
  // does not open the tooltip (it would stay up until focus moves on).
  const suppressMoreTipRef = useRef(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const toolRefs = useRef<(HTMLButtonElement | null)[]>([])
  const moreRef = useRef<HTMLButtonElement>(null)
  // Toolbar index to focus after a resize removed the focused button.
  const refocusRef = useRef<number | null>(null)
  // Set when a "More formatting" item runs, so closing the menu leaves focus
  // in the textarea instead of returning it to the menu button.
  const menuActionRef = useRef(false)

  // Fold the formatting buttons that do not fit into the menu, before paint.
  useLayoutEffect(() => {
    const row = rowRef.current
    const toolbar = toolbarRef.current
    const view = viewRef.current
    if (!row || !toolbar || !view || typeof ResizeObserver === 'undefined') {
      return
    }
    const apply = (count: number) => {
      const total = TOOLBAR_ITEMS.length
      // Keep the roving tab stop, and keyboard focus, on a button that is
      // still there: the menu button moves when the count changes, and goes
      // (with an open menu) when everything fits.
      const focused = document.activeElement
      let tabStop: number | null = null
      let refocus = false
      if (menuOpenRef.current) {
        tabStop = count < total ? count : total - 1
        if (count === total) {
          menuOpenRef.current = false
          setMenuOpen(false)
          refocus = true
        }
      } else if (focused instanceof HTMLElement && toolbar.contains(focused)) {
        if (focused === moreRef.current) {
          tabStop = count < total ? count : total - 1
          refocus = true
        } else {
          const toolIndex = TOOLBAR_ITEMS.findIndex(
            (item) => item.label === focused.getAttribute('aria-label')
          )
          if (toolIndex >= count) {
            tabStop = count
            refocus = true
          }
        }
      }
      if (tabStop !== null) setActiveTool(tabStop)
      refocusRef.current = refocus ? tabStop : null
      fittingRef.current = count
      setFittingTools(count)
    }
    const update = (fromObserver: boolean) => {
      const count = countFittingTools(row, toolbar, view)
      if (count === null || count === fittingRef.current) return
      // Fewer buttons: re-render inside the observer callback, which runs
      // before paint, so a narrowing field never shows a frame of buttons
      // spilling over the view toggle. More buttons: the old set already
      // fits, and a normal update avoids closing an open menu (and its
      // scroll lock) mid-callback, which would trip a ResizeObserver loop.
      if (fromObserver && count < fittingRef.current)
        flushSync(() => apply(count))
      else apply(count)
    }
    update(false)
    // The view toggle changes width at its container query breakpoints and
    // when the web font loads, so it is observed as well as the row.
    const observer = new ResizeObserver(() => update(true))
    observer.observe(row)
    observer.observe(view)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (refocusRef.current === null) return
    toolRefs.current[refocusRef.current]?.focus()
    refocusRef.current = null
  }, [fittingTools])

  const visibleTools = TOOLBAR_ITEMS.slice(0, fittingTools)
  const menuTools = TOOLBAR_ITEMS.slice(fittingTools)
  // Roving tab stop over the visible buttons, then the menu button.
  const lastTool = visibleTools.length + (menuTools.length > 0 ? 1 : 0) - 1
  const currentTool = Math.min(activeTool, lastTool)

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
    // Keys pressed in the "More formatting" menu bubble here through the
    // React tree (the menu is portaled); they belong to the menu.
    if (!event.currentTarget.contains(event.target as Node)) return
    const last = lastTool
    let next: number | null = null
    if (event.key === 'ArrowRight')
      next = currentTool === last ? 0 : currentTool + 1
    else if (event.key === 'ArrowLeft')
      next = currentTool === 0 ? last : currentTool - 1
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
        <div className="@container">
          <div
            ref={rowRef}
            className="border-input bg-tint-weak flex items-center gap-x-0.5 rounded-t-md border border-b-0 p-1"
          >
            <div
              ref={toolbarRef}
              role="toolbar"
              aria-label={`Formatting for ${label}`}
              aria-controls={fieldId}
              onKeyDown={handleToolbarKeyDown}
              className="flex min-w-0 items-center gap-0.5"
            >
              {visibleTools.map((item, index) => {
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
                        tabIndex={index === currentTool ? 0 : -1}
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

              {menuTools.length > 0 && (
                <DropdownMenu
                  open={menuOpen}
                  onOpenChange={(open) => {
                    menuOpenRef.current = open
                    setMenuOpen(open)
                  }}
                >
                  <Tooltip
                    open={moreTipOpen}
                    onOpenChange={(open) => {
                      if (open && suppressMoreTipRef.current) {
                        suppressMoreTipRef.current = false
                        return
                      }
                      setMoreTipOpen(open)
                    }}
                  >
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <Button
                          ref={(el) => {
                            toolRefs.current[visibleTools.length] = el
                            moreRef.current = el
                          }}
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className={TOOL_BUTTON_CLASS}
                          tabIndex={
                            visibleTools.length === currentTool ? 0 : -1
                          }
                          aria-label="More formatting"
                          onFocus={() => setActiveTool(visibleTools.length)}
                        >
                          <Ellipsis aria-hidden="true" className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="top">More formatting</TooltipContent>
                  </Tooltip>
                  <DropdownMenuContent
                    align="start"
                    onCloseAutoFocus={(event) => {
                      if (menuActionRef.current) {
                        menuActionRef.current = false
                        event.preventDefault()
                        return
                      }
                      // Focus goes back to the menu button; keep its tooltip
                      // closed for that focus only.
                      suppressMoreTipRef.current = true
                      requestAnimationFrame(() => {
                        suppressMoreTipRef.current = false
                      })
                    }}
                  >
                    {menuTools.map((item) => (
                      <DropdownMenuItem
                        key={item.label}
                        aria-keyshortcuts={
                          item.shortcut
                            ? `Control+${item.shortcut} Meta+${item.shortcut}`
                            : undefined
                        }
                        onSelect={() => {
                          menuActionRef.current = true
                          applyAction(item.action)
                        }}
                      >
                        <item.icon aria-hidden="true" />
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <div
              ref={viewRef}
              role="group"
              aria-label={`Editor view for ${label}`}
              className="ml-auto flex shrink-0 items-center gap-0.5"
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
                <span className={VIEW_LABEL_CLASS}>Write</span>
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
                <span className={VIEW_LABEL_CLASS}>Preview</span>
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
