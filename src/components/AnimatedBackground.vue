<script setup lang="ts">
import { useDocumentVisible } from '@/composables/useDocumentVisible'

const visible = useDocumentVisible()
</script>

<template>
  <div class="bg" :class="{ paused: !visible }" aria-hidden="true">
    <div class="grid"></div>
    <div class="glow glow-a"></div>
    <div class="glow glow-b"></div>
  </div>
</template>

<style scoped>
.bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

/* Subtle moving dot grid, tinted with the theme accent. */
.grid {
  position: absolute;
  inset: -40px;
  background-image: radial-gradient(
    circle,
    color-mix(in srgb, var(--pg-accent) 22%, transparent) 1px,
    transparent 1.6px
  );
  background-size: 34px 34px;
  opacity: 0.5;
  animation: grid-drift 42s linear infinite;
}

/* Soft drifting color glows. */
.glow {
  position: absolute;
  width: 46vw;
  height: 46vw;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.16;
}

.glow-a {
  top: -14vw;
  left: -8vw;
  background: var(--pg-accent);
  animation: glow-a 34s ease-in-out infinite;
}

.glow-b {
  bottom: -16vw;
  right: -10vw;
  background: var(--pg-surface);
  opacity: 0.22;
  animation: glow-b 40s ease-in-out infinite;
}

.paused .grid,
.paused .glow {
  animation-play-state: paused;
}

@keyframes grid-drift {
  from {
    background-position: 0 0;
  }
  to {
    background-position: 34px 68px;
  }
}

@keyframes glow-a {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(6vw, 4vw) scale(1.12);
  }
}

@keyframes glow-b {
  0%,
  100% {
    transform: translate(0, 0) scale(1.05);
  }
  50% {
    transform: translate(-5vw, -3vw) scale(0.95);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bg {
    display: none;
  }
}
</style>
