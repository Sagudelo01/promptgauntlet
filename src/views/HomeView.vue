<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
const { t } = useI18n()
</script>

<template>
  <section class="hero">
    <h1>{{ app.name }}</h1>
    <p class="tagline">{{ t('home.tagline') }}</p>

    <div class="notice" role="note">
      <strong>{{ t('home.noticeTitle') }}</strong>
      {{ t('home.noticeBody') }}
    </div>

    <p class="intro">{{ t('home.intro') }}</p>

    <div class="cta">
      <RouterLink to="/configure" class="cta-button">{{ t('home.ctaButton') }}</RouterLink>
      <span class="cta-note">{{ t('home.ctaNote') }}</span>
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
