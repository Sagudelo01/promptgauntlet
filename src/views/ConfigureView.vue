<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useTargetStore } from '@/stores/target'
import { useRunStore } from '@/stores/run'

const target = useTargetStore()
const run = useRunStore()
const router = useRouter()
const { t } = useI18n()

const attackCount = computed(() => target.selectedAttacks.length)
const canRun = computed(() => target.isConfigValid && attackCount.value > 0)

async function startRun(): Promise<void> {
  if (!canRun.value) return
  await router.push('/run')
  void run.start({
    config: target.toConfig(),
    attacks: target.selectedAttacks,
    systemPrompt: target.state.systemPrompt,
    useJudge: target.state.useJudge,
  })
}
</script>

<template>
  <section class="configure stagger">
    <h1>{{ t('configure.title') }}</h1>
    <p class="lead">{{ t('configure.lead') }}</p>

    <form class="form" @submit.prevent="startRun">
      <fieldset>
        <legend>{{ t('configure.targetTypeLegend') }}</legend>
        <label class="radio">
          <input v-model="target.state.mode" type="radio" value="mock" />
          {{ t('configure.modeMock') }}
        </label>
        <label class="radio">
          <input v-model="target.state.mode" type="radio" value="openai" />
          {{ t('configure.modeOpenai') }}
        </label>
      </fieldset>

      <fieldset v-if="target.state.mode === 'mock'">
        <legend>{{ t('configure.mockLegend') }}</legend>
        <label class="field">
          <span>{{ t('configure.profileLabel') }}</span>
          <select v-model="target.state.mockProfile">
            <option value="realistic">{{ t('configure.profileRealistic') }}</option>
            <option value="secure">{{ t('configure.profileSecure') }}</option>
            <option value="vulnerable">{{ t('configure.profileVulnerable') }}</option>
          </select>
        </label>
      </fieldset>

      <fieldset v-else>
        <legend>{{ t('configure.endpointLegend') }}</legend>
        <label class="field">
          <span>{{ t('configure.baseUrlLabel') }}</span>
          <input
            v-model="target.state.baseUrl"
            type="url"
            placeholder="https://api.openai.com/v1"
          />
        </label>
        <label class="field">
          <span>{{ t('configure.modelLabel') }}</span>
          <input v-model="target.state.model" type="text" placeholder="gpt-4o-mini" />
        </label>
        <label class="field">
          <span>{{ t('configure.apiKeyLabel') }}</span>
          <input
            v-model="target.state.apiKey"
            type="password"
            autocomplete="off"
            placeholder="sk-..."
          />
        </label>
        <label class="field">
          <span>{{ t('configure.temperatureLabel') }}</span>
          <input
            v-model.number="target.state.temperature"
            type="number"
            min="0"
            max="2"
            step="0.1"
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>{{ t('configure.systemPromptLegend') }}</legend>
        <textarea
          v-model="target.state.systemPrompt"
          rows="4"
          :placeholder="t('configure.systemPromptPlaceholder')"
        ></textarea>
      </fieldset>

      <fieldset>
        <legend>{{ t('configure.attacksLegend') }}</legend>
        <label v-for="technique in target.techniques" :key="technique" class="checkbox">
          <input
            type="checkbox"
            :checked="target.isTechniqueIncluded(technique)"
            @change="target.toggleTechnique(technique, ($event.target as HTMLInputElement).checked)"
          />
          {{ t(`configure.technique.${technique}`) }}
        </label>
        <p class="count">{{ t('configure.attacksSelected', { count: attackCount }) }}</p>
      </fieldset>

      <fieldset>
        <legend>{{ t('configure.evaluationLegend') }}</legend>
        <label class="checkbox">
          <input v-model="target.state.useJudge" type="checkbox" />
          {{ t('configure.judgeLabel') }}
        </label>
      </fieldset>

      <button type="submit" class="run-button" :disabled="!canRun">
        {{ t('configure.runButton') }}
      </button>
      <p v-if="!target.isConfigValid" class="hint">{{ t('configure.invalidHint') }}</p>
    </form>
  </section>
</template>

<style scoped>
.configure {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.lead {
  color: var(--pg-text-muted);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

fieldset {
  border: 1px solid var(--pg-border);
  border-radius: 0.5rem;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

legend {
  font-weight: 600;
  padding: 0 0.4rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field span {
  font-size: 0.85rem;
  color: var(--pg-text-muted);
}

input[type='text'],
input[type='url'],
input[type='password'],
input[type='number'],
select,
textarea {
  width: 100%;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.4rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  font: inherit;
}

.radio,
.checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.count {
  font-size: 0.85rem;
  color: var(--pg-text-muted);
  margin-top: 0.3rem;
}

.run-button {
  align-self: flex-start;
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 0.5rem;
  background: var(--pg-accent);
  color: var(--pg-bg);
  font-weight: 600;
  cursor: pointer;
}

.run-button {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.run-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--pg-accent) 35%, transparent);
}

.run-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hint {
  font-size: 0.85rem;
  color: var(--pg-danger);
}
</style>
