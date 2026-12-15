import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import { getAdminOrders } from '../../services/adminOrdersService'
import { OrderStatus } from '../../components/orders/OrderStatus'
import styles from './Admin.module.css'

const FILTERS = ['all', 'paid', 'preparing', 'shipped', 'delivered', 'cancelRequested', 'cancelled']
const PAGE_SIZE = 12

// Gestión de pedidos: listado con búsqueda y filtro por estado (RF-12)
export const AdminOrders = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { data: orders, loading, error } = useAsync(getAdminOrders)
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error) return <p className={styles.status} role="alert">{t('admin.error')}</p>

  const countOf = (key) =>
    key === 'all' ? orders.length : orders.filter((o) => o.status === key).length
  const text = query.trim().toLowerCase()
  const filtered = orders.filter(
    (o) =>
      (status === 'all' || o.status === status) &&
      (!text || o.id.toLowerCase().includes(text) || o.customer.toLowerCase().includes(text)),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.heading}>{t('admin.orders.title')}</h1>
        <p className={styles.subtitle}>{t('admin.orders.subtitle', { count: filtered.length })}</p>
      </header>

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          placeholder={t('admin.orders.search')}
          aria-label={t('admin.orders.search')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
        <div className={styles.chips} role="group" aria-label={t('admin.orders.filterStatus')}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.chip} ${status === key ? styles.chipOn : ''}`}
              aria-pressed={status === key}
              onClick={() => {
                setStatus(key)
                setPage(1)
              }}
            >
              {key === 'all' ? t('admin.orders.all') : t(`order.statuses.${key}`)}
              <span className={styles.count}>{countOf(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <section className={styles.card} aria-label={t('admin.orders.title')}>
        {rows.length === 0 ? (
          <p className={styles.empty}>{t('admin.orders.empty')}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.recent.order')}</th>
                  <th scope="col">{t('admin.recent.customer')}</th>
                  <th scope="col">{t('admin.recent.date')}</th>
                  <th scope="col">{t('admin.orders.items')}</th>
                  <th scope="col">{t('admin.recent.status')}</th>
                  <th scope="col" className={styles.right}>{t('admin.recent.total')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id}>
                    <th scope="row">
                      <Link className={styles.rowLink} to={`/admin/pedidos/${order.id}`}>
                        {order.id}
                      </Link>
                    </th>
                    <td>{order.customer}</td>
                    <td>{fmt.date(order.createdAt)}</td>
                    <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                    <td><OrderStatus status={order.status} /></td>
                    <td className={styles.right}>{fmt.price(order.total)}</td>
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
