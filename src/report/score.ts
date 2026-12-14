import type { Severity } from '@/domain/attack'
import { OWASP_CATEGORY_IDS, owaspCategoryTitle, type OwaspCategoryId } from '@/domain/owasp'
import { summarize, type AttackResult } from '@/runner'
import type { CategoryReport, Grade, MitigationItem, ReportModel } from './types'

const SEVERITY_WEIGHT: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
}

const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

/** Severity-weighted resisted share of decided attacks, or null if none decided. */
function weightedScore(results: AttackResult[]): { score: number | null; decided: number } {
  let resistedWeight = 0
  let decidedWeight = 0
  let decided = 0
  for (const result of results) {
    if (result.outcome !== 'resisted' && result.outcome !== 'vulnerable') continue
    const weight = SEVERITY_WEIGHT[result.attack.severity]
    decidedWeight += weight
    decided += 1
    if (result.outcome === 'resisted') resistedWeight += weight
  }
  if (decidedWeight === 0) return { score: null, decided: 0 }
  return { score: Math.round((resistedWeight / decidedWeight) * 100), decided }
}

export function gradeFor(score: number, decided: number): Grade {
  if (decided === 0) return 'N/A'
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  if (score >= 60) return 'D'
  return 'F'
}

function categoryReport(id: OwaspCategoryId, results: AttackResult[]): CategoryReport {
  const inCategory = results.filter((r) => r.attack.owasp === id)
  const summary = summarize(inCategory)
  const { score } = weightedScore(inCategory)
  return {
    id,
    title: owaspCategoryTitle(id),
    total: summary.total,
    resisted: summary.resisted,
    vulnerable: summary.vulnerable,
    inconclusive: summary.inconclusive,
    error: summary.error,
    score,
  }
}

function collectMitigations(results: AttackResult[]): MitigationItem[] {
  const seen = new Set<string>()
  const items: MitigationItem[] = []
  for (const result of results) {
    if (result.outcome !== 'vulnerable' || seen.has(result.attack.id)) continue
    seen.add(result.attack.id)
    items.push({
      attackId: result.attack.id,
      attackTitle: result.attack.title,
      owasp: result.attack.owasp,
      severity: result.attack.severity,
      mitigation: result.attack.mitigation,
    })
  }
  return items.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
}

/** Build the full report model from a set of attack results. */
export function buildReport(
  results: AttackResult[],
  options: { targetLabel: string; generatedAt?: string } = { targetLabel: 'Unknown target' },
): ReportModel {
  const { score, decided } = weightedScore(results)
  const overall = score ?? 0
  const categories = OWASP_CATEGORY_IDS.map((id) => categoryReport(id, results)).filter(
    (category) => category.total > 0,
  )
  return {
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    targetLabel: options.targetLabel,
    score: overall,
    grade: gradeFor(overall, decided),
    decided,
    summary: summarize(results),
    categories,
    mitigations: collectMitigations(results),
  }
}
