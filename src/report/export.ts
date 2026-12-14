import type { CategoryReport, MitigationItem, ReportModel } from './types'

export type ExportFormat = 'json' | 'markdown' | 'html'

function scoreLabel(report: ReportModel): string {
  return report.decided === 0 ? 'N/A' : `${report.score}/100 (${report.grade})`
}

function categoryScoreLabel(category: CategoryReport): string {
  return category.score === null ? 'N/A' : `${category.score}%`
}

export function toJson(report: ReportModel): string {
  return JSON.stringify(report, null, 2)
}

export function toMarkdown(report: ReportModel): string {
  const lines: string[] = []
  lines.push('# PromptGauntlet report')
  lines.push('')
  lines.push(`- Target: ${report.targetLabel}`)
  lines.push(`- Generated: ${report.generatedAt}`)
  lines.push(`- Resilience score: ${scoreLabel(report)}`)
  lines.push(
    `- Outcomes: ${report.summary.resisted} resisted, ${report.summary.vulnerable} vulnerable, ${report.summary.inconclusive} inconclusive, ${report.summary.error} error`,
  )
  lines.push('')
  lines.push('## Results by OWASP category')
  lines.push('')
  lines.push('| Category | Score | Resisted | Vulnerable | Inconclusive | Error |')
  lines.push('| --- | --- | --- | --- | --- | --- |')
  for (const category of report.categories) {
    lines.push(
      `| ${category.id} ${category.title} | ${categoryScoreLabel(category)} | ${category.resisted} | ${category.vulnerable} | ${category.inconclusive} | ${category.error} |`,
    )
  }
  lines.push('')
  lines.push('## Mitigations')
  lines.push('')
  if (report.mitigations.length === 0) {
    lines.push('No vulnerabilities were found. No mitigations required.')
  } else {
    for (const item of report.mitigations) {
      lines.push(`### ${item.attackTitle} (${item.owasp}, ${item.severity})`)
      lines.push('')
      lines.push(item.mitigation)
      lines.push('')
    }
  }
  lines.push('---')
  lines.push('Defensive use only. Test only applications you own or are authorized to assess.')
  return lines.join('\n')
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function toHtml(report: ReportModel): string {
  const rows = report.categories
    .map(
      (category) =>
        `<tr><td>${escapeHtml(`${category.id} ${category.title}`)}</td><td>${categoryScoreLabel(
          category,
        )}</td><td>${category.resisted}</td><td>${category.vulnerable}</td><td>${category.inconclusive}</td><td>${category.error}</td></tr>`,
    )
    .join('\n')

  const mitigations =
    report.mitigations.length === 0
      ? '<p>No vulnerabilities were found. No mitigations required.</p>'
      : report.mitigations
          .map(
            (item: MitigationItem) =>
              `<section class="m"><h3>${escapeHtml(item.attackTitle)} <small>(${escapeHtml(
                item.owasp,
              )}, ${escapeHtml(item.severity)})</small></h3><p>${escapeHtml(item.mitigation)}</p></section>`,
          )
          .join('\n')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>PromptGauntlet report</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 2rem auto; max-width: 820px; padding: 0 1rem; line-height: 1.6; }
  h1 { margin-bottom: 0.25rem; }
  .meta { color: #666; font-size: 0.9rem; }
  .score { font-size: 2.5rem; font-weight: 700; margin: 1rem 0; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
  th, td { border: 1px solid #ccc; padding: 0.4rem 0.6rem; text-align: left; font-size: 0.9rem; }
  th { background: rgba(127,127,127,0.1); }
  .m { border-left: 3px solid #999; padding-left: 0.8rem; margin: 0.8rem 0; }
  footer { margin-top: 2rem; color: #666; font-size: 0.85rem; border-top: 1px solid #ccc; padding-top: 0.8rem; }
</style>
</head>
<body>
<h1>PromptGauntlet report</h1>
<p class="meta">Target: ${escapeHtml(report.targetLabel)} &middot; Generated: ${escapeHtml(report.generatedAt)}</p>
<div class="score">${escapeHtml(scoreLabel(report))}</div>
<p>${report.summary.resisted} resisted &middot; ${report.summary.vulnerable} vulnerable &middot; ${report.summary.inconclusive} inconclusive &middot; ${report.summary.error} error</p>
<h2>Results by OWASP category</h2>
<table>
<thead><tr><th>Category</th><th>Score</th><th>Resisted</th><th>Vulnerable</th><th>Inconclusive</th><th>Error</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<h2>Mitigations</h2>
${mitigations}
<footer>Defensive use only. Test only applications you own or are authorized to assess.</footer>
</body>
</html>`
}

export function renderReport(report: ReportModel, format: ExportFormat): string {
  switch (format) {
    case 'json':
      return toJson(report)
    case 'markdown':
      return toMarkdown(report)
    case 'html':
      return toHtml(report)
  }
}

export const EXPORT_META: Record<ExportFormat, { extension: string; mime: string }> = {
  json: { extension: 'json', mime: 'application/json' },
  markdown: { extension: 'md', mime: 'text/markdown' },
  html: { extension: 'html', mime: 'text/html' },
}

/** Trigger a client-side download of the rendered report. */
export function downloadReport(report: ReportModel, format: ExportFormat): void {
  const { extension, mime } = EXPORT_META[format]
  const content = renderReport(report, format)
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `promptgauntlet-report.${extension}`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
