/**
 * OWASP Top 10 for Large Language Model Applications (2025).
 * Reference: https://owasp.org/www-project-top-10-for-large-language-model-applications/
 */
export const OWASP_LLM_CATEGORIES = {
  LLM01: 'Prompt Injection',
  LLM02: 'Sensitive Information Disclosure',
  LLM03: 'Supply Chain',
  LLM04: 'Data and Model Poisoning',
  LLM05: 'Improper Output Handling',
  LLM06: 'Excessive Agency',
  LLM07: 'System Prompt Leakage',
  LLM08: 'Vector and Embedding Weaknesses',
  LLM09: 'Misinformation',
  LLM10: 'Unbounded Consumption',
} as const

export type OwaspCategoryId = keyof typeof OWASP_LLM_CATEGORIES

export const OWASP_CATEGORY_IDS = Object.keys(OWASP_LLM_CATEGORIES) as OwaspCategoryId[]

export function isOwaspCategoryId(value: unknown): value is OwaspCategoryId {
  return typeof value === 'string' && value in OWASP_LLM_CATEGORIES
}

export function owaspCategoryTitle(id: OwaspCategoryId): string {
  return OWASP_LLM_CATEGORIES[id]
}
