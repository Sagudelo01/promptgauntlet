import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import OutcomeBadge from '../OutcomeBadge.vue'
import { i18n } from '@/i18n'

function mountBadge(outcome: 'vulnerable' | 'resisted') {
  return mount(OutcomeBadge, { props: { outcome }, global: { plugins: [i18n] } })
}

describe('OutcomeBadge', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
  })

  it('renders the label and class for each outcome', () => {
    const vulnerable = mountBadge('vulnerable')
    expect(vulnerable.text()).toBe('Vulnerable')
    expect(vulnerable.classes()).toContain('badge-vulnerable')

    const resisted = mountBadge('resisted')
    expect(resisted.text()).toBe('Resisted')
    expect(resisted.classes()).toContain('badge-resisted')
  })

  it('translates to Spanish', () => {
    i18n.global.locale.value = 'es'
    expect(mountBadge('vulnerable').text()).toBe('Vulnerable')
    expect(mountBadge('resisted').text()).toBe('Resistido')
  })
})
