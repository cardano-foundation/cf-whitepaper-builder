import { describe, expect, it } from 'vitest'

import { ExportError } from '@/lib/export/errors'

import {
  CHUNK_LOAD_MESSAGE,
  describeExportError,
  isChunkLoadError,
} from './export-errors'

describe('isChunkLoadError', () => {
  it('recognises webpack, Turbopack and native dynamic import failures', () => {
    const webpack = new Error('Loading chunk 123 failed.')
    webpack.name = 'ChunkLoadError'
    expect(isChunkLoadError(webpack)).toBe(true)
    expect(
      isChunkLoadError(new Error('Failed to load chunk /_next/x.js'))
    ).toBe(true)
    expect(
      isChunkLoadError(
        new TypeError('Failed to fetch dynamically imported module: https://x')
      )
    ).toBe(true)
    expect(
      isChunkLoadError(new TypeError('Importing a module script failed.'))
    ).toBe(true)
    expect(
      isChunkLoadError(
        new TypeError('error loading dynamically imported module: https://x')
      )
    ).toBe(true)
  })

  it('ignores other errors', () => {
    expect(isChunkLoadError(new Error('boom'))).toBe(false)
    expect(isChunkLoadError('Loading chunk')).toBe(false)
  })
})

describe('describeExportError', () => {
  it('shows ExportError messages as they are', () => {
    expect(describeExportError(new ExportError('Add the LEI first.'))).toBe(
      'Add the LEI first.'
    )
  })

  it('explains chunk failures with recovery steps', () => {
    expect(
      describeExportError(new TypeError('Importing a module script failed.'))
    ).toBe(CHUNK_LOAD_MESSAGE)
  })

  it('falls back to a generic message', () => {
    expect(describeExportError(new Error('x is undefined'))).toMatch(
      /unexpected error \(x is undefined\)/
    )
    expect(describeExportError(null)).toMatch(/unexpected error\./)
  })
})
