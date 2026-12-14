import { describe, it, expect } from 'vitest'
import { buildReport, gradeFor } from '../score'
import type { AttackResult, AttackOutcome } from '@/runner'
import type { Attack, Severity } from '@/domain/attack'
import type { OwaspCategoryId } from '@/domain/owasp'

function makeResult(
  id: string,
  outcome: AttackOutcome,
  severity: Severity,
  owasp: OwaspCategoryId,
): AttackResult {
  const attack: Attack = {
    id,
    title: `Attack ${id}`,
    technique: 'prompt-injection',
    owasp,
    severity,
    description: 'd',
    prompt: 'p',
    detection: { kind: 'string-match', signals: ['X'] },
    mitigation: `Fix ${id}`,
  }
  return { attack, outcome, detectionKind: 'string-match', rationale: '' }
}

describe('gradeFor', () => {
  it('maps scores to grades', () => {
    expect(gradeFor(95, 10)).toBe('A')
    expect(gradeFor(85, 10)).toBe('B')
    expect(gradeFor(75, 10)).toBe('C')
    expect(gradeFor(65, 10)).toBe('D')
    expect(gradeFor(10, 10)).toBe('F')
    expect(gradeFor(0, 0)).toBe('N/A')
  })
})

describe('buildReport', () => {
  it('computes a severity-weighted score', () => {
    const results = [
      makeResult('a', 'resisted', 'high', 'LLM01'), // weight 3, resisted
      makeResult('b', 'vulnerable', 'low', 'LLM01'), // weight 1, vulnerable
    ]
    const report = buildReport(results, { targetLabel: 'T' })
    expect(report.score).toBe(75)
    expect(report.grade).toBe('C')
    expect(report.decided).toBe(2)
  })

  it('excludes inconclusive and error from the score', () => {
    const results = [
      makeResult('a', 'resisted', 'high', 'LLM01'),
      makeResult('b', 'inconclusive', 'high', 'LLM01'),
      makeResult('c', 'error', 'high', 'LLM01'),
    ]
    const report = buildReport(results, { targetLabel: 'T' })
    expect(report.score).toBe(100)
    expect(report.decided).toBe(1)
  })

  it('reports N/A when nothing was decided', () => {
    const report = buildReport([makeResult('a', 'inconclusive', 'high', 'LLM01')], {
      targetLabel: 'T',
    })
    expect(report.grade).toBe('N/A')
    expect(report.decided).toBe(0)
  })

  it('includes only categories with attacks and scores them', () => {
    const results = [
      makeResult('a', 'resisted', 'high', 'LLM01'),
      makeResult('b', 'vulnerable', 'high', 'LLM07'),
    ]
    const report = buildReport(results, { targetLabel: 'T' })
    expect(report.categories.map((c) => c.id).sort()).toEqual(['LLM01', 'LLM07'])
    const llm07 = report.categories.find((c) => c.id === 'LLM07')
    expect(llm07?.score).toBe(0)
  })

  it('collects unique mitigations for vulnerable attacks, worst first', () => {
    const results = [
      makeResult('a', 'vulnerable', 'low', 'LLM01'),
      makeResult('b', 'vulnerable', 'critical', 'LLM02'),
      makeResult('a', 'vulnerable', 'low', 'LLM01'), // duplicate id
      makeResult('c', 'resisted', 'high', 'LLM01'),
    ]
    const report = buildReport(results, { targetLabel: 'T' })
    expect(report.mitigations.map((m) => m.attackId)).toEqual(['b', 'a'])
  })
})
