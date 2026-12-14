import { createI18n } from 'vue-i18n'
import { en } from './locales/en'
import { es } from './locales/es'

export const SUPPORTED_LOCALES = ['en', 'es'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

const STORAGE_KEY = 'pg.locale'
const DEFAULT_LOCALE: Locale = 'en'

function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

/** Pick the initial locale: saved choice, then browser language, then English. */
export function detectInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && isLocale(saved)) return saved
  } catch {
    // Storage unavailable; fall through to browser detection.
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2).toLowerCase() : ''
  return isLocale(nav) ? nav : DEFAULT_LOCALE
}

export const i18n = createI18n({
  legacy: false,
  locale: detectInitialLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: { en, es },
})

/** Change the active locale and remember it. */
export function setLocale(locale: Locale): void {
  i18n.global.locale.value = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Storage unavailable; the choice simply will not persist.
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
  }
}
