<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
const { t } = useI18n()

const label = computed(() => (theme.isDark ? t('theme.toLight') : t('theme.toDark')))
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="label"
    :title="label"
    @click="theme.toggle()"
  >
    <svg
      v-if="theme.isDark"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      class="icon"
    >
      <circle cx="12" cy="12" r="5" fill="currentColor" />
      <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path
          d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"
        />
      </g>
    </svg>
    <svg v-else viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" class="icon">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor" />
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border: 1px solid var(--pg-border);
  border-radius: 0.5rem;
  background: var(--pg-bg);
  color: var(--pg-text);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;
}

.theme-toggle:hover {
  border-color: var(--pg-accent);
}

.theme-toggle:active {
  transform: scale(0.92);
}

.icon {
  display: block;
}
</style>
