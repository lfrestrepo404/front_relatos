import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useLibrary } from '../hooks/useLibrary'
import { BookCover } from '../components/books/BookCover'
import { Button } from '../components/common/Button'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/common/Icons'
import styles from './Reader.module.css'

const TOTAL_PAGES = 3
const progressKey = (userId, bookId) => `rdp_reading_${userId}_${bookId}`

// Lector de demostración (RF-14): solo abre libros digitales comprados.
// El contenido real llegará del backend; el progreso se guarda por usuario.
export const Reader = () => {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { entries, loading } = useLibrary(user.id)
  const key = progressKey(user.id, id)
  const [page, setPage] = useState(() => {
    const saved = Number(localStorage.getItem(key))
    return saved >= 1 && saved <= TOTAL_PAGES ? saved : 1
  })

  useEffect(() => {
    localStorage.setItem(key, String(page))
  }, [key, page])

  // Flechas del teclado para pasar de página
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') setPage((p) => Math.min(TOTAL_PAGES, p + 1))
      if (event.key === 'ArrowLeft') setPage((p) => Math.max(1, p - 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (loading) {
    return (
      <p className={styles.status} role="status">
        {t('library.loading')}
      </p>
    )
  }

  const entry = entries.find(
    (item) => item.book.id === Number(id) && item.book.format === 'digital',
  )

  if (!entry) {
    return (
      <section className={styles.notAvailable}>
        <h1>{t('reader.notAvailableTitle')}</h1>
        <p>{t('reader.notAvailableText')}</p>
        <Button onClick={() => navigate('/biblioteca')}>{t('reader.back')}</Button>
      </section>
    )
  }

  const { book } = entry
  const description = book.description[i18n.language] ?? book.description.es

  return (
    <div className={styles.reader}>
      <div className={styles.top}>
        <Link to="/biblioteca" className={styles.back}>
          <ChevronLeftIcon />
          {t('reader.back')}
        </Link>
        <p className={styles.bookTitle}>
          {book.title} · {book.author}
        </p>
      </div>

      <article className={styles.sheet} aria-live="polite" aria-label={t('reader.page', { current: page, total: TOTAL_PAGES })}>
        {page === 1 && (
          <div className={styles.titlePage}>
            <BookCover book={book} size="xl" />
            <h1>{book.title}</h1>
            <p>{book.author}</p>
          </div>
        )}
        {page === 2 && (
          <>
            <h1 className={styles.chapter}>{t('reader.synopsis')}</h1>
            <p className={styles.text}>{description}</p>
          </>
        )}
        {page === 3 && (
          <>
            <h1 className={styles.chapter}>{t('reader.demoTitle')}</h1>
            <p className={styles.text}>{t('reader.demoText')}</p>
          </>
        )}
      </article>

      <div className={styles.controls}>
        <button
          type="button"
          onClick={() => setPage((p) => p - 1)}
          disabled={page === 1}
          aria-label={t('reader.prev')}
        >
          <ChevronLeftIcon />
        </button>
        <div className={styles.progress}>
          <span>{t('reader.page', { current: page, total: TOTAL_PAGES })}</span>
          <progress
            max={TOTAL_PAGES}
            value={page}
            aria-label={t('reader.progress')}
          />
        </div>
        <button
          type="button"
          onClick={() => setPage((p) => p + 1)}
          disabled={page === TOTAL_PAGES}
          aria-label={t('reader.next')}
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  )
}
