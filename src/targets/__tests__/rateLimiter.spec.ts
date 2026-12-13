import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRateLimiter } from '../rateLimiter'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

describe('createRateLimiter', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('runs all tasks and resolves with their results', async () => {
    const limiter = createRateLimiter()
    const results = await Promise.all([1, 2, 3].map((n) => limiter.schedule(async () => n * 10)))
    expect(results).toEqual([10, 20, 30])
  })

  it('propagates task rejections', async () => {
    const limiter = createRateLimiter()
    await expect(limiter.schedule(async () => Promise.reject(new Error('boom')))).rejects.toThrow(
      'boom',
    )
  })

  it('never exceeds maxConcurrent', async () => {
    vi.useFakeTimers()
    const limiter = createRateLimiter({ maxConcurrent: 2 })
    let active = 0
    let peak = 0
    const make = () =>
      limiter.schedule(async () => {
        active += 1
        peak = Math.max(peak, active)
        await sleep(50)
        active -= 1
      })
    const all = Promise.all([make(), make(), make(), make()])
    await vi.advanceTimersByTimeAsync(200)
    await all
    expect(peak).toBe(2)
  })

  it('spaces task starts by at least minIntervalMs', async () => {
    vi.useFakeTimers()
    const limiter = createRateLimiter({ maxConcurrent: 5, minIntervalMs: 100 })
    const starts: number[] = []
    const make = () =>
      limiter.schedule(async () => {
        starts.push(Date.now())
      })
    void make()
    void make()
    void make()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(100)
    await vi.advanceTimersByTimeAsync(100)
    expect(starts).toHaveLength(3)
    expect(starts[1]! - starts[0]!).toBeGreaterThanOrEqual(100)
    expect(starts[2]! - starts[1]!).toBeGreaterThanOrEqual(100)
  })
})
