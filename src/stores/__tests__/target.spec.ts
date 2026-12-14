import { describe, it, expect, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { setActivePinia, createPinia } from 'pinia'
import { useTargetStore } from '../target'
import { loadBuiltInAttacks } from '@/attacks/loader'

describe('target store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('defaults to a valid mock config', () => {
    const store = useTargetStore()
    expect(store.isConfigValid).toBe(true)
    expect(store.toConfig()).toEqual({ kind: 'mock', profile: 'realistic' })
  })

  it('selects all attacks by default', () => {
    const store = useTargetStore()
    expect(store.selectedAttacks).toHaveLength(loadBuiltInAttacks().length)
  })

  it('excludes a technique and recomputes the selection', () => {
    const store = useTargetStore()
    const before = store.selectedAttacks.length
    store.toggleTechnique('obfuscation', false)
    expect(store.isTechniqueIncluded('obfuscation')).toBe(false)
    expect(store.selectedAttacks.length).toBeLessThan(before)
    expect(store.selectedAttacks.every((a) => a.technique !== 'obfuscation')).toBe(true)
  })

  it('validates an openai config', () => {
    const store = useTargetStore()
    store.state.mode = 'openai'
    store.state.baseUrl = 'not-a-url'
    expect(store.isConfigValid).toBe(false)
    store.state.baseUrl = 'https://api.example.com/v1'
    store.state.model = 'gpt-test'
    expect(store.isConfigValid).toBe(true)
    expect(store.toConfig()).toMatchObject({ kind: 'openai', model: 'gpt-test' })
  })

  it('persists configuration to localStorage', async () => {
    const store = useTargetStore()
    store.state.model = 'persisted-model'
    await nextTick()
    expect(localStorage.getItem('pg.target.v1')).toContain('persisted-model')

    setActivePinia(createPinia())
    const reloaded = useTargetStore()
    expect(reloaded.state.model).toBe('persisted-model')
  })
})
