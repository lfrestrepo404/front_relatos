import { useTranslation } from 'react-i18next'
import { BookCard } from '../components/books/BookCard'
import { CatalogFilters } from '../components/books/CatalogFilters'
import { Button } from '../components/common/Button'
import { useBooks } from '../hooks/useBooks'
import { useBookCriteria } from '../hooks/useBookCriteria'
import { filterBooks } from '../utils/bookCriteria'
import styles from './Home.module.css'

// Inicio = catálogo completo: barra de filtros fija arriba y grilla de libros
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

  const results = filterBooks(books, criteria, getFields)
  const genres = [...new Set(books.map((book) => book.genre))]
  const q = criteria.q.trim()

  return (
    <section aria-labelledby="catalogo">
      <div className={styles.resultsHeader}>
        <div>
          <h1 id="catalogo" className={styles.heading}>
            {q ? t('results.titleWithQuery', { query: q }) : t('home.catalogTitle')}
          </h1>
          <p className={styles.count} role="status">
            {t('results.count', { count: results.length })}
          </p>
        </div>
        {active && (
          <Button variant="secondary" onClick={clearAll}>
            {t('results.clear')}
          </Button>
        )}
      </div>

      <CatalogFilters genres={genres} />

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
