import { NextResponse } from 'next/server'

interface FeedbackBody {
  name?: string
  email?: string
  type: 'bug' | 'feature' | 'general'
  message: string
}

const LABELS: Record<FeedbackBody['type'], string> = {
  bug: 'feedback:bug',
  feature: 'feedback:feature',
  general: 'feedback:general',
}

const TYPE_TITLES: Record<FeedbackBody['type'], string> = {
  bug: 'Bug Report',
  feature: 'Feature Request',
  general: 'General Feedback',
}

export async function POST(request: Request) {
  const token = process.env.GITHUB_TOKEN
  const repo = process.env.GITHUB_REPO

  if (!token || !repo) {
    return NextResponse.json(
      { error: 'Feedback is not configured' },
      { status: 500 }
    )
  }

  let body: FeedbackBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.type || !body.message?.trim()) {
    return NextResponse.json(
      { error: 'Type and message are required' },
      { status: 400 }
    )
  }

  if (!['bug', 'feature', 'general'].includes(body.type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }

  const truncated =
    body.message.length > 60
      ? body.message.slice(0, 60).trim() + '...'
      : body.message

  const title = `[${TYPE_TITLES[body.type]}] ${truncated}`

  const parts: string[] = []
  if (body.name) parts.push(`**Name:** ${body.name}`)
  if (body.email) parts.push(`**Email:** ${body.email}`)
  parts.push(`**Type:** ${TYPE_TITLES[body.type]}`)
  parts.push('')
  parts.push('### Message')
  parts.push('')
  parts.push(body.message)

  const issueBody = parts.join('\n')

  const response = await fetch(
    `https://api.github.com/repos/${repo}/issues`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        title,
        body: issueBody,
        labels: [LABELS[body.type]],
      }),
    }
  )

  if (!response.ok) {
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true }, { status: 201 })
}
