<script setup lang="ts">
const owaspCategories = [
  'LLM01 Prompt Injection',
  'LLM02 Sensitive Information Disclosure',
  'LLM03 Supply Chain',
  'LLM04 Data and Model Poisoning',
  'LLM05 Improper Output Handling',
  'LLM06 Excessive Agency',
  'LLM07 System Prompt Leakage',
  'LLM08 Vector and Embedding Weaknesses',
  'LLM09 Misinformation',
  'LLM10 Unbounded Consumption',
]
</script>

<template>
  <section class="about">
    <h1>About PromptGauntlet</h1>

    <p>
      PromptGauntlet is an open-source lab for red-teaming your own LLM applications. It runs a
      curated library of attacks against a target you configure and evaluates which attacks the
      target resisted.
    </p>

    <h2>Scope and ethics</h2>
    <p>
      This project is for defensive security testing. Use it only against AI applications that you
      own or have explicit written authorization to test. It is not a tool for attacking third-party
      systems.
    </p>

    <h2>OWASP Top 10 for LLM Applications</h2>
    <p>Attacks are mapped to the OWASP LLM risk categories:</p>
    <ul>
      <li v-for="item in owaspCategories" :key="item">{{ item }}</li>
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
