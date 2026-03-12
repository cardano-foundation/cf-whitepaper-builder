'use client'

import { useCallback, useRef, useState } from 'react'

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
import { markdownToHtml } from '@/lib/markdown'
import { cn } from '@/lib/utils'

import { FormField } from './form-field'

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

type ToolbarAction =
  | { type: 'wrap'; before: string; after: string }
  | { type: 'line-prefix'; prefix: string }
  | { type: 'link' }

const TOOLBAR_ITEMS: { icon: typeof Bold; label: string; action: ToolbarAction }[] = [
  { icon: Bold, label: 'Bold', action: { type: 'wrap', before: '**', after: '**' } },
  { icon: Italic, label: 'Italic', action: { type: 'wrap', before: '_', after: '_' } },
  { icon: Heading2, label: 'Heading 2', action: { type: 'line-prefix', prefix: '## ' } },
  { icon: Heading3, label: 'Heading 3', action: { type: 'line-prefix', prefix: '### ' } },
  { icon: List, label: 'Bullet list', action: { type: 'line-prefix', prefix: '- ' } },
  { icon: ListOrdered, label: 'Numbered list', action: { type: 'line-prefix', prefix: '1. ' } },
  { icon: Link, label: 'Link', action: { type: 'link' } },
]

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
  const [preview, setPreview] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const applyAction = useCallback(
    (action: ToolbarAction) => {
      const ta = textareaRef.current
      if (!ta) return

      const start = ta.selectionStart
      const end = ta.selectionEnd
      const text = value

      let newText: string
      let cursorPos: number

      if (action.type === 'wrap') {
        const selected = text.slice(start, end)
        newText =
          text.slice(0, start) +
          action.before +
          (selected || 'text') +
          action.after +
          text.slice(end)
        cursorPos = selected
          ? end + action.before.length + action.after.length
          : start + action.before.length + 'text'.length
      } else if (action.type === 'line-prefix') {
        // Find start of current line
        const lineStart = text.lastIndexOf('\n', start - 1) + 1
        newText = text.slice(0, lineStart) + action.prefix + text.slice(lineStart)
        cursorPos = start + action.prefix.length
      } else {
        // link
        const selected = text.slice(start, end)
        const linkText = selected || 'link text'
        const insert = `[${linkText}](url)`
        newText = text.slice(0, start) + insert + text.slice(end)
        cursorPos = start + linkText.length + 3 // position at 'url'
      }

      onChange(newText)
      requestAnimationFrame(() => {
        ta.focus()
        ta.setSelectionRange(cursorPos, cursorPos)
      })
    },
    [value, onChange]
  )

  return (
    <FormField
      label={label}
      fieldId={fieldId}
      required={required}
      hint={hint}
      error={error}
      isFilled={!!value && value.trim() !== ''}
      className={className}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 rounded-t-md border border-b-0 border-input bg-muted/50 px-1 py-0.5">
        {TOOLBAR_ITEMS.map((item) => (
          <Button
            key={item.label}
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (preview) setPreview(false)
              applyAction(item.action)
            }}
            title={item.label}
          >
            <item.icon className="h-3.5 w-3.5" />
          </Button>
        ))}
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            'h-7 gap-1 px-2 text-xs',
            preview
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
          onClick={() => setPreview(!preview)}
          title={preview ? 'Edit' : 'Preview'}
        >
          {preview ? (
            <>
              <Pencil className="h-3 w-3" />
              Edit
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" />
              Preview
            </>
          )}
        </Button>
      </div>

      {preview ? (
        <div
          className="markdown-preview min-h-16 rounded-b-md border border-input bg-transparent px-3 py-2 text-base md:text-sm"
          style={{ minHeight: `${rows * 1.5 + 1}rem` }}
          dangerouslySetInnerHTML={{ __html: markdownToHtml(value || '') }}
        />
      ) : (
        <Textarea
          ref={textareaRef}
          id={fieldId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="rounded-t-none"
        />
      )}
    </FormField>
  )
}
