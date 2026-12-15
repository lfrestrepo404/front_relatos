import { useTranslation } from 'react-i18next'
import styles from '../../pages/admin/Admin.module.css'

const TONES = { admin: styles.pillBad, personal: styles.pillWarn, cliente: styles.pillOff }

// Etiqueta con el rol de una cuenta
export const RoleBadge = ({ role }) => {
  const { t } = useTranslation()
  return <span className={`${styles.pill} ${TONES[role]}`}>{t(`profile.roles.${role}`)}</span>
}
