import type { ExportIssue } from '@/lib/export/export-issues'

export interface ExportIssueSectionGroup {
  sectionId: string
  sectionLabel: string
  issues: ExportIssue[]
}

export interface GroupedExportIssues {
  errors: ExportIssueSectionGroup[]
  warnings: ExportIssueSectionGroup[]
  errorCount: number
  warningCount: number
}

/**
 * Groups issues by severity, then by section in form order. Sections not in
 * `sectionOrder` (e.g. document-level issues) come last, in first-seen order.
 */
export function groupExportIssues(
  issues: readonly ExportIssue[],
  sectionOrder: readonly { id: string; label: string }[]
): GroupedExportIssues {
  const orderIndex = new Map(
    sectionOrder.map((section, index) => [section.id, index])
  )
  const labelFor = (sectionId: string) =>
    sectionOrder.find((section) => section.id === sectionId)?.label ??
    (sectionId ? sectionId : 'Document')

  const build = (severity: ExportIssue['severity']) => {
    const groups = new Map<string, ExportIssueSectionGroup>()
    for (const issue of issues) {
      if (issue.severity !== severity) continue
      let group = groups.get(issue.sectionId)
      if (!group) {
        group = {
          sectionId: issue.sectionId,
          sectionLabel: labelFor(issue.sectionId),
          issues: [],
        }
        groups.set(issue.sectionId, group)
      }
      group.issues.push(issue)
    }
    const firstSeen = [...groups.keys()]
    return [...groups.values()].sort((a, b) => {
      const ia = orderIndex.get(a.sectionId) ?? sectionOrder.length
      const ib = orderIndex.get(b.sectionId) ?? sectionOrder.length
      if (ia !== ib) return ia - ib
      return firstSeen.indexOf(a.sectionId) - firstSeen.indexOf(b.sectionId)
    })
  }

  return {
    errors: build('error'),
    warnings: build('warning'),
    errorCount: issues.filter((issue) => issue.severity === 'error').length,
    warningCount: issues.filter((issue) => issue.severity === 'warning').length,
  }
}

/** Completion figures for display: floored percentage, complete only when every field is filled. */
export function describeCompletion(stats: { filled: number; total: number }): {
  percentage: number
  isComplete: boolean
} {
  if (stats.total <= 0) return { percentage: 100, isComplete: true }
  const isComplete = stats.filled >= stats.total
  return {
    isComplete,
    percentage: isComplete
      ? 100
      : Math.min(99, Math.floor((stats.filled / stats.total) * 100)),
  }
}
