import { Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { firstAllowedPath } from '../../utils/permissions'
import { Dashboard } from './Dashboard'
import styles from './Admin.module.css'

// Entrada del panel: el resumen si tiene permiso; si no, su primer módulo
export const StaffHome = () => {
  const { t } = useTranslation()
  const { user, can } = useAuth()
  if (can('dashboard')) return <Dashboard />

  const path = firstAllowedPath(user)
  if (path) return <Navigate to={path} replace />

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>{t('admin.users.noAccessTitle')}</h1>
      <p className={styles.subtitle}>{t('admin.users.noAccessText')}</p>
    </div>
  )
}
