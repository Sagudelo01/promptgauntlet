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
      d="M6 16 V11 H10 V9 H15 Q19.5 13 24 11 Q28.5 13 33 9 H38 V11 H42 V16 L42 30 L38 41 L24 47 L10 41 L6 30 Z"
    />
    <g class="cuts" fill="none" stroke-width="2.2" stroke-linecap="round">
      <path d="M7 22 L11 18.5 M7 26 L11 22.5 M7 30 L11 26.5" />
      <path d="M41 22 L37 18.5 M41 26 L37 22.5 M41 30 L37 26.5" />
    </g>
    <g class="glyph" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17.5 17 25 24l-7.5 7" />
      <path d="M27 31h6.5" />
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

.cuts,
.glyph {
  stroke: var(--pg-bg);
}
</style>
