// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveFile } from './save-file'

const options = {
  blob: new Blob(['{}'], { type: 'application/json' }),
  suggestedName: 'acme-white-paper-draft-2026-11-26.json',
  description: 'JSON draft',
  accept: { 'application/json': ['.json'] },
}

type PickerWindow = Window & { showSaveFilePicker?: unknown }

describe('saveFile', () => {
  let clicked: string[]

  beforeEach(() => {
    clicked = []
    URL.createObjectURL = vi.fn(() => 'blob:test')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicked.push(this.download)
    })
  })

  afterEach(() => {
    delete (window as PickerWindow).showSaveFilePicker
    vi.restoreAllMocks()
  })

  it('reports cancelled when the user dismisses the picker', async () => {
    ;(window as PickerWindow).showSaveFilePicker = vi.fn(() =>
      Promise.reject(new DOMException('cancelled', 'AbortError'))
    )
    await expect(saveFile(options)).resolves.toBe('cancelled')
    expect(clicked).toEqual([])
  })

  it('reports saved after writing through the picker', async () => {
    const write = vi.fn(() => Promise.resolve())
    const close = vi.fn(() => Promise.resolve())
    ;(window as PickerWindow).showSaveFilePicker = vi.fn(() =>
      Promise.resolve({
        createWritable: () => Promise.resolve({ write, close }),
      })
    )
    await expect(saveFile(options)).resolves.toBe('saved')
    expect(write).toHaveBeenCalledWith(options.blob)
    expect(close).toHaveBeenCalled()
  })

  it('falls back to a download when the picker fails for another reason', async () => {
    ;(window as PickerWindow).showSaveFilePicker = vi.fn(() =>
      Promise.reject(new DOMException('nope', 'SecurityError'))
    )
    await expect(saveFile(options)).resolves.toBe('downloaded')
    expect(clicked).toEqual([options.suggestedName])
  })

  it('downloads when the picker is not available', async () => {
    await expect(saveFile(options)).resolves.toBe('downloaded')
    expect(clicked).toEqual([options.suggestedName])
  })

  it('propagates write errors instead of claiming success', async () => {
    ;(window as PickerWindow).showSaveFilePicker = vi.fn(() =>
      Promise.resolve({
        createWritable: () =>
          Promise.resolve({
            write: () => Promise.reject(new Error('disk full')),
            close: () => Promise.resolve(),
          }),
      })
    )
    await expect(saveFile(options)).rejects.toThrow('disk full')
  })
})
