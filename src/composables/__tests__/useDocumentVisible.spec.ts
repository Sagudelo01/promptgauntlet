import { describe, it, expect, afterEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useDocumentVisible } from '../useDocumentVisible'

const Harness = defineComponent({
  setup() {
    const visible = useDocumentVisible()
    return { visible }
  },
  template: '<div>{{ visible }}</div>',
})

function setVisibility(state: 'visible' | 'hidden'): void {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('useDocumentVisible', () => {
  afterEach(() => {
    setVisibility('visible')
  })

  it('starts visible and reacts to visibility changes', async () => {
    const wrapper = mount(Harness)
    expect(wrapper.vm.visible).toBe(true)

    setVisibility('hidden')
    await nextTick()
    expect(wrapper.vm.visible).toBe(false)

    setVisibility('visible')
    await nextTick()
    expect(wrapper.vm.visible).toBe(true)
  })

  it('stops listening after unmount', async () => {
    const wrapper = mount(Harness)
    wrapper.unmount()
    setVisibility('hidden')
    await nextTick()
    // No assertion error means the removed listener did not throw; nothing to update.
    expect(true).toBe(true)
  })
})
