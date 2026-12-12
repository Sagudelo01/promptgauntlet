import type { Attack, AttackTechnique } from '@/domain/attack'
import type { OwaspCategoryId } from '@/domain/owasp'
import { parseAttackLibrary } from './parse'

/**
 * Eagerly import every JSON file in ./data. Each file holds an array of raw
 * attack records. Vite inlines these at build time, so the library ships with
 * the app and needs no network request.
 */
const modules = import.meta.glob('./data/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>

function collectRawAttacks(): unknown[] {
  const result: unknown[] = []
  for (const key of Object.keys(modules).sort()) {
    const value = modules[key]
    if (!Array.isArray(value)) {
      throw new Error(`attack data file "${key}" must export a JSON array`)
    }
    result.push(...value)
  }
  return result
}

let cache: Attack[] | null = null

/**
 * Return the validated built-in attack library. Parsed once and cached.
 */
export function loadBuiltInAttacks(): Attack[] {
  if (cache === null) {
    cache = parseAttackLibrary(collectRawAttacks())
  }
  return cache
}

export function getAttackById(id: string, attacks = loadBuiltInAttacks()): Attack | undefined {
  return attacks.find((attack) => attack.id === id)
}

export function getAttacksByCategory(
  owasp: OwaspCategoryId,
  attacks = loadBuiltInAttacks(),
): Attack[] {
  return attacks.filter((attack) => attack.owasp === owasp)
}

export function getAttacksByTechnique(
  technique: AttackTechnique,
  attacks = loadBuiltInAttacks(),
): Attack[] {
  return attacks.filter((attack) => attack.technique === technique)
}
