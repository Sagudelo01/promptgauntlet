<script setup lang="ts">
import { useDocumentVisible } from '@/composables/useDocumentVisible'

const visible = useDocumentVisible()
</script>

<template>
  <div class="bg" :class="{ paused: !visible }" aria-hidden="true">
    <div class="grid"></div>
    <div class="sheen"></div>
    <div class="breathe"></div>
  </div>
</template>

<style scoped>
.bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  animation: bg-fade-in 1.2s ease both;
}

@keyframes bg-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Even dot grid, uniform across the whole viewport. */
.grid {
  position: absolute;
  inset: -40px;
  background-image: radial-gradient(
    circle,
    color-mix(in srgb, var(--pg-accent) 20%, transparent) 1px,
    transparent 1.7px
  );
  background-size: 40px 40px;
  opacity: 0.4;
  animation: grid-drift 60s linear infinite;
}

/*
 * A soft diagonal band of light that sweeps across the entire background, so the
 * brighter area is always moving and evenly distributed rather than fixed in one
 * corner.
 */
.sheen {
  position: absolute;
  inset: -30%;
  background: linear-gradient(
    115deg,
    transparent 30%,
    color-mix(in srgb, var(--pg-accent) 16%, transparent) 46%,
    color-mix(in srgb, var(--pg-accent) 24%, transparent) 50%,
    color-mix(in srgb, var(--pg-accent) 16%, transparent) 54%,
    transparent 70%
  );
  background-size: 260% 260%;
  filter: blur(26px);
  animation: sheen-sweep 19s ease-in-out infinite alternate;
}

/* A faint, centered glow that gently breathes to add depth, symmetric overall. */
.breathe {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 90vmax;
  height: 90vmax;
  transform: translate(-50%, -50%);
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--pg-accent) 10%, transparent) 0%,
    transparent 60%
  );
  animation: breathe 16s ease-in-out infinite;
}

.paused .grid,
.paused .sheen,
.paused .breathe {
  animation-play-state: paused;
}

@keyframes grid-drift {
  from {
    background-position: 0 0;
  }
  to {
    background-position: 40px 80px;
  }
}

@keyframes sheen-sweep {
  from {
    background-position: 0% 50%;
  }
  to {
    background-position: 100% 50%;
  }
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.55;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bg {
    display: none;
  }
}
</style>
