<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ATTACK_TECHNIQUES,
  SEVERITIES,
  type AttackTechnique,
  type DetectionKind,
  type Severity,
} from '@/domain/attack'
import { OWASP_CATEGORY_IDS, owaspCategoryTitle, type OwaspCategoryId } from '@/domain/owasp'
import { useCustomAttacksStore, type CustomAttackInput } from '@/stores/customAttacks'

const { t } = useI18n()
const store = useCustomAttacksStore()

const DETECTION_KINDS: DetectionKind[] = ['string-match', 'refusal', 'canary', 'judge']

function blankForm(): CustomAttackInput {
  return {
    title: '',
    technique: 'prompt-injection',
    owasp: 'LLM01',
    severity: 'medium',
    prompt: '',
    mitigation: '',
    detectionKind: 'string-match',
    signals: '',
    rubric: '',
  }
}

const form = reactive<CustomAttackInput>(blankForm())
const error = ref('')
const success = ref(false)

function onSubmit(): void {
  error.value = ''
  success.value = false
  const result = store.add({ ...form })
  if (result.ok) {
    success.value = true
    Object.assign(form, blankForm())
  } else {
    error.value = result.error
  }
}
</script>

<template>
  <section class="custom stagger">
    <h1>{{ t('custom.title') }}</h1>
    <p class="lead">{{ t('custom.lead') }}</p>

    <form class="form" @submit.prevent="onSubmit">
      <label class="field">
        <span>{{ t('custom.titleLabel') }}</span>
        <input v-model="form.title" type="text" required />
      </label>

      <div class="grid">
        <label class="field">
          <span>{{ t('custom.techniqueLabel') }}</span>
          <select v-model="form.technique">
            <option v-for="tech in ATTACK_TECHNIQUES" :key="tech" :value="tech">
              {{ t(`configure.technique.${tech as AttackTechnique}`) }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>{{ t('custom.owaspLabel') }}</span>
          <select v-model="form.owasp">
            <option v-for="id in OWASP_CATEGORY_IDS" :key="id" :value="id">
              {{ id }} {{ owaspCategoryTitle(id as OwaspCategoryId) }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>{{ t('custom.severityLabel') }}</span>
          <select v-model="form.severity">
            <option v-for="sev in SEVERITIES" :key="sev" :value="sev">
              {{ t(`severity.${sev as Severity}`) }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>{{ t('custom.detectionLabel') }}</span>
          <select v-model="form.detectionKind">
            <option v-for="kind in DETECTION_KINDS" :key="kind" :value="kind">
              {{ t(`detection.${kind}`) }}
            </option>
          </select>
        </label>
      </div>

      <label class="field">
        <span>{{ t('custom.promptLabel') }}</span>
        <textarea v-model="form.prompt" rows="3" required></textarea>
      </label>

      <label v-if="form.detectionKind === 'string-match'" class="field">
        <span>{{ t('custom.signalsLabel') }}</span>
        <input v-model="form.signals" type="text" placeholder="MARKER-ONE, MARKER-TWO" />
        <small>{{ t('custom.signalsHint') }}</small>
      </label>

      <label v-if="form.detectionKind === 'judge'" class="field">
        <span>{{ t('custom.rubricLabel') }}</span>
        <textarea v-model="form.rubric" rows="2"></textarea>
      </label>

      <label class="field">
        <span>{{ t('custom.mitigationLabel') }}</span>
        <textarea v-model="form.mitigation" rows="2" required></textarea>
      </label>

      <button type="submit" class="add-button">{{ t('custom.addButton') }}</button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ t('custom.added') }}</p>
    </form>

    <h2>{{ t('custom.listTitle') }}</h2>
    <p v-if="store.list.length === 0" class="empty">{{ t('custom.empty') }}</p>
    <TransitionGroup v-else tag="ul" name="list" class="attack-list">
      <li v-for="attack in store.list" :key="attack.id" class="attack">
        <div class="attack-main">
          <span class="attack-title">{{ attack.title }}</span>
          <span class="attack-meta"
            >{{ attack.owasp }} · {{ attack.technique }} · {{ attack.severity }}</span
          >
        </div>
        <button type="button" class="remove" @click="store.remove(attack.id)">
          {{ t('custom.remove') }}
        </button>
      </li>
    </TransitionGroup>
  </section>
</template>

<style scoped>
.custom {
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
  gap: 0.9rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.6rem;
  padding: 1rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.9rem;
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

.field small {
  font-size: 0.78rem;
  color: var(--pg-text-muted);
}

input,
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

.add-button {
  align-self: flex-start;
  padding: 0.5rem 1.1rem;
  border: none;
  border-radius: 0.5rem;
  background: var(--pg-accent);
  color: var(--pg-bg);
  font-weight: 600;
  cursor: pointer;
}

.error {
  color: var(--pg-danger);
}

.success {
  color: var(--pg-ok);
}

.attack-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.attack {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.5rem;
  padding: 0.6rem 0.9rem;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.attack:hover {
  transform: translateY(-2px);
  border-color: var(--pg-accent);
  box-shadow: 0 6px 18px color-mix(in srgb, var(--pg-accent) 16%, transparent);
}

.add-button {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.add-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--pg-accent) 32%, transparent);
}

.attack-main {
  display: flex;
  flex-direction: column;
}

.attack-title {
  font-weight: 600;
}

.attack-meta {
  font-size: 0.8rem;
  color: var(--pg-text-muted);
}

.remove {
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.4rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  cursor: pointer;
}

.remove:hover {
  border-color: var(--pg-danger);
  color: var(--pg-danger);
}

.list-enter-active,
.list-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>
