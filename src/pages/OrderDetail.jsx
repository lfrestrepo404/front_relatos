import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useBooks } from '../hooks/useBooks'
import { useOrder } from '../hooks/useOrder'
import { useFormatters } from '../hooks/useFormatters'
import { BookCover } from '../components/books/BookCover'
import { Button } from '../components/common/Button'
import { CheckIcon } from '../components/common/Icons'
import { OrderStatus } from '../components/orders/OrderStatus'
import { CancelOrder } from '../components/orders/CancelOrder'
import { canRequestCancellation, hasPhysicalItems } from '../utils/orders'
import styles from './OrderDetail.module.css'

// Detalle de un pedido. Tras pagar se muestra con el banner de confirmación.
export const OrderDetail = () => {
  const { id } = useParams()
  const { t } = useTranslation()
  const fmt = useFormatters()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { order: loaded, status } = useOrder(id, user.id)
  const { books } = useBooks()
  // Pedido actualizado localmente tras solicitar la cancelación
  const [updated, setUpdated] = useState(null)
  const order = updated?.id === loaded?.id ? updated : loaded

  if (status === 'loading') {
    return (
      <p className={styles.status} role="status">
        {t('order.loading')}
      </p>
    )
  }

  if (status === 'notFound') {
    return (
      <section className={styles.notFound}>
        <h1>{t('order.notFoundTitle')}</h1>
        <p>{t('order.notFoundText')}</p>
        <Button onClick={() => navigate('/')}>{t('order.keepExploring')}</Button>
      </section>
    )
  }

  const justPaid = location.state?.justPaid
  const hasDigital = order.items.some((item) => item.format === 'digital')
  const { shipping, payment } = order

  return (
    <div className={styles.page}>
      {justPaid && (
        <div className={styles.banner} role="status">
          <span className={styles.bannerIcon} aria-hidden="true">
            <CheckIcon />
          </span>
          <div>
            <h1>{t('order.confirmedTitle')}</h1>
            <p>{t('order.confirmedText', { id: order.id })}</p>
          </div>
        </div>
      )}

      <article className={styles.card} aria-labelledby="order-title">
        <header className={styles.header}>
          {justPaid ? (
            <h2 id="order-title" className={styles.title}>
              {t('order.title', { id: order.id })}
            </h2>
          ) : (
            <h1 id="order-title" className={styles.title}>
              {t('order.title', { id: order.id })}
            </h1>
          )}
          <OrderStatus status={order.status} />
        </header>
        <p className={styles.date}>{fmt.dateTime(order.createdAt)}</p>

        <h3 className={styles.subheading}>{t('order.items')}</h3>
        <ul className={styles.items}>
          {order.items.map((item) => {
            const book = books.find((b) => b.id === item.bookId)
            return (
              <li key={item.bookId} className={styles.item}>
                {book && <BookCover book={book} size="sm" />}
                <div className={styles.itemInfo}>
                  <Link to={`/libro/${item.bookId}`}>{item.title}</Link>
                  <span>
                    {item.author} · {t('order.units', { count: item.quantity })}
                  </span>
                </div>
                <span className={styles.itemPrice}>
                  {fmt.price(item.price * item.quantity)}
                </span>
              </li>
            )
          })}
        </ul>

        <dl className={styles.details}>
          <div>
            <dt>{t('order.payment')}</dt>
            <dd>
              {t(`order.paymentMethods.${payment.method}`, { last4: payment.last4 })}
            </dd>
          </div>
          {shipping && (
            <div>
              <dt>{t('order.shipping')}</dt>
              <dd>
                {shipping.fullName}
                <br />
                {shipping.address}, {shipping.city}, {shipping.country}
                <br />
                {shipping.phone}
              </dd>
            </div>
          )}
          <div className={styles.total}>
            <dt>{t('order.total')}</dt>
            <dd>{fmt.price(order.total)}</dd>
          </div>
        </dl>

        {order.status === 'cancelRequested' && (
          <div className={styles.notice} role="status">
            <strong>{t('order.cancel.requestedTitle')}</strong>
            <span>
              {t('order.cancel.requestedText', {
                date: fmt.dateTime(order.cancellation.requestedAt),
              })}
            </span>
          </div>
        )}

        {order.cancellation?.resolution === 'rejected' && order.status !== 'cancelRequested' && (
          <div className={styles.notice} role="status">
            <strong>{t('order.cancel.rejectedTitle')}</strong>
            <span>{t('order.cancel.rejectedText')}</span>
          </div>
        )}

        {order.shipment?.tracking && (
          <p className={styles.hint}>{t('order.tracking', { code: order.shipment.tracking })}</p>
        )}

        {canRequestCancellation(order) && (
          <CancelOrder order={order} userId={user.id} onRequested={setUpdated} />
        )}
        {!canRequestCancellation(order) &&
          ['shipped', 'delivered'].includes(order.status) &&
          hasPhysicalItems(order) && (
            <p className={styles.hint}>{t('order.cancel.notAllowed')}</p>
          )}

        {hasDigital && (
          <div className={styles.digital}>
            <strong>{t('order.digitalTitle')}</strong>
            <span>{t('order.digitalText')}</span>
            <Link to="/biblioteca">{t('order.goLibrary')}</Link>
          </div>
        )}
      </article>

      <Button variant="secondary" onClick={() => navigate('/')} className={styles.back}>
        {t('order.keepExploring')}
      </Button>
    </div>
  )
}
