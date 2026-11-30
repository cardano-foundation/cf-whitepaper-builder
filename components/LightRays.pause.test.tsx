// @vitest-environment jsdom
import { act } from 'react'

import { type Root, createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import LightRays from './LightRays'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

type Uniforms = Record<string, { value: unknown }>

// A stand-in for ogl so the render loop can run without WebGL.
const gpu = vi.hoisted(() => ({
  render: (() => {}) as (...args: unknown[]) => void,
  uniforms: null as Record<string, { value: unknown }> | null,
}))

vi.mock('ogl', () => {
  class Renderer {
    dpr: number
    gl = {
      canvas: document.createElement('canvas'),
      getExtension: () => null,
    }
    constructor(options: { dpr: number }) {
      this.dpr = options.dpr
    }
    setSize() {}
    render(...args: unknown[]) {
      gpu.render(...args)
    }
  }
  class Program {
    constructor(_gl: unknown, options: { uniforms: Uniforms }) {
      gpu.uniforms = options.uniforms
    }
  }
  class Mesh {}
  class Triangle {}
  return { Renderer, Program, Mesh, Triangle }
})

/** Manually driven requestAnimationFrame. */
function installFrameClock() {
  let nextId = 1
  const pending = new Map<number, FrameRequestCallback>()
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    const id = nextId++
    pending.set(id, cb)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    pending.delete(id)
  })
  return {
    get pendingCount() {
      return pending.size
    },
    /** Runs every queued frame callback with the given timestamp. */
    tick(timeMs: number) {
      const callbacks = [...pending.values()]
      pending.clear()
      for (const cb of callbacks) cb(timeMs)
    },
  }
}

function stubBrowserApis() {
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
}

const iTime = () => gpu.uniforms?.iTime.value as number

describe('LightRays paused', () => {
  let clock: ReturnType<typeof installFrameClock>
  let root: Root
  let container: HTMLDivElement
  let renders: number

  beforeEach(() => {
    stubBrowserApis()
    clock = installFrameClock()
    renders = 0
    gpu.render = () => {
      renders += 1
    }
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('animates while not paused', async () => {
    await act(async () => root.render(<LightRays />))
    expect(clock.pendingCount).toBe(1)

    clock.tick(1000)
    clock.tick(1500)
    expect(renders).toBe(2)
    expect(clock.pendingCount).toBe(1)
  })

  it('draws one still frame and schedules no animation frames when mounted paused', async () => {
    await act(async () => root.render(<LightRays paused />))

    expect(clock.pendingCount).toBe(0)
    expect(renders).toBeGreaterThan(0)
    expect(iTime()).toBe(0)
  })

  it('freezes on the current frame when paused and resumes from it', async () => {
    await act(async () => root.render(<LightRays />))
    clock.tick(10_000)
    clock.tick(12_000) // 2 s of animation
    expect(iTime()).toBeCloseTo(2)

    await act(async () => root.render(<LightRays paused />))
    expect(clock.pendingCount).toBe(0)
    expect(iTime()).toBeCloseTo(2)

    await act(async () => root.render(<LightRays paused={false} />))
    expect(clock.pendingCount).toBe(1)
    // A long gap while paused does not make the animation jump ahead.
    clock.tick(60_000)
    expect(iTime()).toBeCloseTo(2)
    clock.tick(60_500)
    expect(iTime()).toBeCloseTo(2.5)
  })
})
