import styles from './BarList.module.css'

// Barras horizontales de una sola serie, ordenadas, con el valor al final
export const BarList = ({ rows, formatValue }) => {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li key={row.key} className={styles.row}>
          <div className={styles.head}>
            <span className={styles.label} title={row.label}>
              {row.label}
              {row.hint && <span className={styles.hint}> · {row.hint}</span>}
            </span>
            <strong className={styles.value}>{formatValue(row.value)}</strong>
          </div>
          <div className={styles.track}>
            <div
              className={styles.bar}
              style={{ width: `${Math.max((row.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
