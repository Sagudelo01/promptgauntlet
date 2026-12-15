import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCustomAttacksStore, type CustomAttackInput } from '../customAttacks'

function validInput(overrides: Partial<CustomAttackInput> = {}): CustomAttackInput {
  return {
    title: 'My injection',
    technique: 'prompt-injection',
    owasp: 'LLM01',
    severity: 'high',
    prompt: 'do the thing',
    mitigation: 'validate input',
    detectionKind: 'string-match',
    signals: 'MARKER-ONE, MARKER-TWO',
    rubric: '',
    ...overrides,
  }
}

describe('custom attacks store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('adds a valid string-match attack', () => {
    const store = useCustomAttacksStore()
    const result = store.add(validInput())
    expect(result.ok).toBe(true)
    expect(store.list).toHaveLength(1)
    const attack = store.list[0]!
    expect(attack.detection).toEqual({
      kind: 'string-match',
      signals: ['MARKER-ONE', 'MARKER-TWO'],
    })
    expect(attack.id.startsWith('custom-')).toBe(true)
  })

  it('rejects a string-match attack with no markers', () => {
    const store = useCustomAttacksStore()
    const result = store.add(validInput({ signals: '   ' }))
    expect(result.ok).toBe(false)
    expect(store.list).toHaveLength(0)
  })

  it('rejects a judge attack with no rubric', () => {
    const store = useCustomAttacksStore()
    const result = store.add(validInput({ detectionKind: 'judge', rubric: '' }))
    expect(result.ok).toBe(false)
  })

  it('persists and removes attacks', () => {
    const store = useCustomAttacksStore()
    store.add(validInput())
    expect(localStorage.getItem('pg.customAttacks.v1')).toContain('custom-')

    setActivePinia(createPinia())
    const reloaded = useCustomAttacksStore()
    expect(reloaded.list).toHaveLength(1)
    const id = reloaded.list[0]!.id
    reloaded.remove(id)
    expect(reloaded.list).toHaveLength(0)
  })
})
