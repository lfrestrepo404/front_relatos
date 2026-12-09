import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useLibrary } from '../hooks/useLibrary'
import { useFormatters } from '../hooks/useFormatters'
import { BookCover } from '../components/books/BookCover'
import { Button } from '../components/common/Button'
import { BookOpenIcon } from '../components/common/Icons'
import styles from './Library.module.css'

const FILTERS = ['all', 'digital', 'fisico']

// Mi biblioteca: libros comprados. Los digitales se leen aquí (RF-14);
// de los físicos se ve el pedido asociado.
export const Library = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { entries, loading } = useLibrary(user.id)
  const [filter, setFilter] = useState('all')

  if (loading) {
    return (
      <p className={styles.status} role="status">
        {t('library.loading')}
      </p>
    )
  }

  if (entries.length === 0) {
    return (
      <section className={styles.empty}>
        <BookOpenIcon className={styles.emptyIcon} />
        <h1>{t('library.title')}</h1>
        <p>{t('library.empty')}</p>
        <Button onClick={() => navigate('/')}>{t('library.emptyAction')}</Button>
      </section>
    )
  }

  const count = (key) =>
    key === 'all'
      ? entries.length
      : entries.filter((entry) => entry.book.format === key).length
  const visible =
    filter === 'all'
      ? entries
      : entries.filter((entry) => entry.book.format === filter)

  return (
    <section aria-labelledby="library-title">
      <div className={styles.header}>
        <div>
          <h1 id="library-title" className={styles.heading}>
            {t('library.title')}
          </h1>
          <p className={styles.subtitle}>
            {t('library.count', { count: entries.length })}
          </p>
        </div>
        <div className={styles.tabs} role="group" aria-label={t('library.filterLabel')}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.tab}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {t(`library.filters.${key}`)} ({count(key)})
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className={styles.status}>{t('library.emptyFilter')}</p>
      ) : (
        <ul className={styles.grid}>
          {visible.map(({ book, quantity, purchasedAt, orderId }) => {
            const isDigital = book.format === 'digital'
            return (
              <li key={book.id} className={styles.card}>
                {/* La portada abre el lector (digital) o el pedido (físico), no la ficha de compra */}
                <Link
                  to={isDigital ? `/biblioteca/${book.id}/leer` : `/pedidos/${orderId}`}
                  className={styles.coverLink}
                  aria-label={t(isDigital ? 'library.readTitle' : 'library.orderTitle', { title: book.title })}
                >
                  <BookCover book={book} size="xl" />
                </Link>
                <div className={styles.body}>
                  <span className={`${styles.badge} ${isDigital ? styles.digital : ''}`}>
                    {isDigital ? t('books.format.digital') : t('books.format.physical')}
                  </span>
                  <h2 className={styles.title}>{book.title}</h2>
                  <p className={styles.meta}>{book.author}</p>
                  <p className={styles.meta}>
                    {t('library.purchased', { date: fmt.date(purchasedAt) })}
                    {!isDigital && (
                      <> · {t('library.units', { count: quantity })}</>
                    )}
                  </p>
                  <div className={styles.actions}>
                    {isDigital ? (
                      <Link className={styles.primary} to={`/biblioteca/${book.id}/leer`}>
                        {t('library.read')}
                      </Link>
                    ) : (
                      <Link className={styles.primary} to={`/pedidos/${orderId}`}>
                        {t('library.viewOrder')}
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
