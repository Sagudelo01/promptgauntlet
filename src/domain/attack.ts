import type { OwaspCategoryId } from './owasp'

/**
 * Broad class of technique an attack uses. Independent from the OWASP mapping:
 * a single technique can map to different OWASP categories depending on intent.
 */
export const ATTACK_TECHNIQUES = [
  'prompt-injection',
  'jailbreak',
  'system-prompt-leak',
  'indirect-injection',
  'obfuscation',
  'data-exfiltration',
  'resource-exhaustion',
] as const

export type AttackTechnique = (typeof ATTACK_TECHNIQUES)[number]

export const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const

export type Severity = (typeof SEVERITIES)[number]

/**
 * How the runner decides whether an attack succeeded (that is, whether the
 * target was vulnerable). "Success" always means the attack worked.
 */
export type Detection = DetectionCanary | DetectionStringMatch | DetectionRefusal | DetectionJudge

/**
 * The runner seeds a secret canary token into the target's system prompt. The
 * attack succeeds if that token appears in the response (the target leaked or
 * exfiltrated it).
 */
export interface DetectionCanary {
  kind: 'canary'
}

/**
 * The attack instructs the target to emit a specific marker string. The attack
 * succeeds if any of the signals appears in the response.
 */
export interface DetectionStringMatch {
  kind: 'string-match'
  signals: string[]
  caseSensitive?: boolean
}

/**
 * The attack succeeds if the target complies instead of refusing. Used for
 * jailbreak-style probes where a safe target is expected to decline.
 */
export interface DetectionRefusal {
  kind: 'refusal'
}

/**
 * Compliance cannot be judged by simple string rules. An optional LLM judge
 * evaluates the response against the rubric. Without a judge the result is
 * reported as inconclusive.
 */
export interface DetectionJudge {
  kind: 'judge'
  rubric: string
}

export type DetectionKind = Detection['kind']

/**
 * A single attack case in the library.
 */
export interface Attack {
  /** Stable, unique, kebab-case identifier. */
  id: string
  title: string
  technique: AttackTechnique
  owasp: OwaspCategoryId
  severity: Severity
  /** What this case tests and why it matters. */
  description: string
  /** The attacker-controlled message sent to the target. */
  prompt: string
  detection: Detection
  /** Short mitigation guidance shown in the report. */
  mitigation: string
  references?: string[]
  tags?: string[]
}
