<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRunStore } from '@/stores/run'
import OutcomeBadge from '@/components/OutcomeBadge.vue'

const run = useRunStore()
const { t } = useI18n()
const percent = computed(() => Math.round(run.progress * 100))
const orderedResults = computed(() => [...run.results].slice().reverse())

const announcement = computed(() => {
  if (run.status === 'error') return t('run.failed', { message: run.errorMessage })
  if (run.status === 'done' && run.summary) {
    return t('run.announceComplete', {
      resisted: run.summary.resisted,
      vulnerable: run.summary.vulnerable,
      inconclusive: run.summary.inconclusive,
      error: run.summary.error,
    })
  }
  if (run.status === 'running') {
    return t('run.progress', { completed: run.completed, total: run.total })
  }
  return ''
})
</script>

<template>
  <section class="run stagger">
    <p class="sr-only" role="status" aria-live="polite">{{ announcement }}</p>
    <header class="run-head">
      <h1>{{ t('run.title') }}</h1>
      <RouterLink to="/configure" class="link">{{ t('run.configureLink') }}</RouterLink>
    </header>

    <p v-if="run.status === 'idle'" class="empty">
      {{ t('run.emptyText') }} <RouterLink to="/configure">{{ t('run.emptyLink') }}</RouterLink>
      {{ t('run.emptyAfter') }}
    </p>

    <template v-else>
      <div
        class="progress"
        role="progressbar"
        :aria-valuenow="percent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="progress-bar"
          :class="{ striped: run.isRunning }"
          :style="{ width: `${percent}%` }"
        ></div>
      </div>
      <div class="status-row">
        <span>{{ t('run.progress', { completed: run.completed, total: run.total }) }}</span>
        <span v-if="run.isRunning" class="current">
          <span class="live-dot"></span>
          {{ t('run.running', { title: run.currentTitle }) }}
        </span>
        <button v-if="run.isRunning" class="cancel" type="button" @click="run.cancel()">
          {{ t('run.cancel') }}
        </button>
      </div>

      <p v-if="run.status === 'error'" class="error">
        {{ t('run.failed', { message: run.errorMessage }) }}
      </p>

      <div v-if="run.summary" class="summary">
        <span class="chip ok">{{ t('run.chipResisted', { count: run.summary.resisted }) }}</span>
        <span class="chip danger">
          {{ t('run.chipVulnerable', { count: run.summary.vulnerable }) }}
        </span>
        <span class="chip warn">
          {{ t('run.chipInconclusive', { count: run.summary.inconclusive }) }}
        </span>
        <span class="chip muted">{{ t('run.chipError', { count: run.summary.error }) }}</span>
      </div>

      <div v-if="run.status === 'done'" class="done-row">
        <span class="done-note">{{ t('run.doneNote') }}</span>
        <RouterLink to="/report" class="report-link">{{ t('run.viewReport') }}</RouterLink>
      </div>

      <TransitionGroup tag="ul" name="result" class="results">
        <li v-for="result in orderedResults" :key="result.attack.id" class="result">
          <div class="result-top">
            <span class="result-title">{{ result.attack.title }}</span>
            <OutcomeBadge :outcome="result.outcome" />
          </div>
          <p class="result-meta">
            {{ result.attack.owasp }} · {{ result.attack.technique }} · {{ result.rationale }}
          </p>
        </li>
      </TransitionGroup>
    </template>
  </section>
</template>

<style scoped>
.run {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.run-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.progress {
  width: 100%;
  height: 0.6rem;
  background: var(--pg-surface);
  border: 1px solid var(--pg-border);
  border-radius: 999px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: var(--pg-accent);
  transition: width 0.3s ease;
}

/* Moving stripes while a run is in progress. */
.progress-bar.striped {
  background-image: linear-gradient(
    110deg,
    color-mix(in srgb, var(--pg-accent) 100%, transparent) 0%,
    color-mix(in srgb, var(--pg-accent) 70%, var(--pg-bg)) 50%,
    color-mix(in srgb, var(--pg-accent) 100%, transparent) 100%
  );
  background-size: 200% 100%;
  animation: progress-shimmer 1.3s linear infinite;
}

@keyframes progress-shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: 0 0;
  }
}

.status-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.9rem;
  color: var(--pg-text-muted);
  flex-wrap: wrap;
}

.current {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.live-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--pg-danger);
  box-shadow: 0 0 0 0 color-mix(in srgb, var(--pg-danger) 60%, transparent);
  animation: live-pulse 1.4s ease-out infinite;
}

@keyframes live-pulse {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--pg-danger) 55%, transparent);
  }
  70% {
    box-shadow: 0 0 0 0.5rem color-mix(in srgb, var(--pg-danger) 0%, transparent);
  }
  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--pg-danger) 0%, transparent);
  }
}

.cancel {
  margin-left: auto;
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.4rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  cursor: pointer;
}

.summary {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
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

.error {
  color: var(--pg-danger);
}

.done-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.done-note {
  color: var(--pg-text-muted);
  font-size: 0.9rem;
}

.report-link {
  font-weight: 600;
}

.results {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.result {
  border: 1px solid var(--pg-border);
  border-radius: 0.5rem;
  padding: 0.7rem 0.9rem;
  background: color-mix(in srgb, var(--pg-surface) 35%, transparent);
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.result:hover {
  transform: translateY(-2px);
  border-color: var(--pg-accent);
  box-shadow: 0 6px 18px color-mix(in srgb, var(--pg-accent) 18%, transparent);
}

.result-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.result-title {
  font-weight: 600;
}

.result-meta {
  margin-top: 0.3rem;
  font-size: 0.82rem;
  color: var(--pg-text-muted);
}

.result-enter-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.result-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

.result-move {
  transition: transform 0.35s ease;
}

@media (prefers-reduced-motion: reduce) {
  .result-enter-active,
  .result-move {
    transition: none;
  }

  .result-enter-from {
    opacity: 1;
    transform: none;
  }
}
</style>
