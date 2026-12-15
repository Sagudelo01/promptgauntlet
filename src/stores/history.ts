import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Grade } from '@/report'
import type { RunSummary } from '@/runner'

const STORAGE_KEY = 'pg.history.v1'
const MAX_ENTRIES = 20

export interface HistoryEntry {
  id: string
  date: string
  targetLabel: string
  score: number
  grade: Grade
  decided: number
  summary: RunSummary
}

function loadEntries(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : []
  } catch {
    return []
  }
}

export const useHistoryStore = defineStore('history', () => {
  const entries = ref<HistoryEntry[]>(loadEntries())

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.value))
    } catch {
      // ignore
    }
  }

  const list = computed(() => entries.value)

  function add(entry: Omit<HistoryEntry, 'id'>): void {
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now())
    entries.value = [{ id, ...entry }, ...entries.value].slice(0, MAX_ENTRIES)
    persist()
  }

  function clear(): void {
    entries.value = []
    persist()
  }

  return { list, add, clear }
})
