import { useTranslation } from 'react-i18next'
import styles from './BookCover.module.css'

// Portada real si el libro tiene `image`; si no, una portada generada con CSS
export const BookCover = ({ book, size = 'md', className = '' }) => {
  const { t } = useTranslation()
  const hasImage = Boolean(book.image)

  return (
    <div
      className={`${styles.cover} ${styles[size]} ${hasImage ? styles.hasImage : ''} ${className}`}
      style={{
        '--from': book.cover.from,
        '--to': book.cover.to,
        '--ink': book.cover.ink,
      }}
      role="img"
      aria-label={t('books.coverAlt', { title: book.title })}
    >
      {hasImage ? (
        <span className={styles.frame}>
          <img
            className={styles.photo}
            src={book.image}
            alt=""
            loading="lazy"
          />
        </span>
      ) : (
        <>
          <span className={styles.title}>{book.title}</span>
          <span className={styles.author}>{book.author}</span>
        </>
      )}
    </div>
  )
}
