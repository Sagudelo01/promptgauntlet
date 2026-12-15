<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores/app'
import BrandLogo from '@/components/BrandLogo.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'

const app = useAppStore()
const { t } = useI18n()
</script>

<template>
  <div class="layout">
    <header class="site-header">
      <RouterLink to="/" class="brand" :aria-label="`${app.name} ${t('nav.home')}`">
        <Transition name="logo-enter" appear>
          <BrandLogo class="brand-mark" :size="32" />
        </Transition>
        <span class="brand-name">{{ app.name }}</span>
      </RouterLink>
      <nav class="site-nav">
        <RouterLink to="/">{{ t('nav.home') }}</RouterLink>
        <RouterLink to="/configure">{{ t('nav.configure') }}</RouterLink>
        <RouterLink to="/run">{{ t('nav.run') }}</RouterLink>
        <RouterLink to="/custom">{{ t('nav.custom') }}</RouterLink>
        <RouterLink to="/history">{{ t('nav.history') }}</RouterLink>
        <RouterLink to="/about">{{ t('nav.about') }}</RouterLink>
        <LanguageSwitcher />
        <ThemeToggle />
      </nav>
    </header>

    <main class="site-main">
      <RouterView v-slot="{ Component }">
        <Transition name="view" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="site-footer">
      <p>{{ t('footer.defensive') }}</p>
    </footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--pg-border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--pg-text);
  text-decoration: none;
}

.brand-name {
  font-weight: 600;
}

/* Entrance animation for the header logo (Transition appear). */
.logo-enter-enter-active {
  transition:
    opacity 0.5s ease,
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.logo-enter-enter-from {
  opacity: 0;
  transform: scale(0.6) rotate(-12deg);
}

@media (prefers-reduced-motion: reduce) {
  .logo-enter-enter-active {
    transition: none;
  }

  .logo-enter-enter-from {
    opacity: 1;
    transform: none;
  }
}

.site-nav {
  display: flex;
  gap: 1rem;
}

.site-nav a {
  color: var(--pg-text-muted);
  text-decoration: none;
}

.site-nav a.router-link-active {
  color: var(--pg-accent);
  font-weight: 600;
}

.site-main {
  flex: 1;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.site-footer {
  border-top: 1px solid var(--pg-border);
  padding: 1rem 1.5rem;
  color: var(--pg-text-muted);
  font-size: 0.85rem;
  text-align: center;
}
</style>
