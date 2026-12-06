import { useTranslation } from 'react-i18next'
import styles from './BookCover.module.css'

// Portada generada con CSS a partir de los colores del libro (mock)
export const BookCover = ({ book, size = 'md', className = '' }) => {
  const { t } = useTranslation()

  return (
    <div
      className={`${styles.cover} ${styles[size]} ${className}`}
      style={{
        '--from': book.cover.from,
        '--to': book.cover.to,
        '--ink': book.cover.ink,
      }}
      role="img"
      aria-label={t('books.coverAlt', { title: book.title })}
    >
      <span className={styles.title}>{book.title}</span>
      <span className={styles.author}>{book.author}</span>
    </div>
  )
}
