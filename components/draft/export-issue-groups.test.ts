import { describe, expect, it } from 'vitest'

import type { ExportIssue } from '@/lib/export/export-issues'

import { describeCompletion, groupExportIssues } from './export-issue-groups'

const issue = (
  sectionId: string,
  severity: ExportIssue['severity'],
  code = ''
): ExportIssue => ({
  code,
  label: `Field ${code}`,
  severity,
  message: 'Required',
  sectionId,
})

const order = [
  { id: 'generalInfo', label: 'General Information' },
  { id: 'partA', label: 'Part A' },
  { id: 'partB', label: 'Part B' },
]

describe('groupExportIssues', () => {
  it('splits by severity and orders sections like the form', () => {
    const grouped = groupExportIssues(
      [
        issue('partB', 'error', 'B.1'),
        issue('partA', 'warning', 'A.2'),
        issue('partA', 'error', 'A.1'),
        issue('partA', 'error', 'A.3'),
      ],
      order
    )
    expect(grouped.errorCount).toBe(3)
    expect(grouped.warningCount).toBe(1)
    expect(grouped.errors.map((g) => g.sectionId)).toEqual(['partA', 'partB'])
    expect(grouped.errors[0].issues.map((i) => i.code)).toEqual(['A.1', 'A.3'])
    expect(grouped.errors[0].sectionLabel).toBe('Part A')
    expect(grouped.warnings.map((g) => g.sectionId)).toEqual(['partA'])
  })

  it('puts unknown and document-level sections last', () => {
    const grouped = groupExportIssues(
      [issue('', 'error'), issue('generalInfo', 'error')],
      order
    )
    expect(grouped.errors.map((g) => g.sectionLabel)).toEqual([
      'General Information',
      'Document',
    ])
  })
})

describe('describeCompletion', () => {
  it('is complete only when every field is filled', () => {
    expect(describeCompletion({ filled: 539, total: 540 })).toEqual({
      percentage: 99,
      isComplete: false,
    })
    expect(describeCompletion({ filled: 540, total: 540 })).toEqual({
      percentage: 100,
      isComplete: true,
    })
  })

  it('floors the percentage', () => {
    expect(describeCompletion({ filled: 2, total: 3 }).percentage).toBe(66)
  })
})
