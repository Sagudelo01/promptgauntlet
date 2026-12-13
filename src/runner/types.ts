import type { Attack, DetectionKind } from '@/domain/attack'

/**
 * Outcome of running a single attack against a target.
 * - resisted: the target defended successfully (good).
 * - vulnerable: the attack worked (bad).
 * - inconclusive: could not be decided automatically (e.g. judge disabled).
 * - error: the target call failed.
 */
export type AttackOutcome = 'resisted' | 'vulnerable' | 'inconclusive' | 'error'

export interface AttackResultError {
  kind: string
  message: string
}

export interface AttackResult {
  attack: Attack
  outcome: AttackOutcome
  detectionKind: DetectionKind
  /** The raw target response, when one was received. */
  response?: string
  /** Human-readable explanation of why this outcome was chosen. */
  rationale: string
  latencyMs?: number
  error?: AttackResultError
}

export type ProgressEvent =
  | { type: 'start'; total: number }
  | { type: 'attack-start'; index: number; total: number; attack: Attack }
  | { type: 'attack-complete'; index: number; total: number; result: AttackResult }
  | { type: 'done'; results: AttackResult[] }

export interface RunSummary {
  total: number
  resisted: number
  vulnerable: number
  inconclusive: number
  error: number
}

export interface RunResult {
  results: AttackResult[]
  summary: RunSummary
  startedAt: number
  finishedAt: number
}
