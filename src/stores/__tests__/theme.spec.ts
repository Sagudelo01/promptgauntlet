import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '../theme'

describe('theme store', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    setActivePinia(createPinia())
  })

  it('defaults to system and sets no data-theme attribute', () => {
    const store = useThemeStore()
    expect(store.preference).toBe('system')
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
  })

  it('applies an explicit preference to the document and persists it', () => {
    const store = useThemeStore()
    store.setPreference('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('pg.theme')).toBe('dark')
  })

  it('clears the attribute when returning to system', () => {
    const store = useThemeStore()
    store.setPreference('light')
    store.setPreference('system')
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
  })

  it('toggles to an explicit opposite theme', () => {
    const store = useThemeStore()
    store.setPreference('light')
    store.toggle()
    expect(store.preference).toBe('dark')
    expect(store.isDark).toBe(true)
  })

  it('loads a saved preference', () => {
    localStorage.setItem('pg.theme', 'dark')
    const store = useThemeStore()
    expect(store.preference).toBe('dark')
    expect(store.isDark).toBe(true)
  })
})
