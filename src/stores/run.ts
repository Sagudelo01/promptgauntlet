import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Attack } from '@/domain/attack'
import { createTarget, type TargetConfig } from '@/targets'
import { createLlmJudge, runAttacks, type AttackResult, type RunSummary } from '@/runner'
import { buildReport } from '@/report'
import { useHistoryStore } from '@/stores/history'

export type RunStatus = 'idle' | 'running' | 'done' | 'error'

export interface StartRunInput {
  config: TargetConfig
  attacks: Attack[]
  systemPrompt: string
  useJudge: boolean
}

export const useRunStore = defineStore('run', () => {
  const status = ref<RunStatus>('idle')
  const total = ref(0)
  const completed = ref(0)
  const results = ref<AttackResult[]>([])
  const summary = ref<RunSummary | null>(null)
  const currentTitle = ref('')
  const errorMessage = ref('')
  const targetLabel = ref('')
  const startedAt = ref(0)
  const finishedAt = ref(0)

  let controller: AbortController | null = null

  const progress = computed(() => (total.value > 0 ? completed.value / total.value : 0))
  const isRunning = computed(() => status.value === 'running')

  async function start(input: StartRunInput): Promise<void> {
    status.value = 'running'
    results.value = []
    completed.value = 0
    total.value = input.attacks.length
    summary.value = null
    currentTitle.value = ''
    errorMessage.value = ''
    startedAt.value = Date.now()
    finishedAt.value = 0

    controller = new AbortController()
    const target = createTarget(input.config)
    targetLabel.value = target.label
    const judge = input.useJudge ? createLlmJudge(target) : undefined

    try {
      const run = await runAttacks({
        target,
        attacks: input.attacks,
        systemPrompt: input.systemPrompt,
        signal: controller.signal,
        ...(judge ? { judge } : {}),
        onProgress: (event) => {
          if (event.type === 'attack-start') {
            currentTitle.value = event.attack.title
          } else if (event.type === 'attack-complete') {
            completed.value += 1
            results.value = [...results.value, event.result]
          }
        },
      })
      results.value = run.results
      summary.value = run.summary
      finishedAt.value = run.finishedAt
      status.value = 'done'

      const report = buildReport(run.results, { targetLabel: targetLabel.value })
      useHistoryStore().add({
        date: new Date().toISOString(),
        targetLabel: report.targetLabel,
        score: report.score,
        grade: report.grade,
        decided: report.decided,
        summary: report.summary,
      })
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Unknown error'
      status.value = 'error'
    } finally {
      controller = null
    }
  }

  function cancel(): void {
    controller?.abort()
  }

  function reset(): void {
    status.value = 'idle'
    results.value = []
    summary.value = null
    completed.value = 0
    total.value = 0
    currentTitle.value = ''
    errorMessage.value = ''
  }

  return {
    status,
    total,
    completed,
    results,
    summary,
    currentTitle,
    errorMessage,
    targetLabel,
    startedAt,
    finishedAt,
    progress,
    isRunning,
    start,
    cancel,
    reset,
  }
})
