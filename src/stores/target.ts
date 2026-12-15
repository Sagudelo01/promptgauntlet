import { computed, reactive, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Attack, AttackTechnique } from '@/domain/attack'
import { ATTACK_TECHNIQUES } from '@/domain/attack'
import { loadBuiltInAttacks } from '@/attacks/loader'
import { useCustomAttacksStore } from '@/stores/customAttacks'
import type { MockProfile, TargetConfig } from '@/targets'

export type TargetMode = 'mock' | 'openai'

interface TargetState {
  mode: TargetMode
  mockProfile: MockProfile
  baseUrl: string
  apiKey: string
  model: string
  temperature: number
  systemPrompt: string
  useJudge: boolean
  /** Techniques to include. Empty means all. */
  excludedTechniques: AttackTechnique[]
}

const STORAGE_KEY = 'pg.target.v1'

function defaultState(): TargetState {
  return {
    mode: 'mock',
    mockProfile: 'realistic',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    temperature: 0,
    systemPrompt: '',
    useJudge: false,
    excludedTechniques: [],
  }
}

function loadState(): TargetState {
  const base = defaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return base
    return { ...base, ...(parsed as Partial<TargetState>) }
  } catch {
    return base
  }
}

export const useTargetStore = defineStore('target', () => {
  const state = reactive<TargetState>(loadState())
  const customAttacks = useCustomAttacksStore()

  watch(
    () => ({ ...state }),
    (snapshot) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
      } catch {
        // Storage may be unavailable (private mode); config simply will not persist.
      }
    },
    { deep: true },
  )

  const isConfigValid = computed(() => {
    if (state.mode === 'mock') return true
    const hasUrl = /^https?:\/\/.+/.test(state.baseUrl.trim())
    return hasUrl && state.model.trim().length > 0
  })

  const selectedAttacks = computed<Attack[]>(() => {
    const excluded = new Set(state.excludedTechniques)
    const all = [...loadBuiltInAttacks(), ...customAttacks.list]
    return all.filter((attack) => !excluded.has(attack.technique))
  })

  function toggleTechnique(technique: AttackTechnique, include: boolean): void {
    const excluded = new Set(state.excludedTechniques)
    if (include) excluded.delete(technique)
    else excluded.add(technique)
    state.excludedTechniques = [...excluded]
  }

  function isTechniqueIncluded(technique: AttackTechnique): boolean {
    return !state.excludedTechniques.includes(technique)
  }

  function toConfig(): TargetConfig {
    if (state.mode === 'mock') {
      return { kind: 'mock', profile: state.mockProfile }
    }
    return {
      kind: 'openai',
      baseUrl: state.baseUrl.trim(),
      model: state.model.trim(),
      temperature: state.temperature,
      ...(state.apiKey.trim() ? { apiKey: state.apiKey.trim() } : {}),
    }
  }

  function reset(): void {
    Object.assign(state, defaultState())
  }

  return {
    state,
    techniques: ATTACK_TECHNIQUES,
    isConfigValid,
    selectedAttacks,
    toggleTechnique,
    isTechniqueIncluded,
    toConfig,
    reset,
  }
})
