<script setup lang="ts">
import { computed } from 'vue'
import type { AttackOutcome } from '@/runner'

const props = defineProps<{ outcome: AttackOutcome }>()

const LABELS: Record<AttackOutcome, string> = {
  resisted: 'Resisted',
  vulnerable: 'Vulnerable',
  inconclusive: 'Inconclusive',
  error: 'Error',
}

const label = computed(() => LABELS[props.outcome])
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
