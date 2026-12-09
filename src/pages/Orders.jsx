import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useBooks } from '../hooks/useBooks'
import { useOrders } from '../hooks/useOrders'
import { useFormatters } from '../hooks/useFormatters'
import { BookCover } from '../components/books/BookCover'
import { OrderStatus } from '../components/orders/OrderStatus'
import { Button } from '../components/common/Button'
import { PackageIcon } from '../components/common/Icons'
import styles from './Orders.module.css'

const MAX_THUMBS = 4

// Mis pedidos: historial con estado actual de cada pedido (RF-11/12)
export const Orders = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { orders, loading } = useOrders(user.id)
  const { books } = useBooks()

  if (loading) {
    return (
      <p className={styles.status} role="status">
        {t('orders.loading')}
      </p>
    )
  }

  if (orders.length === 0) {
    return (
      <section className={styles.empty}>
        <PackageIcon className={styles.emptyIcon} />
        <h1>{t('orders.title')}</h1>
        <p>{t('orders.empty')}</p>
        <Button onClick={() => navigate('/')}>{t('orders.emptyAction')}</Button>
      </section>
    )
  }

  return (
    <section aria-labelledby="orders-title">
      <h1 id="orders-title" className={styles.heading}>
        {t('orders.title')}
      </h1>
      <p className={styles.subtitle}>{t('orders.count', { count: orders.length })}</p>

      <ul className={styles.list}>
        {orders.map((order) => {
          const units = order.items.reduce((sum, item) => sum + item.quantity, 0)
          const thumbs = order.items
            .map((item) => books.find((b) => b.id === item.bookId))
            .filter(Boolean)
          return (
            <li key={order.id} className={styles.card}>
              <div className={styles.top}>
                <div>
                  <h2 className={styles.id}>{t('order.title', { id: order.id })}</h2>
                  <p className={styles.date}>{fmt.dateTime(order.createdAt)}</p>
                </div>
                <OrderStatus status={order.status} />
              </div>

              <div className={styles.thumbs}>
                {thumbs.slice(0, MAX_THUMBS).map((book) => (
                  <BookCover key={book.id} book={book} size="md" />
                ))}
                {thumbs.length > MAX_THUMBS && (
                  <span className={styles.more}>+{thumbs.length - MAX_THUMBS}</span>
                )}
                <p className={styles.titles}>
                  {order.items.map((item) => item.title).join(', ')}
                </p>
              </div>

              <div className={styles.bottom}>
                <div>
                  <span className={styles.units}>{t('orders.products', { count: units })}</span>
                  <strong className={styles.total}>{fmt.price(order.total)}</strong>
                </div>
                <Link className={styles.detail} to={`/pedidos/${order.id}`}>
                  {t('orders.viewDetail')}
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
