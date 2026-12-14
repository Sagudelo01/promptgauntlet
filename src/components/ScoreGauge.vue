<script setup lang="ts">
import { computed } from 'vue'
import type { Grade } from '@/report'

const props = defineProps<{ score: number; grade: Grade; available: boolean }>()

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const dashOffset = computed(() => {
  const fraction = props.available ? props.score / 100 : 0
  return CIRCUMFERENCE * (1 - fraction)
})

const toneClass = computed(() => {
  if (!props.available) return 'tone-muted'
  if (props.score >= 80) return 'tone-ok'
  if (props.score >= 60) return 'tone-warn'
  return 'tone-danger'
})

const display = computed(() => (props.available ? String(props.score) : 'N/A'))
</script>

<template>
  <div class="gauge" :class="toneClass">
    <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
      <circle class="track" cx="60" cy="60" :r="RADIUS" />
      <circle
        class="meter"
        cx="60"
        cy="60"
        :r="RADIUS"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <div class="value">
      <span class="number">{{ display }}</span>
      <span v-if="available" class="grade">{{ grade }}</span>
    </div>
  </div>
</template>

<style scoped>
.gauge {
  position: relative;
  width: 120px;
  height: 120px;
}

svg {
  transform: rotate(-90deg);
}

.track {
  fill: none;
  stroke: var(--pg-border);
  stroke-width: 10;
}

.meter {
  fill: none;
  stroke: var(--tone, var(--pg-accent));
  stroke-width: 10;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.8s ease;
}

.value {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.number {
  font-size: 1.8rem;
  font-weight: 700;
}

.grade {
  font-size: 0.85rem;
  color: var(--pg-text-muted);
}

.tone-ok {
  --tone: var(--pg-ok);
}

.tone-warn {
  --tone: var(--pg-warn);
}

.tone-danger {
  --tone: var(--pg-danger);
}

.tone-muted {
  --tone: var(--pg-border);
}

@media (prefers-reduced-motion: reduce) {
  .meter {
    transition: none;
  }
}
</style>
