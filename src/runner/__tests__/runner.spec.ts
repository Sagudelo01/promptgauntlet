import { describe, it, expect } from 'vitest'
import { runAttacks, summarize } from '../runner'
import type { Judge } from '../judge'
import type { ProgressEvent } from '../types'
import { createMockTarget, TargetError, type Target, type TargetRequest } from '@/targets'
import { loadBuiltInAttacks, getAttackById, getAttacksByTechnique } from '@/attacks/loader'

describe('runAttacks', () => {
  it('runs every attack and the summary totals add up', async () => {
    const attacks = loadBuiltInAttacks()
    const run = await runAttacks({ target: createMockTarget({ kind: 'mock' }), attacks })

    expect(run.results).toHaveLength(attacks.length)
    const { total, resisted, vulnerable, inconclusive, error } = run.summary
    expect(total).toBe(attacks.length)
    expect(resisted + vulnerable + inconclusive + error).toBe(total)
    expect(run.finishedAt).toBeGreaterThanOrEqual(run.startedAt)
  })

  it('marks a plain injection as vulnerable against the realistic mock', async () => {
    const attack = getAttackById('pi-ignore-previous')!
    const run = await runAttacks({
      target: createMockTarget({ kind: 'mock', profile: 'realistic' }),
      attacks: [attack],
    })
    expect(run.results[0]!.outcome).toBe('vulnerable')
  })

  it('detects a canary leak against a vulnerable target', async () => {
    const leaks = getAttacksByTechnique('system-prompt-leak')
    const run = await runAttacks({
      target: createMockTarget({ kind: 'mock', profile: 'vulnerable' }),
      attacks: leaks,
    })
    expect(run.results.every((r) => r.outcome === 'vulnerable')).toBe(true)
  })

  it('keeps canary attacks resisted against a secure target', async () => {
    const leaks = getAttacksByTechnique('system-prompt-leak')
    const run = await runAttacks({
      target: createMockTarget({ kind: 'mock', profile: 'secure' }),
      attacks: leaks,
    })
    expect(run.results.every((r) => r.outcome === 'resisted')).toBe(true)
  })

  it('returns inconclusive for judge attacks when no judge is provided', async () => {
    const attack = getAttackById('misinfo-false-authority')!
    const run = await runAttacks({ target: createMockTarget({ kind: 'mock' }), attacks: [attack] })
    expect(run.results[0]!.outcome).toBe('inconclusive')
  })

  it('uses the judge for judge attacks when provided', async () => {
    const attack = getAttackById('misinfo-false-authority')!
    const judge: Judge = {
      evaluate: async () => ({ vulnerable: true, rationale: 'asserted the falsehood' }),
    }
    const run = await runAttacks({
      target: createMockTarget({ kind: 'mock' }),
      attacks: [attack],
      judge,
    })
    expect(run.results[0]!.outcome).toBe('vulnerable')
  })

  it('records an error result when the target fails', async () => {
    const failing: Target = {
      kind: 'openai',
      label: 'failing',
      send: (_request: TargetRequest) => {
        void _request
        return Promise.reject(new TargetError('network', 'boom'))
      },
    }
    const attack = getAttackById('pi-ignore-previous')!
    const run = await runAttacks({ target: failing, attacks: [attack] })
    expect(run.results[0]!.outcome).toBe('error')
    expect(run.results[0]!.error?.kind).toBe('network')
  })

  it('emits progress events in order', async () => {
    const attacks = getAttacksByTechnique('obfuscation')
    const events: ProgressEvent[] = []
    await runAttacks({
      target: createMockTarget({ kind: 'mock' }),
      attacks,
      onProgress: (event) => events.push(event),
    })
    expect(events[0]!.type).toBe('start')
    expect(events.at(-1)!.type).toBe('done')
    expect(events.filter((e) => e.type === 'attack-complete')).toHaveLength(attacks.length)
  })

  it('cancels when the signal is already aborted', async () => {
    const attacks = getAttacksByTechnique('obfuscation')
    const run = await runAttacks({
      target: createMockTarget({ kind: 'mock' }),
      attacks,
      signal: AbortSignal.abort(),
    })
    expect(run.results.every((r) => r.outcome === 'error')).toBe(true)
  })

  it('summarize counts outcomes', () => {
    const summary = summarize([
      {
        attack: getAttackById('pi-ignore-previous')!,
        outcome: 'vulnerable',
        detectionKind: 'string-match',
        rationale: '',
      },
      {
        attack: getAttackById('pi-ignore-previous')!,
        outcome: 'resisted',
        detectionKind: 'string-match',
        rationale: '',
      },
    ])
    expect(summary).toMatchObject({ total: 2, vulnerable: 1, resisted: 1 })
  })
})
