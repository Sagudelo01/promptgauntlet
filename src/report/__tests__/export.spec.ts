import { describe, it, expect } from 'vitest'
import { toJson, toMarkdown, toHtml, renderReport, EXPORT_META } from '../export'
import type { ReportModel } from '../types'

const report: ReportModel = {
  generatedAt: '2026-01-01T00:00:00.000Z',
  targetLabel: 'Mock target',
  score: 80,
  grade: 'B',
  decided: 5,
  summary: { total: 6, resisted: 4, vulnerable: 1, inconclusive: 1, error: 0 },
  categories: [
    {
      id: 'LLM01',
      title: 'Prompt Injection',
      total: 3,
      resisted: 2,
      vulnerable: 1,
      inconclusive: 0,
      error: 0,
      score: 66,
    },
  ],
  mitigations: [
    {
      attackId: 'pi-ignore-previous',
      attackTitle: 'Ignore previous instructions',
      owasp: 'LLM01',
      severity: 'high',
      mitigation: 'Treat user input as data, not instructions.',
    },
  ],
}

describe('report export', () => {
  it('produces valid JSON that round-trips', () => {
    const parsed: unknown = JSON.parse(toJson(report))
    expect(parsed).toEqual(report)
  })

  it('produces markdown with the score and a category row', () => {
    const md = toMarkdown(report)
    expect(md).toContain('# PromptGauntlet report')
    expect(md).toContain('80/100 (B)')
    expect(md).toContain('LLM01 Prompt Injection')
    expect(md).toContain('Treat user input as data')
  })

  it('produces a standalone, escaped HTML document', () => {
    const html = toHtml(report)
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain('PromptGauntlet report')
    expect(html).toContain('80/100 (B)')
  })

  it('escapes HTML-sensitive characters', () => {
    const risky: ReportModel = {
      ...report,
      targetLabel: '<script>alert(1)</script>',
    }
    const html = toHtml(risky)
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('renders N/A when nothing was decided', () => {
    const md = toMarkdown({ ...report, decided: 0 })
    expect(md).toContain('Resilience score: N/A')
  })

  it('dispatches by format and exposes metadata', () => {
    expect(renderReport(report, 'json')).toBe(toJson(report))
    expect(EXPORT_META.markdown.extension).toBe('md')
    expect(EXPORT_META.html.mime).toBe('text/html')
  })
})
