// @vitest-environment jsdom
import { act } from 'react'

import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'

import LightRays from './LightRays'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('LightRays', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('reports WebGL being unavailable instead of throwing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const onUnavailable = vi.fn()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(<LightRays onUnavailable={onUnavailable} />)
    })

    expect(onUnavailable).toHaveBeenCalledTimes(1)
    expect(container.querySelector('canvas')).toBeNull()
    expect(
      container
        .querySelector('.light-rays-container')
        ?.getAttribute('aria-hidden')
    ).toBe('true')

    await act(async () => root.unmount())
  })
})
