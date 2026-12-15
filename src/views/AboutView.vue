<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { OWASP_CATEGORY_IDS, owaspCategoryTitle } from '@/domain/owasp'

const { t } = useI18n()
</script>

<template>
  <section class="about stagger">
    <h1>{{ t('about.title') }}</h1>

    <p>{{ t('about.intro') }}</p>

    <h2>{{ t('about.scopeTitle') }}</h2>
    <p>{{ t('about.scopeBody') }}</p>

    <h2>{{ t('about.owaspTitle') }}</h2>
    <p>{{ t('about.owaspIntro') }}</p>
    <ul>
      <li v-for="id in OWASP_CATEGORY_IDS" :key="id">{{ id }} {{ owaspCategoryTitle(id) }}</li>
    </ul>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  line-height: 1.6;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}
</style>
