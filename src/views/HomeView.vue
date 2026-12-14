<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
</script>

<template>
  <section class="hero">
    <h1>{{ app.name }}</h1>
    <p class="tagline">{{ app.tagline }}</p>

    <div class="notice" role="note">
      <strong>Defensive use only.</strong>
      PromptGauntlet helps you probe the resilience of your own LLM applications. Only test systems
      you own or are explicitly authorized to assess.
    </div>

    <p class="intro">
      Point it at a system prompt or an OpenAI-compatible endpoint, run a library of attacks mapped
      to the OWASP Top 10 for LLM Applications, and get a report with a score, per-category results,
      and mitigation suggestions. Everything runs in your browser. You bring your own API key; it is
      stored only locally and never sent anywhere else.
    </p>

    <div class="cta">
      <RouterLink to="/configure" class="cta-button">Start a run</RouterLink>
      <span class="cta-note">No API key needed; try it in mock mode.</span>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

h1 {
  margin: 0;
  font-size: 2rem;
}

.tagline {
  margin: 0;
  color: var(--pg-text-muted);
  font-size: 1.1rem;
}

.notice {
  border: 1px solid var(--pg-border);
  border-left: 4px solid var(--pg-accent);
  border-radius: 0.4rem;
  padding: 0.9rem 1rem;
  background: var(--pg-surface);
}

.intro {
  line-height: 1.6;
}

.cta {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex-wrap: wrap;
}

.cta-button {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  border-radius: 0.5rem;
  background: var(--pg-accent);
  color: var(--pg-bg);
  font-weight: 600;
  text-decoration: none;
}

.cta-note {
  color: var(--pg-text-muted);
  font-size: 0.9rem;
}
</style>
