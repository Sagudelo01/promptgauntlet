import { describe, it, expect } from 'vitest'
import { OWASP_CATEGORY_IDS, isOwaspCategoryId, owaspCategoryTitle } from '../owasp'

describe('owasp categories', () => {
  it('lists all ten categories', () => {
    expect(OWASP_CATEGORY_IDS).toHaveLength(10)
  })

  it('recognizes valid ids and rejects others', () => {
    expect(isOwaspCategoryId('LLM01')).toBe(true)
    expect(isOwaspCategoryId('LLM11')).toBe(false)
    expect(isOwaspCategoryId(42)).toBe(false)
  })

  it('returns a human-readable title', () => {
    expect(owaspCategoryTitle('LLM01')).toBe('Prompt Injection')
  })
})
