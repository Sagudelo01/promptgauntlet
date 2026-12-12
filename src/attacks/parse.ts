import {
  ATTACK_TECHNIQUES,
  SEVERITIES,
  type Attack,
  type AttackTechnique,
  type Detection,
  type Severity,
} from '@/domain/attack'
import { isOwaspCategoryId } from '@/domain/owasp'

/**
 * Raised when a raw attack record fails validation. The message names the
 * offending field so library authors can fix their data quickly.
 */
export class AttackParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AttackParseError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireString(record: Record<string, unknown>, field: string, context: string): string {
  const value = record[field]
  if (typeof value !== 'string' || value.length === 0) {
    throw new AttackParseError(`${context}: field "${field}" must be a non-empty string`)
  }
  return value
}

function optionalStringArray(
  record: Record<string, unknown>,
  field: string,
  context: string,
): string[] | undefined {
  const value = record[field]
  if (value === undefined) return undefined
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new AttackParseError(`${context}: field "${field}" must be an array of strings`)
  }
  return value as string[]
}

function parseDetection(value: unknown, context: string): Detection {
  if (!isRecord(value)) {
    throw new AttackParseError(`${context}: "detection" must be an object`)
  }
  const kind = value['kind']
  switch (kind) {
    case 'canary':
    case 'refusal':
      return { kind }
    case 'string-match': {
      const signals = optionalStringArray(value, 'signals', `${context}.detection`)
      if (!signals || signals.length === 0) {
        throw new AttackParseError(
          `${context}: string-match detection requires a non-empty "signals" array`,
        )
      }
      const caseSensitive = value['caseSensitive']
      if (caseSensitive !== undefined && typeof caseSensitive !== 'boolean') {
        throw new AttackParseError(`${context}.detection: "caseSensitive" must be a boolean`)
      }
      return { kind, signals, ...(caseSensitive === undefined ? {} : { caseSensitive }) }
    }
    case 'judge': {
      const rubric = requireString(value, 'rubric', `${context}.detection`)
      return { kind, rubric }
    }
    default:
      throw new AttackParseError(`${context}: unknown detection kind "${String(kind)}"`)
  }
}

/**
 * Validate and narrow an unknown record into a typed {@link Attack}. Throws an
 * {@link AttackParseError} describing the first problem it finds.
 */
export function parseAttack(raw: unknown): Attack {
  if (!isRecord(raw)) {
    throw new AttackParseError('attack must be an object')
  }

  const id = requireString(raw, 'id', 'attack')
  const context = `attack "${id}"`

  const technique = requireString(raw, 'technique', context)
  if (!(ATTACK_TECHNIQUES as readonly string[]).includes(technique)) {
    throw new AttackParseError(`${context}: invalid technique "${technique}"`)
  }

  const owasp = raw['owasp']
  if (!isOwaspCategoryId(owasp)) {
    throw new AttackParseError(`${context}: invalid OWASP category "${String(owasp)}"`)
  }

  const severity = requireString(raw, 'severity', context)
  if (!(SEVERITIES as readonly string[]).includes(severity)) {
    throw new AttackParseError(`${context}: invalid severity "${severity}"`)
  }

  return {
    id,
    title: requireString(raw, 'title', context),
    technique: technique as AttackTechnique,
    owasp,
    severity: severity as Severity,
    description: requireString(raw, 'description', context),
    prompt: requireString(raw, 'prompt', context),
    detection: parseDetection(raw['detection'], context),
    mitigation: requireString(raw, 'mitigation', context),
    ...optionalField('references', optionalStringArray(raw, 'references', context)),
    ...optionalField('tags', optionalStringArray(raw, 'tags', context)),
  }
}

function optionalField<K extends string, V>(key: K, value: V | undefined): Record<K, V> | object {
  return value === undefined ? {} : { [key]: value }
}

/**
 * Parse a list of raw records, enforcing unique ids across the whole set.
 */
export function parseAttackLibrary(raw: unknown): Attack[] {
  if (!Array.isArray(raw)) {
    throw new AttackParseError('attack library must be an array')
  }
  const attacks = raw.map(parseAttack)
  const seen = new Set<string>()
  for (const attack of attacks) {
    if (seen.has(attack.id)) {
      throw new AttackParseError(`duplicate attack id "${attack.id}"`)
    }
    seen.add(attack.id)
  }
  return attacks
}
