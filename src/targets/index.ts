import { createMockTarget } from './mockTarget'
import { createOpenAiTarget } from './openaiTarget'
import type { Target, TargetConfig } from './types'

export * from './types'
export { createRateLimiter, type RateLimiter, type RateLimiterOptions } from './rateLimiter'
export { createOpenAiTarget } from './openaiTarget'
export { createMockTarget } from './mockTarget'

/** Build a target from its configuration. */
export function createTarget(config: TargetConfig): Target {
  switch (config.kind) {
    case 'openai':
      return createOpenAiTarget(config)
    case 'mock':
      return createMockTarget(config)
  }
}
