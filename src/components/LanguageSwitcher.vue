<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale, type Locale } from '@/i18n'

const { t, locale } = useI18n()

function onChange(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  setLocale(value as Locale)
}
</script>

<template>
  <label class="switcher">
    <span class="sr-only">{{ t('lang.label') }}</span>
    <select :value="locale" :aria-label="t('lang.label')" @change="onChange">
      <option v-for="loc in SUPPORTED_LOCALES" :key="loc" :value="loc">
        {{ t(`lang.${loc}`) }}
      </option>
    </select>
  </label>
</template>

<style scoped>
.switcher select {
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.4rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  font: inherit;
  cursor: pointer;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
