import type { OwaspCategoryId } from '@/domain/owasp'
import type { Severity } from '@/domain/attack'
import type { RunSummary } from '@/runner'

export interface CategoryReport {
  id: OwaspCategoryId
  title: string
  total: number
  resisted: number
  vulnerable: number
  inconclusive: number
  error: number
  /** Resisted share of decided attacks, 0-100, or null when none were decided. */
  score: number | null
}

export interface MitigationItem {
  attackId: string
  attackTitle: string
  owasp: OwaspCategoryId
  severity: Severity
  mitigation: string
}

export type Grade = 'A' | 'B' | 'C' | 'D' | 'F' | 'N/A'

export interface ReportModel {
  generatedAt: string
  targetLabel: string
  /** Overall severity-weighted resilience score, 0-100. */
  score: number
  grade: Grade
  /** Number of attacks with a decided outcome (resisted or vulnerable). */
  decided: number
  summary: RunSummary
  categories: CategoryReport[]
  mitigations: MitigationItem[]
}
