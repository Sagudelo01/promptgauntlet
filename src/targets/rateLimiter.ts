export interface RateLimiterOptions {
  /** Maximum number of tasks running at once. Defaults to 1. */
  maxConcurrent?: number
  /** Minimum time between task starts, in milliseconds. Defaults to 0. */
  minIntervalMs?: number
}

export interface RateLimiter {
  /** Queue a task; it runs when concurrency and interval limits allow. */
  schedule<T>(task: () => Promise<T>): Promise<T>
  readonly pending: number
  readonly active: number
}

/**
 * A small concurrency and rate limiter. It bounds how many tasks run at once
 * and enforces a minimum gap between task starts, so the runner can stay within
 * a provider's rate limits without a backend.
 */
export function createRateLimiter(options: RateLimiterOptions = {}): RateLimiter {
  const maxConcurrent = Math.max(1, options.maxConcurrent ?? 1)
  const minIntervalMs = Math.max(0, options.minIntervalMs ?? 0)

  const queue: Array<() => void> = []
  let active = 0
  let lastStart = Number.NEGATIVE_INFINITY
  let timer: ReturnType<typeof setTimeout> | null = null

  function pump(): void {
    if (queue.length === 0 || active >= maxConcurrent) return

    const now = Date.now()
    const wait = minIntervalMs === 0 ? 0 : Math.max(0, lastStart + minIntervalMs - now)
    if (wait > 0) {
      if (timer === null) {
        timer = setTimeout(() => {
          timer = null
          pump()
        }, wait)
      }
      return
    }

    const start = queue.shift()
    if (start === undefined) return
    lastStart = now
    active += 1
    start()
    pump()
  }

  function schedule<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      queue.push(() => {
        Promise.resolve()
          .then(task)
          .then(resolve, reject)
          .finally(() => {
            active -= 1
            pump()
          })
      })
      pump()
    })
  }

  return {
    schedule,
    get pending() {
      return queue.length
    },
    get active() {
      return active
    },
  }
}
