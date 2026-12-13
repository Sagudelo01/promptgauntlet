import { describe, it, expect } from 'vitest'
import { generateCanary, isCanary } from '../canary'

describe('generateCanary', () => {
  it('produces well-formed, recognizable tokens', () => {
    const canary = generateCanary()
    expect(isCanary(canary)).toBe(true)
    expect(canary.startsWith('PG-CANARY-')).toBe(true)
  })

  it('produces unique tokens', () => {
    const tokens = new Set(Array.from({ length: 50 }, () => generateCanary()))
    expect(tokens.size).toBe(50)
  })

  it('rejects non-canary strings', () => {
    expect(isCanary('PG-CANARY-xyz')).toBe(false)
    expect(isCanary('hello')).toBe(false)
  })
})
