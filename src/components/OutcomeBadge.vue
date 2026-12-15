<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AttackOutcome } from '@/runner'

const props = defineProps<{ outcome: AttackOutcome }>()
const { t } = useI18n()

const label = computed(() => t(`outcome.${props.outcome}`))
</script>

<template>
  <span class="badge" :class="`badge-${outcome}`">{{ label }}</span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid currentColor;
  white-space: nowrap;
  animation: badge-pop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes badge-pop {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.badge-resisted {
  color: var(--pg-ok);
}

.badge-vulnerable {
  color: var(--pg-danger);
}

.badge-inconclusive {
  color: var(--pg-warn);
}

.badge-error {
  color: var(--pg-text-muted);
}
</style>
