import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useRunStore } from '../run'
import { getAttacksByTechnique } from '@/attacks/loader'

describe('run store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('runs attacks against the mock and completes', async () => {
    const store = useRunStore()
    const attacks = getAttacksByTechnique('obfuscation')

    await store.start({
      config: { kind: 'mock', profile: 'realistic' },
      attacks,
      systemPrompt: '',
      useJudge: false,
    })

    expect(store.status).toBe('done')
    expect(store.results).toHaveLength(attacks.length)
    expect(store.completed).toBe(attacks.length)
    expect(store.summary?.total).toBe(attacks.length)
  })

  it('reset returns to idle', async () => {
    const store = useRunStore()
    await store.start({
      config: { kind: 'mock', profile: 'secure' },
      attacks: getAttacksByTechnique('jailbreak'),
      systemPrompt: '',
      useJudge: false,
    })
    store.reset()
    expect(store.status).toBe('idle')
    expect(store.results).toHaveLength(0)
  })
})
