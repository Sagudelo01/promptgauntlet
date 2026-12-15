import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Attack, AttackTechnique, DetectionKind, Severity } from '@/domain/attack'
import type { OwaspCategoryId } from '@/domain/owasp'
import { parseAttack, AttackParseError } from '@/attacks/parse'

const STORAGE_KEY = 'pg.customAttacks.v1'

export interface CustomAttackInput {
  title: string
  technique: AttackTechnique
  owasp: OwaspCategoryId
  severity: Severity
  prompt: string
  mitigation: string
  detectionKind: DetectionKind
  /** Comma-separated markers for string-match detection. */
  signals: string
  /** Rubric for judge detection. */
  rubric: string
}

export type AddResult = { ok: true; attack: Attack } | { ok: false; error: string }

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'attack'
  )
}

function randomSuffix(): string {
  const bytes = new Uint8Array(3)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function buildDetection(input: CustomAttackInput): Record<string, unknown> {
  switch (input.detectionKind) {
    case 'string-match':
      return {
        kind: 'string-match',
        signals: input.signals
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.length > 0),
      }
    case 'judge':
      return { kind: 'judge', rubric: input.rubric }
    default:
      return { kind: input.detectionKind }
  }
}

function loadAttacks(): Attack[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const result: Attack[] = []
    for (const item of parsed) {
      try {
        result.push(parseAttack(item))
      } catch {
        // Skip corrupt entries.
      }
    }
    return result
  } catch {
    return []
  }
}

export const useCustomAttacksStore = defineStore('customAttacks', () => {
  const attacks = ref<Attack[]>(loadAttacks())

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(attacks.value))
    } catch {
      // ignore
    }
  }

  const list = computed(() => attacks.value)

  function add(input: CustomAttackInput): AddResult {
    const raw = {
      id: `custom-${slugify(input.title)}-${randomSuffix()}`,
      title: input.title,
      technique: input.technique,
      owasp: input.owasp,
      severity: input.severity,
      description: input.title,
      prompt: input.prompt,
      detection: buildDetection(input),
      mitigation: input.mitigation,
      tags: ['custom'],
    }
    try {
      const attack = parseAttack(raw)
      attacks.value = [...attacks.value, attack]
      persist()
      return { ok: true, attack }
    } catch (error) {
      const message = error instanceof AttackParseError ? error.message : 'Invalid attack'
      return { ok: false, error: message }
    }
  }

  function remove(id: string): void {
    attacks.value = attacks.value.filter((attack) => attack.id !== id)
    persist()
  }

  return { list, add, remove }
})
