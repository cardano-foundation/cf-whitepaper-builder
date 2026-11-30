/**
 * Issues the export dialog lists before a white paper is exported.
 *
 * OTHR: the issues of the Table 2 report (lib/othr/facts.ts), which come from
 * the same evaluation that drives completion and the form state. ART/EMT: the
 * schema-driven checks in lib/token-validation.ts.
 */
import { buildTable2Report } from '@/lib/othr/facts'
import { getRegulatoryExportIssues } from '@/lib/token-validation'
import type { WhitepaperData } from '@/lib/types/whitepaper'

/**
 * What an issue is about, so the dialog does not claim that every problem
 * fails ESMA validation:
 * - 'esma': an ESMA validation rule (ERROR or WARNING) reports it;
 * - 'legal': the ITS or a delegated regulation requires it, but ESMA's
 *   validation does not check it;
 * - 'invalid': an entered value has the wrong format;
 * - 'app': a consistency check of this tool.
 */
export type ExportIssueKind = 'esma' | 'legal' | 'invalid' | 'app'

export interface ExportIssue {
  /** ITS field code, e.g. 'A.6'; empty for document-level issues */
  code: string
  label: string
  severity: 'error' | 'warning'
  message: string
  /** Navigation section id to jump to; '' for document-level issues */
  sectionId: string
  /** DOM id of the input to focus, when the issue concerns one input */
  fieldId?: string
  /** ESMA assertion id or app rule id behind the issue, when known */
  ruleId?: string
  kind?: ExportIssueKind
}

/** Kind of an OTHR issue, from its rule id (see lib/othr/rules.ts). */
export function getOthrIssueKind(issue: {
  ruleId?: string
  esmaRule?: boolean
}): ExportIssueKind {
  const { ruleId } = issue
  // Issues without a rule come from field validation (wrong format).
  if (!ruleId) return 'invalid'
  // 'ESMA-…' rules are app warnings about an ESMA ERROR rule the file fails.
  if (issue.esmaRule || ruleId.startsWith('ESMA-')) return 'esma'
  if (ruleId.startsWith('DR') || ruleId.startsWith('ITS-')) return 'legal'
  return 'app'
}

/** Errors first, then warnings; the order within each severity is kept. */
function sortBySeverity(issues: ExportIssue[]): ExportIssue[] {
  return [
    ...issues.filter((issue) => issue.severity === 'error'),
    ...issues.filter((issue) => issue.severity === 'warning'),
  ]
}

export function getExportIssues(data: WhitepaperData): ExportIssue[] {
  if (data.tokenType !== 'OTHR') {
    return sortBySeverity(getRegulatoryExportIssues(data))
  }
  return sortBySeverity(
    buildTable2Report(data).issues.map((issue) => {
      const mapped: ExportIssue = {
        code: issue.code,
        label: issue.label,
        severity: issue.severity,
        message: issue.message,
        sectionId: issue.sectionId,
        kind: getOthrIssueKind(issue),
      }
      if (issue.fieldId) mapped.fieldId = issue.fieldId
      if (issue.ruleId) mapped.ruleId = issue.ruleId
      return mapped
    })
  )
}
