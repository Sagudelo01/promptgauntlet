import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAppStore } from '../app'

describe('app store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('exposes the project name', () => {
    const store = useAppStore()
    expect(store.name).toBe('PromptGauntlet')
  })

  it('exposes a tagline', () => {
    const store = useAppStore()
    expect(store.tagline.length).toBeGreaterThan(0)
  })
})
