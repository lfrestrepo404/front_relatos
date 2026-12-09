import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './SalesChart.module.css'

// Ventas por día (una sola serie, un solo eje, desde cero). Con tabla
// equivalente para lectores de pantalla.
export const SalesChart = ({ days }) => {
  const { t, i18n } = useTranslation()
  const fmt = useFormatters()
  const [active, setActive] = useState(null)
  const max = Math.max(...days.map((d) => d.total), 1)
  const dense = days.length > 10
  const label = (date, index) => {
    if (!dense) return new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }).format(date)
    // 30 días: una etiqueta cada 5 para que no se amontonen
    return (days.length - 1 - index) % 5 === 0 ? date.getDate() : ''
  }

  return (
    <figure className={styles.figure}>
      <div className={`${styles.plot} ${dense ? styles.dense : ""}`}
        style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}
        role="img" aria-label={t('admin.sales.chartLabel')}>
        {days.map((day, index) => {
          const height = day.total === 0 ? 0 : Math.max((day.total / max) * 100, 3)
          return (
            <div
              key={day.key}
              className={styles.col}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
            >
              {active === index && (
                <div className={styles.tooltip} role="presentation">
                  <strong>{fmt.price(day.total)}</strong>
                  <span>{t('admin.sales.orders', { count: day.orders })}</span>
                </div>
              )}
              <div className={styles.track}>
                <div className={styles.bar} style={{ height: `${height}%` }} />
              </div>
              <span className={styles.label}>{label(day.date, index)}</span>
            </div>
          )
        })}
      </div>

      <table className="sr-only">
        <caption>{t('admin.sales.chartLabel')}</caption>
        <thead>
          <tr>
            <th>{t('admin.sales.day')}</th>
            <th>{t('admin.sales.total')}</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.key}>
              <td>{fmt.date(day.date)}</td>
              <td>{fmt.price(day.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
