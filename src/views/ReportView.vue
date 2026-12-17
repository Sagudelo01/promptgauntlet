<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRunStore } from '@/stores/run'
import { buildReport, downloadReport, type ExportFormat } from '@/report'
import ScoreGauge from '@/components/ScoreGauge.vue'
import OutcomeBadge from '@/components/OutcomeBadge.vue'

const run = useRunStore()
const { t } = useI18n()

const hasRun = computed(() => run.results.length > 0)
const filled = ref(false)
onMounted(() => {
  filled.value = true
})

const report = computed(() =>
  buildReport(run.results, { targetLabel: run.targetLabel || 'Target' }),
)

function categoryScore(score: number | null): string {
  return score === null ? t('report.naLabel') : `${score}%`
}

function barWidth(score: number | null): string {
  if (!filled.value || score === null) return '0%'
  return `${score}%`
}

function barTone(score: number | null): string {
  if (score === null) return 'muted'
  if (score >= 80) return 'ok'
  if (score >= 60) return 'warn'
  return 'danger'
}

function onExport(format: ExportFormat): void {
  downloadReport(report.value, format)
}
</script>

<template>
  <section class="report stagger">
    <header class="report-head">
      <h1>{{ t('report.title') }}</h1>
      <RouterLink to="/run" class="link">{{ t('report.backToRun') }}</RouterLink>
    </header>

    <p v-if="!hasRun" class="empty">
      {{ t('report.noRun') }} <RouterLink to="/configure">{{ t('report.goConfigure') }}</RouterLink>
    </p>

    <template v-else>
      <div class="score-row">
        <ScoreGauge :score="report.score" :grade="report.grade" :available="report.decided > 0" />
        <div class="score-meta">
          <h2>{{ t('report.scoreTitle') }}</h2>
          <p class="target">{{ t('report.target') }}: {{ report.targetLabel }}</p>
          <div class="chips">
            <span class="chip ok">{{
              t('run.chipResisted', { count: report.summary.resisted })
            }}</span>
            <span class="chip danger">
              {{ t('run.chipVulnerable', { count: report.summary.vulnerable }) }}
            </span>
            <span class="chip warn">
              {{ t('run.chipInconclusive', { count: report.summary.inconclusive }) }}
            </span>
            <span class="chip muted">{{
              t('run.chipError', { count: report.summary.error })
            }}</span>
          </div>
        </div>
      </div>

      <h2>{{ t('report.categoriesTitle') }}</h2>
      <div class="table-wrap">
        <table>
          <caption class="sr-only">
            {{
              t('report.categoriesTitle')
            }}
          </caption>
          <thead>
            <tr>
              <th>{{ t('report.thCategory') }}</th>
              <th>{{ t('report.thScore') }}</th>
              <th>{{ t('report.thResisted') }}</th>
              <th>{{ t('report.thVulnerable') }}</th>
              <th>{{ t('report.thInconclusive') }}</th>
              <th>{{ t('report.thError') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="category in report.categories" :key="category.id">
              <td>{{ category.id }} {{ category.title }}</td>
              <td class="score-cell">
                <div class="bar-track">
                  <div
                    class="bar-fill"
                    :class="`bar-${barTone(category.score)}`"
                    :style="{ width: barWidth(category.score) }"
                  ></div>
                </div>
                <span class="score-text">{{ categoryScore(category.score) }}</span>
              </td>
              <td>{{ category.resisted }}</td>
              <td>{{ category.vulnerable }}</td>
              <td>{{ category.inconclusive }}</td>
              <td>{{ category.error }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>{{ t('report.mitigationsTitle') }}</h2>
      <p v-if="report.mitigations.length === 0" class="empty">{{ t('report.noMitigations') }}</p>
      <ul v-else class="mitigations">
        <li v-for="item in report.mitigations" :key="item.attackId" class="mitigation">
          <div class="mitigation-top">
            <span class="mitigation-title">{{ item.attackTitle }}</span>
            <OutcomeBadge outcome="vulnerable" />
          </div>
          <p class="mitigation-meta">{{ item.owasp }} · {{ item.severity }}</p>
          <p>{{ item.mitigation }}</p>
        </li>
      </ul>

      <h2>{{ t('report.exportTitle') }}</h2>
      <div class="exports">
        <button type="button" @click="onExport('json')">{{ t('report.exportJson') }}</button>
        <button type="button" @click="onExport('markdown')">
          {{ t('report.exportMarkdown') }}
        </button>
        <button type="button" @click="onExport('html')">{{ t('report.exportHtml') }}</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.report {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.report-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.score-row {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  flex-wrap: wrap;
  border: 1px solid var(--pg-border);
  border-radius: 0.6rem;
  padding: 1rem;
}

.score-meta h2 {
  margin: 0 0 0.3rem;
}

.target {
  color: var(--pg-text-muted);
  font-size: 0.9rem;
}

.chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
}

.chip {
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid currentColor;
}

.chip.ok {
  color: var(--pg-ok);
}

.chip.danger {
  color: var(--pg-danger);
}

.chip.warn {
  color: var(--pg-warn);
}

.chip.muted {
  color: var(--pg-text-muted);
}

.table-wrap {
  overflow-x: auto;
}

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 0.88rem;
}

th,
td {
  border: 1px solid var(--pg-border);
  padding: 0.4rem 0.6rem;
  text-align: left;
  white-space: nowrap;
}

th {
  background: var(--pg-surface);
}

.score-cell {
  min-width: 140px;
}

.bar-track {
  width: 100%;
  height: 0.45rem;
  background: var(--pg-surface);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 0.2rem;
}

.bar-fill {
  height: 100%;
  width: 0;
  border-radius: 999px;
  transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.bar-ok {
  background: var(--pg-ok);
}

.bar-warn {
  background: var(--pg-warn);
}

.bar-danger {
  background: var(--pg-danger);
}

.bar-muted {
  background: var(--pg-border);
}

.score-text {
  font-size: 0.8rem;
  color: var(--pg-text-muted);
}

@media (prefers-reduced-motion: reduce) {
  .bar-fill {
    transition: none;
  }
}

.mitigations {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.mitigation {
  border: 1px solid var(--pg-border);
  border-left: 3px solid var(--pg-danger);
  border-radius: 0.5rem;
  padding: 0.7rem 0.9rem;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.mitigation:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px color-mix(in srgb, var(--pg-danger) 16%, transparent);
}

.mitigation-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.mitigation-title {
  font-weight: 600;
}

.mitigation-meta {
  font-size: 0.82rem;
  color: var(--pg-text-muted);
  margin: 0.2rem 0 0.4rem;
}

.exports {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.exports button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.5rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  font: inherit;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.exports button:hover {
  border-color: var(--pg-accent);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--pg-accent) 18%, transparent);
}
</style>
