import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import { adjustStock, getAllBooks, getStockMovements, restockBook } from '../../services/booksService'
import { LOW_STOCK_THRESHOLD } from '../../services/adminService'
import { StatCard } from '../../components/admin/StatCard'
import { Button } from '../../components/common/Button'
import { CloseIcon, EditIcon, HistoryIcon, PlusIcon } from '../../components/common/Icons'
import styles from './Admin.module.css'
import local from './Inventory.module.css'

const FILTERS = ['all', 'out', 'low', 'ok']
const REASONS = ['restock', 'adjustment', 'damage']
const PAGE_SIZE = 10

// Botón de acción con icono: el nombre va en tooltip y en la etiqueta accesible
const IconAction = ({ label, icon: Icon, danger = false, ...rest }) => (
  <button
    type="button"
    className={`${styles.iconBtn} ${danger ? styles.iconBtnDanger : ''}`}
    aria-label={label}
    title={label}
    {...rest}
  >
    <Icon />
  </button>
)

const levelOf = (stock) =>
  stock === 0 ? 'out' : stock <= LOW_STOCK_THRESHOLD ? 'low' : 'ok'

// Inventario de libros físicos: consulta, ajuste y movimientos (RF-10)
export const AdminInventory = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const load = useCallback(
    async () => {
      const [books, movements] = await Promise.all([getAllBooks(), getStockMovements()])
      return { books: books.filter((b) => b.stock !== null), movements }
    },
    [],
  )
  const { data, loading, error, reload } = useAsync(load)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // { id, qty, reason, error }
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [historyId, setHistoryId] = useState(null)
  const movesRef = useRef(null)

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error) return <p className={styles.status} role="alert">{t('admin.error')}</p>

  const { books, movements } = data
  const text = query.trim().toLowerCase()
  const countOf = (key) => books.filter((b) => key === 'all' || levelOf(b.stock) === key).length
  const filtered = books.filter(
    (b) =>
      (filter === 'all' || levelOf(b.stock) === filter) &&
      (!text || b.title.toLowerCase().includes(text) || b.author.toLowerCase().includes(text)),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const historyBook = books.find((b) => b.id === historyId)
  const shownMoves = (historyId ? movements.filter((m) => m.bookId === historyId) : movements).slice(0, 15)
  const totalUnits = books.reduce((sum, b) => sum + b.stock, 0)

  const startEdit = (book, mode) => {
    setFeedback(null)
    setEditing({
      id: book.id,
      mode,
      qty: mode === 'adjust' ? String(book.stock) : '',
      reason: 'adjustment',
      note: '',
      error: '',
    })
  }

  const showHistory = (bookId) => {
    setHistoryId(bookId)
    // espera al render para llevar la vista al historial
    setTimeout(() => movesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const save = async (book) => {
    const qty = Number(editing.qty)
    const whole = editing.qty !== '' && Number.isInteger(qty)
    if (editing.mode === 'restock') {
      if (!whole || qty < 1) return setEditing({ ...editing, error: 'admin.inventory.errors.restock' })
    } else {
      if (!whole || qty < 0) return setEditing({ ...editing, error: 'admin.inventory.errors.invalid' })
      if (qty === book.stock) return setEditing({ ...editing, error: 'admin.inventory.errors.same' })
    }
    setSaving(true)
    try {
      if (editing.mode === 'restock') {
        await restockBook(book.id, qty, editing.note)
        setFeedback({ key: 'admin.inventory.restocked', error: false, title: book.title, units: qty })
      } else {
        await adjustStock(book.id, qty, editing.reason, editing.note)
        setFeedback({ key: 'admin.inventory.saved', error: false, title: book.title })
      }
      setEditing(null)
      reload()
    } catch {
      setFeedback({ key: 'admin.inventory.saveError', error: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.heading}>{t('admin.inventory.title')}</h1>
        <p className={styles.subtitle}>{t('admin.inventory.subtitle')}</p>
      </header>

      <section className={local.stats} aria-label={t('admin.dashboard.summary')}>
        <StatCard label={t('admin.inventory.totalUnits')} value={fmt.number(totalUnits)} />
        <StatCard
          label={t('admin.stats.outOfStock')}
          value={fmt.number(countOf('out'))}
          tone={countOf('out') > 0 ? 'bad' : 'neutral'}
        />
        <StatCard
          label={t('admin.inventory.lowStock')}
          value={fmt.number(countOf('low'))}
          tone={countOf('low') > 0 ? 'warn' : 'neutral'}
          hint={t('admin.stock.threshold', { count: LOW_STOCK_THRESHOLD })}
        />
      </section>

      {feedback && (
        <p
          className={`${styles.feedback} ${feedback.error ? styles.feedbackError : ''}`}
          role={feedback.error ? 'alert' : 'status'}
        >
          {t(feedback.key, { title: feedback.title, units: feedback.units })}
        </p>
      )}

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
        <div className={styles.chips} role="group" aria-label={t('admin.inventory.filterLevel')}>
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
              {t(`admin.inventory.filters.${key}`)}
              <span className={styles.count}>{countOf(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <section className={styles.card} aria-label={t('admin.inventory.title')}>
        {rows.length === 0 ? (
          <p className={styles.empty}>{t('admin.catalog.empty')}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.catalog.book')}</th>
                  <th scope="col" className={styles.right}>{t('admin.inventory.units')}</th>
                  <th scope="col">{t('admin.inventory.level')}</th>
                  <th scope="col" className={styles.right}>{t('admin.catalog.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((book) => {
                  const level = levelOf(book.stock)
                  const isEditing = editing?.id === book.id
                  return (
                    <tr key={book.id} className={book.active ? '' : local.inactive}>
                      <th scope="row">
                        {book.title}
                        <span className={local.author}>
                          {book.author}
                          {!book.active && ` · ${t('admin.catalog.inactive')}`}
                        </span>
                      </th>
                      <td className={styles.right}>{book.stock}</td>
                      <td>
                        <span
                          className={`${styles.pill} ${
                            level === 'out' ? styles.pillBad : level === 'low' ? styles.pillWarn : styles.pillOk
                          }`}
                        >
                          {t(`admin.inventory.levels.${level}`)}
                        </span>
                      </td>
                      <td className={styles.right}>
                        {isEditing ? (
                          <form
                            className={local.editor}
                            noValidate
                            onSubmit={(event) => {
                              event.preventDefault()
                              save(book)
                            }}
                          >
                            <label>
                              <span className="sr-only">
                                {t(editing.mode === 'restock' ? 'admin.inventory.unitsReceived' : 'admin.inventory.newUnits')}
                              </span>
                              <input
                                className={local.qty}
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={editing.mode === 'restock' ? t('admin.inventory.unitsReceived') : undefined}
                                value={editing.qty}
                                onChange={(event) =>
                                  setEditing({ ...editing, qty: event.target.value, error: '' })
                                }
                                aria-invalid={Boolean(editing.error)}
                                autoFocus
                              />
                            </label>
                            {editing.mode === 'adjust' && (
                              <label>
                                <span className="sr-only">{t('admin.inventory.reason')}</span>
                                <select
                                  className={local.reason}
                                  value={editing.reason}
                                  onChange={(event) => setEditing({ ...editing, reason: event.target.value })}
                                >
                                  {REASONS.map((r) => (
                                    <option key={r} value={r}>{t(`admin.inventory.reasons.${r}`)}</option>
                                  ))}
                                </select>
                              </label>
                            )}
                            <label>
                              <span className="sr-only">{t('admin.inventory.reference')}</span>
                              <input
                                className={local.note}
                                maxLength={60}
                                placeholder={t(editing.mode === 'restock' ? 'admin.inventory.referencePlaceholder' : 'admin.inventory.notePlaceholder')}
                                value={editing.note}
                                onChange={(event) => setEditing({ ...editing, note: event.target.value })}
                              />
                            </label>
                            <Button type="submit" className={local.saveBtn} disabled={saving}>
                              {saving ? t('admin.bookForm.saving') : t('admin.inventory.save')}
                            </Button>
                            <IconAction
                              label={t('order.cancel.back')}
                              icon={CloseIcon}
                              onClick={() => setEditing(null)}
                            />
                            {editing.error && (
                              <span className={local.error} role="alert">{t(editing.error)}</span>
                            )}
                          </form>
                        ) : (
                          <div className={styles.actions}>
                            <IconAction
                              label={t('admin.inventory.restock')}
                              icon={PlusIcon}
                              onClick={() => startEdit(book, 'restock')}
                            />
                            <IconAction
                              label={t('admin.inventory.adjust')}
                              icon={EditIcon}
                              onClick={() => startEdit(book, 'adjust')}
                            />
                            <IconAction
                              label={t('admin.inventory.history')}
                              icon={HistoryIcon}
                              onClick={() => showHistory(book.id)}
                            />
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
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

      <section className={styles.card} aria-labelledby="moves-title" ref={movesRef}>
        <div className={local.movesHead}>
          <h2 id="moves-title">
            {historyBook
              ? t('admin.inventory.movementsOf', { title: historyBook.title })
              : t('admin.inventory.movements')}
          </h2>
          {historyBook && (
            <Button variant="secondary" className={local.showAll} onClick={() => setHistoryId(null)}>
              {t('admin.inventory.showAll')}
            </Button>
          )}
        </div>
        {shownMoves.length === 0 && <p className={styles.empty}>{t('admin.inventory.noMovements')}</p>}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('admin.recent.date')}</th>
                <th scope="col">{t('admin.catalog.book')}</th>
                <th scope="col">{t('admin.inventory.reason')}</th>
                <th scope="col" className={styles.right}>{t('admin.inventory.change')}</th>
                <th scope="col" className={styles.right}>{t('admin.inventory.units')}</th>
              </tr>
            </thead>
            <tbody>
              {shownMoves.map((move) => {
                const delta = move.to - move.from
                return (
                  <tr key={move.id}>
                    <td>{fmt.dateTime(move.at)}</td>
                    <td>{move.title}</td>
                    <td>
                      {t(`admin.inventory.reasons.${move.reason}`)}
                      {move.note && <span className={local.moveNote}>{move.note}</span>}
                    </td>
                    <td className={`${styles.right} ${delta < 0 ? local.neg : local.pos}`}>
                      {delta > 0 ? `+${delta}` : delta}
                    </td>
                    <td className={styles.right}>
                      {move.from} → {move.to}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
