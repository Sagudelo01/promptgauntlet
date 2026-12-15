import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type ThemePreference = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'pg.theme'

function hasMatchMedia(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
}

function prefersDark(): boolean {
  return hasMatchMedia() && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function loadPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch {
    // ignore
  }
  return 'system'
}

function applyToDocument(preference: ThemePreference): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (preference === 'system') {
    root.removeAttribute('data-theme')
  } else {
    root.setAttribute('data-theme', preference)
  }
}

export const useThemeStore = defineStore('theme', () => {
  const preference = ref<ThemePreference>(loadPreference())
  const systemDark = ref(prefersDark())

  if (hasMatchMedia()) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
      systemDark.value = event.matches
    })
  }

  applyToDocument(preference.value)

  const isDark = computed(() =>
    preference.value === 'system' ? systemDark.value : preference.value === 'dark',
  )

  function setPreference(next: ThemePreference): void {
    preference.value = next
    applyToDocument(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }

  /** Flip between light and dark, committing to an explicit choice. */
  function toggle(): void {
    setPreference(isDark.value ? 'light' : 'dark')
  }

  return { preference, isDark, setPreference, toggle }
})
