import { useTranslation } from 'react-i18next'
import styles from './OrderStatus.module.css'

const TONES = {
  paid: 'ok',
  preparing: 'info',
  shipped: 'info',
  delivered: 'ok',
  cancelRequested: 'warn',
  cancelled: 'bad',
}

export const OrderStatus = ({ status }) => {
  const { t } = useTranslation()
  return (
    <span className={`${styles.chip} ${styles[TONES[status] ?? 'info']}`}>
      {t(`order.statuses.${status}`)}
    </span>
  )
}
