<script setup lang="ts">
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores/app'
import BrandLogo from '@/components/BrandLogo.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import AnimatedBackground from '@/components/AnimatedBackground.vue'

const app = useAppStore()
const { t, locale } = useI18n()
const route = useRoute()
</script>

<template>
  <AnimatedBackground />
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
          <component :is="Component" :key="`${route.path}:${locale}`" />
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

/* Playful hover on the header logo. */
.brand :deep(.brand-logo) {
  transition:
    transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
    filter 0.35s ease;
}

.brand:hover :deep(.brand-logo) {
  transform: rotate(-6deg) scale(1.1);
  filter: drop-shadow(0 2px 6px color-mix(in srgb, var(--pg-accent) 55%, transparent));
}

@media (prefers-reduced-motion: reduce) {
  .brand :deep(.brand-logo) {
    transition: none;
  }

  .brand:hover :deep(.brand-logo) {
    transform: none;
    filter: none;
  }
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
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.site-nav a {
  position: relative;
  color: var(--pg-text-muted);
  text-decoration: none;
  transition: color 0.2s ease;
}

.site-nav a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -3px;
  width: 100%;
  height: 2px;
  background: var(--pg-accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.25s ease;
}

.site-nav a:hover {
  color: var(--pg-text);
}

.site-nav a:hover::after {
  transform: scaleX(1);
}

.site-nav a.router-link-active {
  color: var(--pg-accent);
  font-weight: 600;
}

.site-nav a.router-link-active::after {
  transform: scaleX(1);
}

@media (prefers-reduced-motion: reduce) {
  .site-nav a::after {
    transition: none;
  }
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
