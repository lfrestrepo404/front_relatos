import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookCover } from './BookCover'
import { Rating } from './Rating'
import { CloseIcon } from '../common/Icons'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './BookQuickView.module.css'

// Vista detalle en modal (landing). Usa <dialog>: foco atrapado, Escape y fondo inerte nativos.
export const BookQuickView = ({ book, onClose }) => {
  const { t, i18n } = useTranslation()
  const fmt = useFormatters()
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (book && !dialog.open) dialog.showModal()
    if (!book && dialog.open) dialog.close()
  }, [book])

  const handleClick = (event) => {
    // Clic en el fondo (el propio <dialog>) cierra
    if (event.target === ref.current) onClose()
  }

  const lang = i18n.language === 'en' ? 'en' : 'es'

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="quickview-title"
      onClose={onClose}
      onClick={handleClick}
    >
      {book && (
        <div className={styles.body}>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label={t('landing.modal.close')}
          >
            <CloseIcon />
          </button>

          <BookCover book={book} size="xl" className={styles.cover} />

          <div className={styles.info}>
            <span className={styles.genre}>{t(`genres.${book.genre}`)}</span>
            <h3 id="quickview-title">{book.title}</h3>
            <p className={styles.author}>
              {t('books.detail.byAuthor', { author: book.author })}
            </p>
            <Rating value={book.rating} count={book.reviewsCount} />
            <p className={styles.desc}>{book.description[lang]}</p>

            <dl className={styles.specs}>
              <div>
                <dt>{t('books.detail.specs.format')}</dt>
                <dd>
                  {book.format === 'digital'
                    ? t('books.format.digital')
                    : t('books.format.physical')}
                </dd>
              </div>
              <div>
                <dt>{t('books.detail.specs.releaseDate')}</dt>
                <dd>{fmt.date(book.releaseDate)}</dd>
              </div>
            </dl>

            <div className={styles.buy}>
              <strong className={styles.price}>{fmt.price(book.price)}</strong>
              <Link to={`/libro/${book.id}`} className={styles.primary}>
                {t('landing.modal.login')}
              </Link>
            </div>
            <p className={styles.hint}>
              {t('landing.modal.noAccount')}{' '}
              <Link to="/registro">{t('landing.modal.register')}</Link>
            </p>
          </div>
        </div>
      )}
    </dialog>
  )
}
