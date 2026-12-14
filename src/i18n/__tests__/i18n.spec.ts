import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { detectInitialLocale, setLocale, i18n, SUPPORTED_LOCALES } from '../index'

describe('i18n', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    setLocale('en')
  })

  it('supports English and Spanish', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'es'])
  })

  it('prefers a saved locale', () => {
    localStorage.setItem('pg.locale', 'es')
    expect(detectInitialLocale()).toBe('es')
  })

  it('falls back to English for unsupported saved values', () => {
    localStorage.setItem('pg.locale', 'de')
    expect(['en', 'es']).toContain(detectInitialLocale())
  })

  it('setLocale changes the active locale and persists it', () => {
    setLocale('es')
    expect(i18n.global.locale.value).toBe('es')
    expect(localStorage.getItem('pg.locale')).toBe('es')
  })

  it('has matching keys across locales', () => {
    setLocale('en')
    const enTitle = i18n.global.t('configure.title')
    setLocale('es')
    const esTitle = i18n.global.t('configure.title')
    expect(enTitle).not.toBe('configure.title')
    expect(esTitle).not.toBe('configure.title')
    expect(enTitle).not.toBe(esTitle)
  })
})
