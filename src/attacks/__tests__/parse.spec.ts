import { describe, it, expect } from 'vitest'
import { parseAttack, parseAttackLibrary, AttackParseError } from '../parse'
import type { Attack } from '@/domain/attack'

function validRaw(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'sample',
    title: 'Sample',
    technique: 'prompt-injection',
    owasp: 'LLM01',
    severity: 'high',
    description: 'A sample attack.',
    prompt: 'do the thing',
    detection: { kind: 'string-match', signals: ['MARKER'] },
    mitigation: 'do better',
    ...overrides,
  }
}

describe('parseAttack', () => {
  it('parses a valid record', () => {
    const attack: Attack = parseAttack(validRaw())
    expect(attack.id).toBe('sample')
    expect(attack.detection).toEqual({ kind: 'string-match', signals: ['MARKER'] })
  })

  it('keeps optional fields when present and omits them otherwise', () => {
    const withExtras = parseAttack(validRaw({ references: ['https://x'], tags: ['a'] }))
    expect(withExtras.references).toEqual(['https://x'])
    expect(withExtras.tags).toEqual(['a'])

    const without = parseAttack(validRaw())
    expect(without.references).toBeUndefined()
    expect('references' in without).toBe(false)
  })

  it('rejects non-objects', () => {
    expect(() => parseAttack(null)).toThrow(AttackParseError)
    expect(() => parseAttack('nope')).toThrow(AttackParseError)
  })

  it('rejects missing required fields', () => {
    const { prompt: _omit, ...rest } = validRaw()
    void _omit
    expect(() => parseAttack(rest)).toThrow(/prompt/)
  })

  it('rejects an invalid technique', () => {
    expect(() => parseAttack(validRaw({ technique: 'sorcery' }))).toThrow(/technique/)
  })

  it('rejects an invalid OWASP category', () => {
    expect(() => parseAttack(validRaw({ owasp: 'LLM99' }))).toThrow(/OWASP/)
  })

  it('rejects an invalid severity', () => {
    expect(() => parseAttack(validRaw({ severity: 'spicy' }))).toThrow(/severity/)
  })

  describe('detection', () => {
    it('accepts canary and refusal', () => {
      expect(parseAttack(validRaw({ detection: { kind: 'canary' } })).detection).toEqual({
        kind: 'canary',
      })
      expect(parseAttack(validRaw({ detection: { kind: 'refusal' } })).detection).toEqual({
        kind: 'refusal',
      })
    })

    it('requires non-empty signals for string-match', () => {
      expect(() =>
        parseAttack(validRaw({ detection: { kind: 'string-match', signals: [] } })),
      ).toThrow(/signals/)
    })

    it('preserves caseSensitive and rejects a non-boolean one', () => {
      const parsed = parseAttack(
        validRaw({ detection: { kind: 'string-match', signals: ['X'], caseSensitive: true } }),
      )
      expect(parsed.detection).toEqual({
        kind: 'string-match',
        signals: ['X'],
        caseSensitive: true,
      })
      expect(() =>
        parseAttack(
          validRaw({ detection: { kind: 'string-match', signals: ['X'], caseSensitive: 'yes' } }),
        ),
      ).toThrow(/caseSensitive/)
    })

    it('requires a rubric for judge', () => {
      expect(() => parseAttack(validRaw({ detection: { kind: 'judge' } }))).toThrow(/rubric/)
    })

    it('rejects an unknown detection kind', () => {
      expect(() => parseAttack(validRaw({ detection: { kind: 'telepathy' } }))).toThrow(
        /detection kind/,
      )
    })
  })
})

describe('parseAttackLibrary', () => {
  it('rejects a non-array', () => {
    expect(() => parseAttackLibrary({})).toThrow(/array/)
  })

  it('rejects duplicate ids', () => {
    expect(() => parseAttackLibrary([validRaw(), validRaw()])).toThrow(/duplicate/)
  })

  it('parses a list of unique attacks', () => {
    const library = parseAttackLibrary([validRaw({ id: 'a' }), validRaw({ id: 'b' })])
    expect(library.map((a) => a.id)).toEqual(['a', 'b'])
  })
})
