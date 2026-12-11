import { describe, expect, it } from 'vitest'

import { cn } from './utils'

describe('cn', () => {
  it('keeps a type role next to a text colour', () => {
    expect(cn('text-body-sm', 'text-foreground')).toBe(
      'text-body-sm text-foreground'
    )
    expect(cn('text-muted-foreground', 'text-h5')).toBe(
      'text-muted-foreground text-h5'
    )
  })

  it('lets a later type role replace an earlier one', () => {
    expect(cn('text-h1', 'text-h2')).toBe('text-h2')
    expect(cn('text-sm', 'text-body')).toBe('text-body')
  })

  it('lets a later colour replace an earlier one', () => {
    expect(cn('bg-brand', 'bg-page')).toBe('bg-page')
    expect(cn('text-foreground', 'text-muted-foreground')).toBe(
      'text-muted-foreground'
    )
  })
})
