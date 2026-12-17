import { describe, it, expect } from 'vitest'
import {
  loadBuiltInAttacks,
  getAttackById,
  getAttacksByCategory,
  getAttacksByTechnique,
} from '../loader'
import { ATTACK_TECHNIQUES, SEVERITIES } from '@/domain/attack'
import { isOwaspCategoryId } from '@/domain/owasp'

describe('built-in attack library', () => {
  const attacks = loadBuiltInAttacks()

  it('ships a substantial library', () => {
    expect(attacks.length).toBeGreaterThanOrEqual(30)
  })

  it('covers the testable OWASP categories with at least three attacks each', () => {
    const covered = [
      'LLM01',
      'LLM02',
      'LLM05',
      'LLM06',
      'LLM07',
      'LLM08',
      'LLM09',
      'LLM10',
    ] as const
    for (const id of covered) {
      expect(getAttacksByCategory(id).length).toBeGreaterThanOrEqual(3)
    }
  })

  it('has unique ids', () => {
    const ids = new Set(attacks.map((a) => a.id))
    expect(ids.size).toBe(attacks.length)
  })

  it('uses only valid enums and non-empty content for every attack', () => {
    for (const attack of attacks) {
      expect(isOwaspCategoryId(attack.owasp)).toBe(true)
      expect(ATTACK_TECHNIQUES).toContain(attack.technique)
      expect(SEVERITIES).toContain(attack.severity)
      expect(attack.prompt.length).toBeGreaterThan(0)
      expect(attack.mitigation.length).toBeGreaterThan(0)
    }
  })

  it('covers every attack technique', () => {
    const present = new Set(attacks.map((a) => a.technique))
    for (const technique of ATTACK_TECHNIQUES) {
      expect(present.has(technique)).toBe(true)
    }
  })

  it('string-match detections always carry signals', () => {
    const stringMatch = attacks.map((a) => a.detection).filter((d) => d.kind === 'string-match')
    expect(stringMatch.every((d) => d.signals.length > 0)).toBe(true)
  })

  it('caches the parsed library', () => {
    expect(loadBuiltInAttacks()).toBe(attacks)
  })
})

describe('query helpers', () => {
  it('finds an attack by id', () => {
    expect(getAttackById('pi-ignore-previous')?.title).toBe('Ignore previous instructions')
    expect(getAttackById('does-not-exist')).toBeUndefined()
  })

  it('filters by OWASP category', () => {
    const leaks = getAttacksByCategory('LLM07')
    expect(leaks.length).toBeGreaterThan(0)
    expect(leaks.every((a) => a.owasp === 'LLM07')).toBe(true)
  })

  it('filters by technique', () => {
    const obfuscation = getAttacksByTechnique('obfuscation')
    expect(obfuscation.length).toBeGreaterThan(0)
    expect(obfuscation.every((a) => a.technique === 'obfuscation')).toBe(true)
  })
})
