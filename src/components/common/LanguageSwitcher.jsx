import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES } from '../../i18n'
import styles from './LanguageSwitcher.module.css'

export const LanguageSwitcher = ({ className = '' }) => {
  const { t, i18n } = useTranslation()

  return (
    <div
      className={`${styles.switcher} ${className}`}
      role="group"
      aria-label={t('language.label')}
    >
      {SUPPORTED_LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          className={`${styles.option} ${i18n.language === language ? styles.active : ''}`}
          aria-pressed={i18n.language === language}
          aria-label={t(`language.${language}`, { lng: language })}
          title={t(`language.${language}`, { lng: language })}
          onClick={() => i18n.changeLanguage(language)}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
