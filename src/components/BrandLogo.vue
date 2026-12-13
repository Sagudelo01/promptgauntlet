<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg
    class="brand-logo"
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    aria-hidden="true"
    focusable="false"
  >
    <path
      class="shield"
      d="M6 13 L12 7 H36 L42 13 V23 C42 33 34.5 40.5 24 45 C13.5 40.5 6 33 6 23 Z"
    />
    <g class="glyph" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 18 L25 24 L18 30" />
      <path d="M28 30 H34" />
    </g>
  </svg>
</template>

<style scoped>
.brand-logo {
  display: block;
}

.shield {
  fill: var(--pg-accent);
}

.glyph {
  stroke: var(--pg-bg);
}
</style>
