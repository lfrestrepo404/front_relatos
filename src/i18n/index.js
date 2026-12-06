import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import es from './locales/es.json'
import en from './locales/en.json'

export const SUPPORTED_LANGUAGES = ['es', 'en']
const STORAGE_KEY = 'rdp_lang'

const getInitialLanguage = () => {
  const saved = localStorage.getItem(STORAGE_KEY)
  return SUPPORTED_LANGUAGES.includes(saved) ? saved : 'es'
}

i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: getInitialLanguage(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false }, // React ya escapa
})

// Guarda la preferencia y mantiene <html lang> sincronizado (accesibilidad)
i18n.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
})
document.documentElement.lang = i18n.language

export default i18n
