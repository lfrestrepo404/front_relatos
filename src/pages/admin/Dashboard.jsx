import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { useFormatters } from '../../hooks/useFormatters'
import { useAdminDashboard } from '../../hooks/useAdminDashboard'
import { StatCard } from '../../components/admin/StatCard'
import { SalesChart } from '../../components/admin/SalesChart'
import { BarList } from '../../components/admin/BarList'
import { OrderStatus } from '../../components/orders/OrderStatus'
import { LOW_STOCK_THRESHOLD } from '../../services/adminService'
import { breakdown, countByStatus, summarize } from '../../utils/adminStats'
import styles from './Dashboard.module.css'

const RANGES = [7, 30]
const STATUS_ORDER = ['paid', 'preparing', 'shipped', 'delivered', 'cancelRequested', 'cancelled']

// Panel inicial del administrador: resumen operativo (RF-11, RF-12, RF-17)
export const Dashboard = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { user } = useAuth()
  const { stats, loading } = useAdminDashboard()
  const [range, setRange] = useState(30)

  if (loading) {
    return (
      <p className={styles.status} role="status">
        {t('admin.loading')}
      </p>
    )
  }
  if (!stats) {
    return (
      <p className={styles.status} role="alert">
        {t('admin.error')}
      </p>
    )
  }

  const summary = summarize(stats.daily, range)
  const genreOf = (bookId) => stats.books.find((b) => b.id === bookId)?.genre ?? 'other'
  const topBooks = breakdown(stats.orders, range, (i) => i.title).slice(0, 5)
  const byGenre = breakdown(stats.orders, range, (i) => genreOf(i.bookId))
  const byFormat = breakdown(stats.orders, range, (i) => i.format)
  const statusCounts = countByStatus(stats.orders)
  const attention = stats.pendingCancellations + stats.toShip
  const vs = t('admin.stats.vsPrevious')

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <div>
          <h1 className={styles.heading}>{t('admin.dashboard.title')}</h1>
          <p className={styles.subtitle}>
            {t('admin.dashboard.welcome', { name: user.firstName })}
          </p>
        </div>
        <div className={styles.range} role="group" aria-label={t('admin.range.label')}>
          {RANGES.map((value) => (
            <button
              key={value}
              type="button"
              className={`${styles.rangeBtn} ${range === value ? styles.rangeOn : ''}`}
              aria-pressed={range === value}
              onClick={() => setRange(value)}
            >
              {t('admin.range.days', { count: value })}
            </button>
          ))}
        </div>
      </header>

      <section className={styles.stats} aria-label={t('admin.dashboard.summary')}>
        <StatCard
          label={t('admin.stats.revenue')}
          value={fmt.price(summary.revenue)}
          delta={summary.revenueDelta}
          deltaLabel={vs}
        />
        <StatCard
          label={t('admin.stats.orders')}
          value={fmt.number(summary.orders)}
          delta={summary.ordersDelta}
          deltaLabel={vs}
          to="/admin/pedidos"
        />
        <StatCard label={t('admin.stats.average')} value={fmt.price(summary.average)} />
        <StatCard
          label={t('admin.stats.attention')}
          value={fmt.number(attention)}
          tone={attention > 0 ? 'warn' : 'neutral'}
          hint={t('admin.stats.attentionHint', {
            cancel: stats.pendingCancellations,
            ship: stats.toShip,
          })}
          to="/admin/pedidos"
        />
        <StatCard
          label={t('admin.stats.outOfStock')}
          value={fmt.number(stats.outOfStock.length)}
          tone={stats.outOfStock.length > 0 ? 'bad' : 'neutral'}
          hint={t('admin.stats.lowStock', { count: stats.lowStock.length })}
          to="/admin/inventario"
        />
        <StatCard
          label={t('admin.stats.customersLabel')}
          value={fmt.number(stats.customers)}
          to="/admin/usuarios"
        />
      </section>

      <div className={styles.grid}>
        <section className={styles.card} aria-labelledby="sales-title">
          <div className={styles.cardHead}>
            <h2 id="sales-title">{t('admin.sales.title', { count: range })}</h2>
            <strong>{fmt.price(summary.revenue)}</strong>
          </div>
          <SalesChart days={summary.days} range={range} />
        </section>

        <section className={styles.card} aria-labelledby="top-title">
          <h2 id="top-title">{t('admin.top.title')}</h2>
          <BarList
            rows={topBooks.map((r) => ({
              key: r.key,
              label: r.key,
              hint: t('admin.top.units', { count: r.units }),
              value: r.total,
            }))}
            formatValue={fmt.price}
          />
        </section>
      </div>

      <div className={styles.grid3}>
        <section className={styles.card} aria-labelledby="genre-title">
          <h2 id="genre-title">{t('admin.genre.title')}</h2>
          <BarList
            rows={byGenre.map((r) => ({
              key: r.key,
              label: t(`genres.${r.key}`, { defaultValue: r.key }),
              value: r.total,
            }))}
            formatValue={fmt.price}
          />
        </section>

        <section className={styles.card} aria-labelledby="format-title">
          <h2 id="format-title">{t('admin.format.title')}</h2>
          <BarList
            rows={byFormat.map((r) => ({
              key: r.key,
              label: t(`filters.formatOptions.${r.key}`),
              value: r.total,
            }))}
            formatValue={fmt.price}
          />
        </section>

        <section className={styles.card} aria-labelledby="status-title">
          <h2 id="status-title">{t('admin.status.title')}</h2>
          <BarList
            rows={STATUS_ORDER.map((key) => ({
              key,
              label: t(`order.statuses.${key}`),
              value: statusCounts[key] ?? 0,
            }))}
            formatValue={fmt.number}
          />
        </section>
      </div>

      <div className={styles.grid}>
        <section className={styles.card} aria-labelledby="recent-title">
          <div className={styles.cardHead}>
            <h2 id="recent-title">{t('admin.recent.title')}</h2>
            <Link className={styles.more} to="/admin/pedidos">
              {t('admin.recent.all')}
            </Link>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.recent.order')}</th>
                  <th scope="col">{t('admin.recent.customer')}</th>
                  <th scope="col">{t('admin.recent.date')}</th>
                  <th scope="col">{t('admin.recent.status')}</th>
                  <th scope="col" className={styles.right}>
                    {t('admin.recent.total')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <th scope="row">{order.id}</th>
                    <td>{order.customer}</td>
                    <td>{fmt.date(order.createdAt)}</td>
                    <td>
                      <OrderStatus status={order.status} />
                    </td>
                    <td className={styles.right}>{fmt.price(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.card} aria-labelledby="stock-title">
          <h2 id="stock-title">{t('admin.stock.title')}</h2>
          {stats.outOfStock.length + stats.lowStock.length === 0 ? (
            <p className={styles.muted}>{t('admin.stock.ok')}</p>
          ) : (
            <ul className={styles.stockList}>
              {[...stats.outOfStock, ...stats.lowStock].map((book) => (
                <li key={book.id}>
                  <span>{book.title}</span>
                  <span className={book.stock === 0 ? styles.badOut : styles.badLow}>
                    {book.stock === 0
                      ? t('admin.stock.out')
                      : t('admin.stock.units', { count: book.stock })}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className={styles.note}>
            {t('admin.stock.threshold', { count: LOW_STOCK_THRESHOLD })}
          </p>
          <Link className={styles.more} to="/admin/inventario">
            {t('admin.stock.manage')}
          </Link>
        </section>
      </div>
    </div>
  )
}
