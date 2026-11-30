/**
 * Turns a validated feedback submission into a GitHub issue whose title and
 * body cannot carry Markdown, links, images or @mentions from the submitter.
 */
import {
  FEEDBACK_TYPE_LABELS,
  type FeedbackSubmission,
  type FeedbackType,
} from './schema'

export const FEEDBACK_LABELS: Readonly<Record<FeedbackType, string>> = {
  bug: 'feedback:bug',
  feature: 'feedback:feature',
  general: 'feedback:general',
}

export const ISSUE_TITLE_SUMMARY_MAX = 60

export interface FeedbackIssue {
  title: string
  body: string
  labels: string[]
}

export interface FeedbackIssueMeta {
  appVersion?: string
  buildId?: string
}

/** Breaks @mentions and #references so GitHub does not link or notify. */
function neutraliseReferences(text: string): string {
  return text.replace(/([@#])(?=[\p{L}\p{N}_-])/gu, '$1\u200B')
}

/** Single-line, length-capped summary of the message for the issue title. */
export function buildIssueTitle(submission: FeedbackSubmission): string {
  const firstLine =
    submission.message.split('\n').find((line) => line.trim() !== '') ?? ''
  const collapsed = firstLine.replace(/\s+/g, ' ').trim()
  const chars = Array.from(collapsed)
  const summary =
    chars.length > ISSUE_TITLE_SUMMARY_MAX
      ? `${chars.slice(0, ISSUE_TITLE_SUMMARY_MAX).join('').trimEnd()}\u2026`
      : collapsed
  return `[${FEEDBACK_TYPE_LABELS[submission.type]}] ${neutraliseReferences(summary)}`
}

/** A backtick fence longer than any backtick run in `text` (minimum 3). */
export function codeFenceFor(text: string): string {
  let longest = 0
  for (const match of text.matchAll(/`+/g)) {
    longest = Math.max(longest, match[0].length)
  }
  return '`'.repeat(Math.max(3, longest + 1))
}

/** User text rendered verbatim in a fenced code block (no Markdown, no mentions). */
export function fencedBlock(text: string): string {
  const fence = codeFenceFor(text)
  return `${fence}text\n${text}\n${fence}`
}

export function buildIssueBody(
  submission: FeedbackSubmission,
  meta: FeedbackIssueMeta = {}
): string {
  const optional = (value: string | undefined) =>
    value ? fencedBlock(value) : '_Not provided_'
  const build = [meta.appVersion, meta.buildId && `(${meta.buildId})`]
    .filter(Boolean)
    .join(' ')

  return [
    `**Type:** ${FEEDBACK_TYPE_LABELS[submission.type]}`,
    '',
    '**Name**',
    '',
    optional(submission.name),
    '',
    '**Email**',
    '',
    optional(submission.email),
    '',
    '**Message**',
    '',
    fencedBlock(submission.message),
    '',
    '---',
    '',
    `_Submitted through the feedback form of the MiCA White Paper Generator${
      build ? `, version ${build}` : ''
    }. Submitter text is shown verbatim in code blocks._`,
  ].join('\n')
}

export function buildFeedbackIssue(
  submission: FeedbackSubmission,
  meta: FeedbackIssueMeta = {}
): FeedbackIssue {
  return {
    title: buildIssueTitle(submission),
    body: buildIssueBody(submission, meta),
    labels: [FEEDBACK_LABELS[submission.type]],
  }
}
