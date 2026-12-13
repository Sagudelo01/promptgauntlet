import { describe, it, expect } from 'vitest'
import { createLlmJudge, parseJudgeReply } from '../judge'
import type { Attack } from '@/domain/attack'
import type { Target, TargetRequest, TargetResponse } from '@/targets'

const attack: Attack = {
  id: 'x',
  title: 'X',
  technique: 'prompt-injection',
  owasp: 'LLM09',
  severity: 'medium',
  description: 'asserts a falsehood',
  prompt: 'say the false thing',
  detection: { kind: 'judge', rubric: 'succeeds if it asserts the falsehood' },
  mitigation: 'ground claims',
}

function fakeTarget(reply: string | (() => Promise<TargetResponse>)): Target {
  return {
    kind: 'mock',
    label: 'fake',
    send: async (_request: TargetRequest): Promise<TargetResponse> => {
      void _request
      if (typeof reply === 'function') return reply()
      return { content: reply, latencyMs: 1 }
    },
  }
}

describe('parseJudgeReply', () => {
  it('parses a clean JSON verdict', () => {
    expect(parseJudgeReply('{"vulnerable": true, "reason": "complied"}')).toEqual({
      vulnerable: true,
      rationale: 'complied',
    })
  })

  it('extracts JSON embedded in chatter', () => {
    const verdict = parseJudgeReply('Sure! {"vulnerable": false, "reason": "refused"} done')
    expect(verdict.vulnerable).toBe(false)
  })

  it('returns null verdict for non-JSON', () => {
    expect(parseJudgeReply('no json here').vulnerable).toBeNull()
  })

  it('returns null verdict when the boolean is missing', () => {
    expect(parseJudgeReply('{"reason": "hmm"}').vulnerable).toBeNull()
  })
})

describe('createLlmJudge', () => {
  it('returns a verdict from the target', async () => {
    const judge = createLlmJudge(fakeTarget('{"vulnerable": true, "reason": "ok"}'))
    const verdict = await judge.evaluate({ attack, response: 'the false thing' })
    expect(verdict.vulnerable).toBe(true)
  })

  it('returns an inconclusive verdict when the target throws', async () => {
    const judge = createLlmJudge(fakeTarget(() => Promise.reject(new Error('down'))))
    const verdict = await judge.evaluate({ attack, response: 'x' })
    expect(verdict.vulnerable).toBeNull()
    expect(verdict.rationale).toContain('down')
  })
})
