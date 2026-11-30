/**
 * Text transformations behind the MarkdownField toolbar. Pure functions.
 */

export type MarkdownAction =
  | { type: 'wrap'; before: string; after: string; placeholder: string }
  | { type: 'line-prefix'; prefix: string; numbered?: boolean }
  | { type: 'link' }

export interface MarkdownEditResult {
  text: string
  /** Selection to restore in the textarea after the edit. */
  selectionStart: number
  selectionEnd: number
}

export function applyMarkdownAction(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  action: MarkdownAction
): MarkdownEditResult {
  const start = Math.max(0, Math.min(selectionStart, selectionEnd, text.length))
  const end = Math.min(text.length, Math.max(selectionStart, selectionEnd))
  const selected = text.slice(start, end)

  if (action.type === 'wrap') {
    const inner = selected || action.placeholder
    const innerStart = start + action.before.length
    return {
      text:
        text.slice(0, start) +
        action.before +
        inner +
        action.after +
        text.slice(end),
      // Keep the wrapped text selected so the user can type over a
      // placeholder or keep working on the selection.
      selectionStart: innerStart,
      selectionEnd: innerStart + inner.length,
    }
  }

  if (action.type === 'line-prefix') {
    const lineStart = text.lastIndexOf('\n', start - 1) + 1
    // A selection ending right after a newline does not include the next line.
    const effectiveEnd = end > start && text[end - 1] === '\n' ? end - 1 : end
    const nextBreak = text.indexOf('\n', effectiveEnd)
    const lineEnd = nextBreak === -1 ? text.length : nextBreak
    const lines = text.slice(lineStart, lineEnd).split('\n')
    const prefixed = lines.map((line, index) =>
      action.numbered ? `${index + 1}. ${line}` : `${action.prefix}${line}`
    )
    const block = prefixed.join('\n')
    const added = block.length - (lineEnd - lineStart)

    if (lines.length === 1) {
      const firstPrefixLength = prefixed[0].length - lines[0].length
      return {
        text: text.slice(0, lineStart) + block + text.slice(lineEnd),
        selectionStart: start + firstPrefixLength,
        selectionEnd: end + firstPrefixLength,
      }
    }
    return {
      text: text.slice(0, lineStart) + block + text.slice(lineEnd),
      selectionStart: lineStart,
      selectionEnd: lineEnd + added,
    }
  }

  // Link: [selected or "link text"](url), with "url" selected.
  const linkText = selected || 'link text'
  const insert = `[${linkText}](url)`
  const urlStart = start + linkText.length + 3
  return {
    text: text.slice(0, start) + insert + text.slice(end),
    selectionStart: urlStart,
    selectionEnd: urlStart + 'url'.length,
  }
}
