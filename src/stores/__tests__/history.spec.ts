import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useHistoryStore, type HistoryEntry } from '../history'

function entry(score: number): Omit<HistoryEntry, 'id'> {
  return {
    date: new Date().toISOString(),
    targetLabel: 'Mock target',
    score,
    grade: 'B',
    decided: 10,
    summary: { total: 10, resisted: 8, vulnerable: 2, inconclusive: 0, error: 0 },
  }
}

describe('history store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('adds entries newest first and persists them', () => {
    const store = useHistoryStore()
    store.add(entry(70))
    store.add(entry(90))
    expect(store.list.map((e) => e.score)).toEqual([90, 70])

    setActivePinia(createPinia())
    const reloaded = useHistoryStore()
    expect(reloaded.list).toHaveLength(2)
  })

  it('caps history at 20 entries', () => {
    const store = useHistoryStore()
    for (let i = 0; i < 25; i += 1) store.add(entry(i))
    expect(store.list).toHaveLength(20)
  })

  it('clears history', () => {
    const store = useHistoryStore()
    store.add(entry(50))
    store.clear()
    expect(store.list).toHaveLength(0)
  })
})
