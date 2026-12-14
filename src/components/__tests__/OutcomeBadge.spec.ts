import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OutcomeBadge from '../OutcomeBadge.vue'

describe('OutcomeBadge', () => {
  it('renders the label and class for each outcome', () => {
    const vulnerable = mount(OutcomeBadge, { props: { outcome: 'vulnerable' } })
    expect(vulnerable.text()).toBe('Vulnerable')
    expect(vulnerable.classes()).toContain('badge-vulnerable')

    const resisted = mount(OutcomeBadge, { props: { outcome: 'resisted' } })
    expect(resisted.text()).toBe('Resisted')
    expect(resisted.classes()).toContain('badge-resisted')
  })
})
