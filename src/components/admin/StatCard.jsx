import { Link } from 'react-router-dom'
import styles from './StatCard.module.css'

// Tarjeta de indicador; si recibe `to` es un acceso directo a la gestión
export const StatCard = ({ label, value, hint, delta, deltaLabel, tone = 'neutral', to }) => {
  const content = (
    <>
      <span className={styles.label}>{label}</span>
      <strong className={`${styles.value} ${styles[tone]}`}>{value}</strong>
      {delta != null && (
        <span className={`${styles.delta} ${delta >= 0 ? styles.up : styles.down}`}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% <span className={styles.vs}>{deltaLabel}</span>
        </span>
      )}
      {hint && <span className={styles.hint}>{hint}</span>}
    </>
  )
  return to ? (
    <Link to={to} className={`${styles.card} ${styles.link}`}>
      {content}
    </Link>
  ) : (
    <div className={styles.card}>{content}</div>
  )
}
