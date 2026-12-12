import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * Global application metadata. Kept intentionally small in Phase 1;
 * the domain model and attack library land in later phases.
 */
export const useAppStore = defineStore('app', () => {
  const name = ref('PromptGauntlet')
  const tagline = ref('A local-first red-team lab for your own LLM applications')

  return { name, tagline }
})
