import type { StatusTone } from '@/components/ui/status-dot'

/** Required-field counts of a section (or of the whole draft). */
export interface CompletionCounts {
  filled: number
  total: number
}

/** Status tone of a section's completion, for StatusDot / StatusPill. */
export type CompletionTone = Extract<
  StatusTone,
  'success' | 'warning' | 'neutral'
>

/**
 * Complete (nothing left to fill, including sections with no required
 * fields) is success, started is warning, not started is neutral.
 */
export function completionTone({
  filled,
  total,
}: CompletionCounts): CompletionTone {
  if (filled >= total) return 'success'
  if (filled === 0) return 'neutral'
  return 'warning'
}

/** Spoken / written completion, e.g. "3 of 18 required fields completed". */
export function completionText({ filled, total }: CompletionCounts): string {
  return `${filled} of ${total} required fields completed`
}
