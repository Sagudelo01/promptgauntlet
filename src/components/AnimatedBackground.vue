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
  animation: bg-fade-in 1.2s ease both;
  /* Soft fade only toward the far edges, leaving room for the glow to travel. */
  -webkit-mask-image: radial-gradient(150% 130% at 50% 35%, #000 62%, transparent 100%);
  mask-image: radial-gradient(150% 130% at 50% 35%, #000 62%, transparent 100%);
}

@keyframes bg-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Subtle moving dot grid, tinted with the theme accent. */
.grid {
  position: absolute;
  inset: -40px;
  background-image: radial-gradient(
    circle,
    color-mix(in srgb, var(--pg-accent) 18%, transparent) 1px,
    transparent 1.7px
  );
  background-size: 38px 38px;
  opacity: 0.38;
  animation: grid-drift 55s linear infinite;
}

/* Soft drifting color glows. */
.glow {
  position: absolute;
  width: 52vw;
  height: 52vw;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.14;
}

.glow-a {
  top: -16vw;
  left: -6vw;
  background: var(--pg-accent);
  opacity: 0.2;
  animation: glow-a 24s ease-in-out infinite;
}

.glow-b {
  bottom: -18vw;
  right: -12vw;
  background: var(--pg-surface);
  opacity: 0.2;
  animation: glow-b 30s ease-in-out infinite;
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

/* The accent glow drifts clearly down and back up, kept gentle. */
@keyframes glow-a {
  0%,
  100% {
    transform: translate(0, -5vh) scale(1);
  }
  50% {
    transform: translate(3vw, 24vh) scale(1.12);
  }
}

@keyframes glow-b {
  0%,
  100% {
    transform: translate(0, 4vh) scale(1.04);
  }
  50% {
    transform: translate(-3vw, -16vh) scale(0.96);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bg {
    display: none;
  }
}
</style>
