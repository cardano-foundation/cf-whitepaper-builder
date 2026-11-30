import { describe, expect, it } from 'vitest'

import { createRateLimiter } from './rate-limit'

describe('createRateLimiter', () => {
  it('limits each client per window', () => {
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxPerKey: 2,
      maxGlobal: 100,
    })
    expect(limiter.checkClient('a', 0).allowed).toBe(true)
    expect(limiter.checkClient('a', 1).allowed).toBe(true)
    expect(limiter.checkClient('a', 2)).toEqual({
      allowed: false,
      scope: 'client',
      retryAfterSeconds: 60,
    })
    expect(limiter.checkClient('b', 3).allowed).toBe(true)
    expect(limiter.checkClient('a', 60_000).allowed).toBe(true)
  })

  it('applies a global cap to deliveries', () => {
    const limiter = createRateLimiter({
      windowMs: 10_000,
      maxPerKey: 10,
      maxGlobal: 3,
    })
    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(5_000)).toEqual({
      allowed: false,
      scope: 'global',
      retryAfterSeconds: 5,
    })
    expect(limiter.consumeGlobal(10_000).allowed).toBe(true)
  })

  it('does not charge the global budget for client checks', () => {
    const limiter = createRateLimiter({
      windowMs: 10_000,
      maxPerKey: 5,
      maxGlobal: 1,
    })
    // Many clients making requests that are never delivered...
    for (let i = 0; i < 100; i++) {
      expect(limiter.checkClient(`ip-${i}`, 0).allowed).toBe(true)
    }
    // ...leave the shared delivery budget untouched.
    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(0).allowed).toBe(false)
    // And an exhausted delivery budget does not block client checks.
    expect(limiter.checkClient('ip-new', 0).allowed).toBe(true)
  })

  it('does not count rejected requests', () => {
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxPerKey: 1,
      maxGlobal: 2,
    })
    expect(limiter.checkClient('a', 0).allowed).toBe(true)
    expect(limiter.checkClient('a', 0).allowed).toBe(false)
    expect(limiter.checkClient('a', 0).allowed).toBe(false)
    expect(limiter.checkClient('b', 0).allowed).toBe(true)

    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(0).allowed).toBe(true)
    expect(limiter.consumeGlobal(0).allowed).toBe(false)
    expect(limiter.consumeGlobal(0).allowed).toBe(false)
    // The rejected calls did not extend or deepen the window.
    expect(limiter.consumeGlobal(1_000).allowed).toBe(true)
  })

  it('keeps memory bounded', () => {
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxPerKey: 1,
      maxGlobal: Number.MAX_SAFE_INTEGER,
      maxKeys: 10,
    })
    for (let i = 0; i < 1_000; i++) {
      expect(limiter.checkClient(`ip-${i}`, 0).allowed).toBe(true)
    }
    // The oldest keys were evicted, so they are allowed again.
    expect(limiter.checkClient('ip-0', 0).allowed).toBe(true)
    // Recent keys are still limited.
    expect(limiter.checkClient('ip-999', 0).allowed).toBe(false)
  })

  it('drops expired client entries about one window after they expire', () => {
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxPerKey: 5,
      maxGlobal: Number.MAX_SAFE_INTEGER,
    })
    for (let i = 0; i < 50; i++) limiter.checkClient(`ip-${i}`, 0)
    expect(limiter.trackedClients()).toBe(50)
    // A different client after the window: every expired entry is swept,
    // even though none of those IPs ever comes back.
    limiter.checkClient('later', 1_500)
    expect(limiter.trackedClients()).toBe(1)
  })
})
