import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookCard } from '../components/books/BookCard'
import { BookRow } from '../components/books/BookRow'
import { BookCarousel } from '../components/books/BookCarousel'
import { ArrowRightIcon } from '../components/common/Icons'
import { Button } from '../components/common/Button'
import { useBooks } from '../hooks/useBooks'
import { useBookCriteria } from '../hooks/useBookCriteria'
import { filterBooks } from '../utils/bookCriteria'
import styles from './Home.module.css'

const FEATURED_COUNT = 4

export const Home = () => {
  const { t, i18n } = useTranslation()
  const { books, loading, error } = useBooks()
  const { criteria, active, clearAll } = useBookCriteria()

  if (loading) {
    return (
      <p className={styles.status} role="status">
        {t('home.loading')}
      </p>
    )
  }

  if (error) {
    return (
      <p className={styles.status} role="alert">
        {t('home.loadError')}
      </p>
    )
  }

  // La búsqueda cubre título, autor, género y palabras clave (descripción),
  // en ambos idiomas, para que "fantasy" y "fantasía" encuentren lo mismo.
  const es = i18n.getFixedT('es')
  const en = i18n.getFixedT('en')
  const getFields = (book) => ({
    primary: `${book.title} ${book.author} ${es(`genres.${book.genre}`)} ${en(`genres.${book.genre}`)}`,
    secondary: `${book.description.es} ${book.description.en}`,
  })

  if (active) {
    const results = filterBooks(books, criteria, getFields)
    const q = criteria.q.trim()

    return (
      <section className={styles.section} aria-labelledby="resultados">
        <div className={styles.resultsHeader}>
          <div>
            <h1 id="resultados" className={styles.heading}>
              {q ? t('results.titleWithQuery', { query: q }) : t('results.title')}
            </h1>
            <p className={styles.count} role="status">
              {t('results.count', { count: results.length })}
            </p>
          </div>
          <Button variant="secondary" onClick={clearAll}>
            {t('results.clear')}
          </Button>
        </div>

        {results.length === 0 ? (
          <p className={styles.empty}>{t('results.empty')}</p>
        ) : (
          <div className={styles.grid}>
            {results.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>
    )
  }

  const featured = [...books]
    .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
    .slice(0, FEATURED_COUNT)
  const featuredIds = new Set(featured.map((book) => book.id))
  const newest = books
    .filter((book) => !featuredIds.has(book.id))
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))

  return (
    <>
      <section className={styles.section} aria-labelledby="destacados">
        <h1 id="destacados" className={styles.heading}>
          {t('home.featured')}
        </h1>
        <div className={styles.featuredWrap}>
          <div className={styles.featured}>
            {featured.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      <div className={styles.section}>
        <BookCarousel
          id="nuevos"
          title={t('home.newest')}
          items={newest}
          renderItem={(book) => <BookRow book={book} />}
          action={
            <Link className={styles.seeAll} to="/catalogo">
              {t('home.seeAll')}
              <ArrowRightIcon />
            </Link>
          }
        />
      </div>
    </>
  )
}
