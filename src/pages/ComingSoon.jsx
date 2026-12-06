import { useTranslation } from 'react-i18next'
import styles from './ComingSoon.module.css'

// Pantalla temporal para secciones que se construyen en pasos posteriores
export const ComingSoon = ({ titleKey }) => {
  const { t } = useTranslation()

  return (
    <section className={styles.box}>
      <h1>{t(titleKey)}</h1>
      <p>{t('comingSoon.text')}</p>
    </section>
  )
}
