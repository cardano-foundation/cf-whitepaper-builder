/**
 * Best-effort, in-memory, fixed-window rate limiter.
 *
 * State lives in the memory of one server instance: on a serverless platform
 * each instance has its own counters and they reset on cold start. It stops
 * casual flooding from a single client but is not a guarantee, so a platform
 * rule (for example a Vercel Firewall rate-limit rule on POST /api/feedback)
 * is still recommended in front of it.
 */

export interface RateLimiterOptions {
  /** Window length in milliseconds. */
  windowMs: number
  /** Requests allowed per client key per window. */
  maxPerKey: number
  /** Deliveries allowed in total per window (per instance). */
  maxGlobal: number
  /** Upper bound on tracked keys, to keep memory bounded. */
  maxKeys?: number
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; scope: 'client' | 'global'; retryAfterSeconds: number }

/**
 * Two budgets with different costs:
 *
 * - `checkClient` is charged for every request a client makes, including
 *   malformed ones, so one client cannot flood the endpoint;
 * - `consumeGlobal` is charged only for a valid submission that is about to
 *   be delivered, so invalid or spam requests cannot use up the shared
 *   budget and lock out everyone else.
 *
 * A rejected call is not charged.
 */
export interface RateLimiter {
  /** Charges the client's own window. Call first, before reading the body. */
  checkClient(key: string, now?: number): RateLimitResult
  /** Charges the shared window. Call right before delivering a submission. */
  consumeGlobal(now?: number): RateLimitResult
  /** Number of client keys currently held in memory (for tests and diagnostics). */
  trackedClients(): number
}

interface Window {
  count: number
  resetAt: number
}

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { windowMs, maxPerKey, maxGlobal, maxKeys = 10_000 } = options
  const clients = new Map<string, Window>()
  let global: Window = { count: 0, resetAt: 0 }
  // Time of the last sweep of expired client entries. Sweeping once per
  // window bounds how long an expired per-client entry (keyed by IP) stays in
  // memory to about two windows, whatever traffic the instance gets.
  let lastSweep = 0

  const retryAfter = (resetAt: number, now: number) =>
    Math.max(1, Math.ceil((resetAt - now) / 1000))

  function sweepExpired(now: number) {
    for (const [key, entry] of clients) {
      if (entry.resetAt <= now) clients.delete(key)
    }
    lastSweep = now
  }

  function prune(now: number) {
    sweepExpired(now)
    // Still too many live keys: drop the oldest (Map keeps insertion order).
    while (clients.size >= maxKeys) {
      const oldest = clients.keys().next()
      if (oldest.done) break
      clients.delete(oldest.value)
    }
  }

  return {
    checkClient(key, now = Date.now()) {
      if (now - lastSweep >= windowMs) sweepExpired(now)
      let entry = clients.get(key)
      if (entry && entry.resetAt <= now) {
        clients.delete(key)
        entry = undefined
      }

      if (entry && entry.count >= maxPerKey) {
        return {
          allowed: false,
          scope: 'client',
          retryAfterSeconds: retryAfter(entry.resetAt, now),
        }
      }

      if (!entry) {
        if (clients.size >= maxKeys) prune(now)
        entry = { count: 0, resetAt: now + windowMs }
        clients.set(key, entry)
      }
      entry.count += 1
      return { allowed: true }
    },

    consumeGlobal(now = Date.now()) {
      if (global.resetAt <= now) global = { count: 0, resetAt: now + windowMs }
      if (global.count >= maxGlobal) {
        return {
          allowed: false,
          scope: 'global',
          retryAfterSeconds: retryAfter(global.resetAt, now),
        }
      }
      global.count += 1
      return { allowed: true }
    },

    trackedClients() {
      return clients.size
    },
  }
}
