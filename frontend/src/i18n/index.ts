import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import fr from './locales/fr.json'

const LOCALE_STORAGE_KEY = 'journey-locale'
const DEFAULT_LOCALE = 'en'
const SUPPORTED_LOCALES = ['en', 'fr'] as const

/** Read persisted locale from localStorage, falling back to default */
function getPersistedLocale(): string {
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
  if (stored && SUPPORTED_LOCALES.includes(stored as any)) {
    return stored
  }
  return DEFAULT_LOCALE
}

const i18n = createI18n({
  legacy: false,
  locale: getPersistedLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: { en, fr },
})

/** Switch locale and persist to localStorage */
export function setLocale(newLocale: string) {
  if (SUPPORTED_LOCALES.includes(newLocale as typeof SUPPORTED_LOCALES[number])) {
    (i18n.global.locale as any).value = newLocale
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
    document.documentElement.lang = newLocale
  }
}

export { SUPPORTED_LOCALES, LOCALE_STORAGE_KEY }
export default i18n
