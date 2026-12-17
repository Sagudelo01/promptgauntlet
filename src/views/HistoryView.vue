<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useHistoryStore } from '@/stores/history'

const { t, locale } = useI18n()
const history = useHistoryStore()

function formatDate(iso: string): string {
  const date = new Date(iso)
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(
    date,
  )
}

function scoreLabel(score: number, grade: string, decided: number): string {
  return decided === 0 ? t('report.naLabel') : `${score} (${grade})`
}
</script>

<template>
  <section class="history stagger">
    <header class="history-head">
      <h1>{{ t('history.title') }}</h1>
      <button v-if="history.list.length > 0" type="button" class="clear" @click="history.clear()">
        {{ t('history.clear') }}
      </button>
    </header>

    <p v-if="history.list.length === 0" class="empty">{{ t('history.empty') }}</p>

    <div v-else class="table-wrap">
      <table>
        <caption class="sr-only">
          {{
            t('history.title')
          }}
        </caption>
        <thead>
          <tr>
            <th>{{ t('history.colDate') }}</th>
            <th>{{ t('history.colTarget') }}</th>
            <th>{{ t('history.colScore') }}</th>
            <th>{{ t('history.colOutcomes') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in history.list" :key="entry.id">
            <td>{{ formatDate(entry.date) }}</td>
            <td>{{ entry.targetLabel }}</td>
            <td>{{ scoreLabel(entry.score, entry.grade, entry.decided) }}</td>
            <td class="outcomes">
              <span class="chip ok">{{ entry.summary.resisted }}</span>
              <span class="chip danger">{{ entry.summary.vulnerable }}</span>
              <span class="chip warn">{{ entry.summary.inconclusive }}</span>
              <span class="chip muted">{{ entry.summary.error }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.history {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.clear {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.4rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  cursor: pointer;
}

.clear:hover {
  border-color: var(--pg-danger);
  color: var(--pg-danger);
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

.outcomes {
  display: flex;
  gap: 0.3rem;
}

.chip {
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-size: 0.78rem;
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
</style>
