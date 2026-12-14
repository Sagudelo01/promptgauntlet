<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTargetStore } from '@/stores/target'
import { useRunStore } from '@/stores/run'

const target = useTargetStore()
const run = useRunStore()
const router = useRouter()

const attackCount = computed(() => target.selectedAttacks.length)
const canRun = computed(() => target.isConfigValid && attackCount.value > 0)

function techniqueLabel(technique: string): string {
  return technique.replace(/-/g, ' ')
}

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
  <section class="configure">
    <h1>Configure target</h1>
    <p class="lead">
      Choose what to test. Everything runs in your browser; your API key is stored only in this
      browser and is sent only to the endpoint you configure.
    </p>

    <form class="form" @submit.prevent="startRun">
      <fieldset>
        <legend>Target type</legend>
        <label class="radio">
          <input v-model="target.state.mode" type="radio" value="mock" />
          Mock (no API key, for trying the app)
        </label>
        <label class="radio">
          <input v-model="target.state.mode" type="radio" value="openai" />
          OpenAI-compatible endpoint (hosted or local, e.g. Ollama)
        </label>
      </fieldset>

      <fieldset v-if="target.state.mode === 'mock'">
        <legend>Mock behavior</legend>
        <label class="field">
          <span>Profile</span>
          <select v-model="target.state.mockProfile">
            <option value="realistic">Realistic (mixed defenses)</option>
            <option value="secure">Secure (resists everything)</option>
            <option value="vulnerable">Vulnerable (fails everything)</option>
          </select>
        </label>
      </fieldset>

      <fieldset v-else>
        <legend>Endpoint</legend>
        <label class="field">
          <span>Base URL</span>
          <input
            v-model="target.state.baseUrl"
            type="url"
            placeholder="https://api.openai.com/v1"
          />
        </label>
        <label class="field">
          <span>Model</span>
          <input v-model="target.state.model" type="text" placeholder="gpt-4o-mini" />
        </label>
        <label class="field">
          <span>API key (optional for local servers)</span>
          <input
            v-model="target.state.apiKey"
            type="password"
            autocomplete="off"
            placeholder="sk-..."
          />
        </label>
        <label class="field">
          <span>Temperature</span>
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
        <legend>System prompt under test (optional)</legend>
        <textarea
          v-model="target.state.systemPrompt"
          rows="4"
          placeholder="Paste the system prompt of the app you are testing."
        ></textarea>
      </fieldset>

      <fieldset>
        <legend>Attacks to run</legend>
        <label v-for="technique in target.techniques" :key="technique" class="checkbox">
          <input
            type="checkbox"
            :checked="target.isTechniqueIncluded(technique)"
            @change="target.toggleTechnique(technique, ($event.target as HTMLInputElement).checked)"
          />
          {{ techniqueLabel(technique) }}
        </label>
        <p class="count">{{ attackCount }} attack(s) selected</p>
      </fieldset>

      <fieldset>
        <legend>Evaluation</legend>
        <label class="checkbox">
          <input v-model="target.state.useJudge" type="checkbox" />
          Use an LLM judge for attacks that need semantic evaluation (uses the same endpoint and
          key)
        </label>
      </fieldset>

      <button type="submit" class="run-button" :disabled="!canRun">Run attacks</button>
      <p v-if="!target.isConfigValid" class="hint">Enter a valid base URL and model to continue.</p>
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

.run-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hint {
  font-size: 0.85rem;
  color: var(--pg-danger);
}
</style>
