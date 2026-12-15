import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import { getAllBooks, setBookActive } from '../../services/booksService'
import { BookCover } from '../../components/books/BookCover'
import {
  ArchiveIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  PlusIcon,
  RestoreIcon,
} from '../../components/common/Icons'
import styles from './Admin.module.css'
import local from './Catalog.module.css'

const FILTERS = ['all', 'active', 'inactive']
const PAGE_SIZE = 10

// Gestión del catálogo: listado, alta, edición y baja de libros (RF-04)
export const AdminCatalog = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { data: books, loading, error, reload } = useAsync(getAllBooks)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [confirmId, setConfirmId] = useState(null)
  const [busyId, setBusyId] = useState(null)

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error) return <p className={styles.status} role="alert">{t('admin.error')}</p>

  const text = query.trim().toLowerCase()
  const countOf = (key) =>
    books.filter((b) => key === 'all' || (key === 'active') === b.active).length
  const filtered = books.filter(
    (b) =>
      (filter === 'all' || (filter === 'active') === b.active) &&
      (!text || b.title.toLowerCase().includes(text) || b.author.toLowerCase().includes(text)),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const toggle = async (book) => {
    setBusyId(book.id)
    await setBookActive(book.id, !book.active)
    setConfirmId(null)
    setBusyId(null)
    reload()
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <h1 className={styles.heading}>{t('admin.catalog.title')}</h1>
          <p className={styles.subtitle}>{t('admin.catalog.subtitle', { count: books.length })}</p>
        </div>
        <Link className={local.newBtn} to="/admin/catalogo/nuevo">
          <PlusIcon />
          {t('admin.catalog.new')}
        </Link>
      </header>

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          placeholder={t('admin.catalog.search')}
          aria-label={t('admin.catalog.search')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
        <div className={styles.chips} role="group" aria-label={t('admin.catalog.filterState')}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.chip} ${filter === key ? styles.chipOn : ''}`}
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key)
                setPage(1)
              }}
            >
              {t(`admin.catalog.filters.${key}`)}
              <span className={styles.count}>{countOf(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <section className={styles.card} aria-label={t('admin.catalog.title')}>
        {rows.length === 0 ? (
          <p className={styles.empty}>{t('admin.catalog.empty')}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.catalog.book')}</th>
                  <th scope="col">{t('admin.catalog.genre')}</th>
                  <th scope="col">{t('admin.catalog.format')}</th>
                  <th scope="col" className={styles.right}>{t('admin.catalog.price')}</th>
                  <th scope="col" className={styles.right}>{t('admin.catalog.stock')}</th>
                  <th scope="col">{t('admin.catalog.state')}</th>
                  <th scope="col" className={styles.right}>{t('admin.catalog.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((book) => (
                  <tr key={book.id} className={book.active ? '' : local.inactive}>
                    <th scope="row">
                      <div className={local.book}>
                        <BookCover book={book} size="sm" />
                        <div>
                          <Link className={styles.rowLink} to={`/admin/catalogo/${book.id}`}>
                            {book.title}
                          </Link>
                          <span className={local.author}>{book.author}</span>
                        </div>
                      </div>
                    </th>
                    <td>{t(`genres.${book.genre}`, { defaultValue: book.genre })}</td>
                    <td>{t(`filters.formatOptions.${book.format}`)}</td>
                    <td className={styles.right}>{fmt.price(book.price)}</td>
                    <td className={styles.right}>
                      {book.stock === null ? '—' : book.stock === 0 ? (
                        <span className={`${styles.pill} ${styles.pillBad}`}>{t('admin.stock.out')}</span>
                      ) : (
                        book.stock
                      )}
                    </td>
                    <td>
                      <span className={`${styles.pill} ${book.active ? styles.pillOk : styles.pillOff}`}>
                        {t(book.active ? 'admin.catalog.active' : 'admin.catalog.inactive')}
                      </span>
                    </td>
                    <td className={styles.right}>
                      {confirmId === book.id ? (
                        <div className={styles.actions} role="group" aria-label={t('admin.catalog.confirmLabel')}>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${styles.iconBtnOk}`}
                            aria-label={t('admin.catalog.confirm')}
                            title={t('admin.catalog.confirm')}
                            disabled={busyId === book.id}
                            onClick={() => toggle(book)}
                          >
                            <CheckIcon />
                          </button>
                          <button
                            type="button"
                            className={styles.iconBtn}
                            aria-label={t('order.cancel.back')}
                            title={t('order.cancel.back')}
                            onClick={() => setConfirmId(null)}
                          >
                            <CloseIcon />
                          </button>
                        </div>
                      ) : (
                        <div className={styles.actions}>
                          <Link
                            className={styles.iconBtn}
                            to={`/admin/catalogo/${book.id}`}
                            aria-label={t('admin.catalog.edit')}
                            title={t('admin.catalog.edit')}
                          >
                            <EditIcon />
                          </Link>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${book.active ? styles.iconBtnDanger : ''}`}
                            aria-label={t(book.active ? 'admin.catalog.deactivate' : 'admin.catalog.reactivate')}
                            title={t(book.active ? 'admin.catalog.deactivate' : 'admin.catalog.reactivate')}
                            onClick={() => setConfirmId(book.id)}
                          >
                            {book.active ? <ArchiveIcon /> : <RestoreIcon />}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className={styles.pager}>
            <span>{t('admin.orders.page', { current, pages })}</span>
            <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
              {t('admin.orders.prev')}
            </button>
            <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>
              {t('admin.orders.next')}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
