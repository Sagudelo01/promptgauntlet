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
      d="M24 3.5 41 9.2v14.1c0 10.2-7.3 17.3-17 20.7C14.3 40.6 7 33.5 7 23.3V9.2z"
    />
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

.glyph {
  stroke: var(--pg-bg);
}
</style>
