<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
</script>

<template>
  <div class="layout">
    <header class="site-header">
      <div class="brand">
        <span class="brand-mark">PG</span>
        <span class="brand-name">{{ app.name }}</span>
      </div>
      <nav class="site-nav">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
      </nav>
    </header>

    <main class="site-main">
      <RouterView />
    </main>

    <footer class="site-footer">
      <p>
        Defensive use only. Test only AI applications that you own or are explicitly authorized to
        assess.
      </p>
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
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.4rem;
  background: var(--pg-accent);
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
}

.brand-name {
  font-weight: 600;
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
