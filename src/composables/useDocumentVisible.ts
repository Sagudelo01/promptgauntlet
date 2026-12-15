import { onMounted, onUnmounted, ref, type Ref } from 'vue'

/**
 * Reactive flag that tracks whether the tab is currently visible. Used to pause
 * background animation work while the tab is hidden, saving CPU.
 */
export function useDocumentVisible(): Ref<boolean> {
  const visible = ref(!isHidden())

  function update(): void {
    visible.value = !isHidden()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', update)
  })
  onUnmounted(() => {
    document.removeEventListener('visibilitychange', update)
  })

  return visible
}

function isHidden(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'hidden'
}
