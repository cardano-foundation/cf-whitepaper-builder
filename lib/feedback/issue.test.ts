import { describe, expect, it } from 'vitest'

import {
  buildFeedbackIssue,
  buildIssueTitle,
  codeFenceFor,
  fencedBlock,
} from './issue'

describe('codeFenceFor', () => {
  it('is at least three backticks', () => {
    expect(codeFenceFor('plain')).toBe('```')
  })

  it('is longer than the longest backtick run', () => {
    expect(codeFenceFor('a ``` b ````` c')).toBe('``````')
  })
})

describe('fencedBlock', () => {
  it('cannot be closed early by the content', () => {
    const text = 'before\n```\n@octocat [x](https://evil.example)\n```\nafter'
    const block = fencedBlock(text)
    const fence = block.split('\n')[0].replace('text', '')
    expect(fence.length).toBeGreaterThan(3)
    const inner = block.split('\n').slice(1, -1)
    expect(inner.join('\n')).toBe(text)
    expect(inner.some((line) => line.trim() === fence)).toBe(false)
    expect(block.endsWith(`\n${fence}`)).toBe(true)
  })
})

describe('buildIssueTitle', () => {
  it('uses the first non-empty line, collapsed and capped', () => {
    const title = buildIssueTitle({
      type: 'feature',
      message: `\n\n  ${'word '.repeat(30)}\nsecond line`,
    })
    expect(title.startsWith('[Feature request] word word')).toBe(true)
    expect(title).not.toContain('\n')
    expect(title.endsWith('\u2026')).toBe(true)
    expect(Array.from(title).length).toBeLessThanOrEqual(
      '[Feature request] '.length + 61
    )
  })

  it('breaks mentions and issue references', () => {
    const title = buildIssueTitle({
      type: 'bug',
      message: 'cc @torvalds and @some-org/team see #12',
    })
    expect(title).not.toMatch(/@[A-Za-z]/)
    expect(title).not.toMatch(/#\d/)
    expect(title).toContain('@\u200Btorvalds')
  })

  it('does not split surrogate pairs when capping', () => {
    const title = buildIssueTitle({
      type: 'bug',
      message: '\u{1F600}'.repeat(80),
    })
    expect(title).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/)
  })
})

describe('buildFeedbackIssue', () => {
  it('puts every user value in a code block and adds the label', () => {
    const issue = buildFeedbackIssue(
      {
        type: 'general',
        name: '@some-org/everyone',
        email: 'a@b.co',
        message: '# URGENT\n![px](https://evil.example/t.gif) @octocat',
      },
      { appVersion: '1.0.0', buildId: 'abc1234' }
    )
    expect(issue.labels).toEqual(['feedback:general'])
    expect(issue.body).toContain('```text\n@some-org/everyone\n```')
    expect(issue.body).toContain('```text\na@b.co\n```')
    expect(issue.body).toContain(
      '```text\n# URGENT\n![px](https://evil.example/t.gif) @octocat\n```'
    )
    expect(issue.body).toContain('version 1.0.0 (abc1234)')
  })

  it('marks missing optional fields', () => {
    const issue = buildFeedbackIssue({
      type: 'bug',
      message: 'Something broke.',
    })
    expect(issue.body.match(/_Not provided_/g)).toHaveLength(2)
    expect(issue.labels).toEqual(['feedback:bug'])
  })
})
