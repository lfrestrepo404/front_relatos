import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookCover } from './BookCover'
import { Rating } from './Rating'
import { ArrowRightIcon } from '../common/Icons'
import { AddToCartButton } from './AddToCartButton'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './BookCard.module.css'

// Tarjeta grande: libros destacados y resultados de búsqueda
// onOpen (opcional): en la landing el título abre un modal y no hay carrito
export const BookCard = ({ book, onOpen }) => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const soldOut = book.stock === 0

  let badge = t('books.format.physical')
  if (soldOut) badge = t('books.format.soldOut')
  else if (book.format === 'digital') badge = t('books.format.digital')

  return (
    <article className={styles.card}>
      <div className={styles.coverWrap}>
        <BookCover book={book} size="lg" />
        <span className={`${styles.badge} ${soldOut ? styles.soldOut : ''}`}>
          {badge}
        </span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>
          {/* Enlace "estirado": toda la tarjeta es clicable, el botón del carrito queda por encima */}
          {onOpen ? (
            <button
              type="button"
              className={styles.titleLink}
              onClick={() => onOpen(book)}
              aria-haspopup="dialog"
              aria-label={t('books.viewDetail', { title: book.title })}
            >
              {book.title}
            </button>
          ) : (
            <Link
              className={styles.titleLink}
              to={`/libro/${book.id}`}
              aria-label={t('books.viewDetail', { title: book.title })}
            >
              {book.title}
            </Link>
          )}
        </h3>
        <p className={styles.meta}>
          {book.author}
          <span aria-hidden="true"> · </span>
          {t(`genres.${book.genre}`)}
        </p>
        <Rating value={book.rating} count={book.reviewsCount} />
        <div className={styles.footer}>
          <span className={styles.price}>{fmt.price(book.price)}</span>
          {onOpen ? (
            <span className={styles.more} aria-hidden="true">
              <ArrowRightIcon />
            </span>
          ) : (
            <AddToCartButton book={book} />
          )}
        </div>
      </div>
    </article>
  )
}
