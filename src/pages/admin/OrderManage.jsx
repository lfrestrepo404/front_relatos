import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import {
  advanceOrder,
  cancelOrder,
  getAdminOrder,
  resolveCancellation,
} from '../../services/adminOrdersService'
import { canCancelByStore, nextStatus } from '../../utils/orders'
import { OrderStatus } from '../../components/orders/OrderStatus'
import { Button } from '../../components/common/Button'
import { ChevronLeftIcon } from '../../components/common/Icons'
import styles from './Admin.module.css'
import local from './OrderManage.module.css'

// Detalle y gestión de un pedido: estados, envío y cancelaciones (RF-11/12/13)
export const OrderManage = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { id } = useParams()
  const load = useCallback(() => getAdminOrder(id), [id])
  const { data: order, loading, error, reload } = useAsync(load)
  const [tracking, setTracking] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null) // { key, error }

  const back = (
    <Link className={styles.back} to="/admin/pedidos">
      <ChevronLeftIcon />
      {t('admin.orders.backToList')}
    </Link>
  )

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error || !order) {
    return (
      <div className={styles.page}>
        {back}
        <p className={styles.status} role="alert">{t('admin.orders.notFound')}</p>
      </div>
    )
  }

  const run = async (action, successKey) => {
    setBusy(true)
    setFeedback(null)
    try {
      await action()
      setFeedback({ key: successKey, error: false })
      setConfirmCancel(false)
      setTracking('')
      reload()
    } catch {
      setFeedback({ key: 'admin.orders.actionError', error: true })
    } finally {
      setBusy(false)
    }
  }

  const next = nextStatus(order)
  const pending = order.status === 'cancelRequested'
  const physical = order.items.some((i) => i.format === 'fisico')
  const timeline = [{ status: 'created', at: order.createdAt }, ...(order.history ?? [])]

  return (
    <div className={styles.page}>
      {back}
      <header className={local.top}>
        <div>
          <h1 className={styles.heading}>{t('order.title', { id: order.id })}</h1>
          <p className={styles.subtitle}>{fmt.dateTime(order.createdAt)}</p>
        </div>
        <OrderStatus status={order.status} />
      </header>

      {feedback && (
        <p
          className={`${styles.feedback} ${feedback.error ? styles.feedbackError : ''}`}
          role={feedback.error ? 'alert' : 'status'}
        >
          {t(feedback.key)}
        </p>
      )}

      <div className={local.layout}>
        <div className={local.main}>
          <section className={styles.card} aria-labelledby="items-title">
            <h2 id="items-title">{t('order.items')}</h2>
            <ul className={local.items}>
              {order.items.map((item) => (
                <li key={item.bookId}>
                  <div>
                    <strong>{item.title}</strong>
                    <span className={local.muted}>
                      {t(`filters.formatOptions.${item.format}`)} · {t('order.units', { count: item.quantity })}
                    </span>
                  </div>
                  <span>{fmt.price(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className={local.total}>
              <span>{t('order.total')}</span>
              <strong>{fmt.price(order.total)}</strong>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="who-title">
            <h2 id="who-title">{t('admin.orders.customerData')}</h2>
            <dl className={local.facts}>
              <div>
                <dt>{t('admin.recent.customer')}</dt>
                <dd>{order.customer}</dd>
              </div>
              <div>
                <dt>{t('order.payment')}</dt>
                <dd>
                  {order.payment
                    ? t(`order.paymentMethods.${order.payment.method}`, { last4: order.payment.last4 })
                    : t('admin.orders.demoPayment')}
                </dd>
              </div>
              {physical && (
                <div>
                  <dt>{t('order.shipping')}</dt>
                  <dd>
                    {order.shipping
                      ? `${order.shipping.address}, ${order.shipping.city}, ${order.shipping.country}`
                      : t('admin.orders.demoAddress')}
                  </dd>
                </div>
              )}
              {order.shipment && (
                <div>
                  <dt>{t('admin.orders.tracking')}</dt>
                  <dd>{order.shipment.tracking || t('admin.orders.noTracking')}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <aside className={local.side}>
          {pending && (
            <section className={`${styles.card} ${local.alert}`} aria-labelledby="cancel-title">
              <h2 id="cancel-title">{t('admin.orders.cancelRequest')}</h2>
              <p className={local.muted}>
                {order.cancellation?.requestedAt
                  ? t('admin.orders.requestedOn', { date: fmt.dateTime(order.cancellation.requestedAt) })
                  : t('admin.orders.requestedGeneric')}
              </p>
              <p className={local.reason}>
                {order.cancellation?.reason || t('admin.orders.noReason')}
              </p>
              <div className={local.actions}>
                <Button
                  disabled={busy}
                  onClick={() => run(() => resolveCancellation(order.id, true), 'admin.orders.approved')}
                >
                  {t('admin.orders.approve')}
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => run(() => resolveCancellation(order.id, false), 'admin.orders.rejected')}
                >
                  {t('admin.orders.reject')}
                </Button>
              </div>
            </section>
          )}

          {!pending && (
            <section className={styles.card} aria-labelledby="manage-title">
              <h2 id="manage-title">{t('admin.orders.manage')}</h2>
              {next ? (
                <>
                  {next === 'shipped' && (
                    <label className={local.field}>
                      <span>{t('admin.orders.trackingLabel')}</span>
                      <input
                        className={local.input}
                        value={tracking}
                        onChange={(event) => setTracking(event.target.value)}
                        placeholder={t('admin.orders.trackingPlaceholder')}
                        maxLength={40}
                      />
                    </label>
                  )}
                  <Button
                    disabled={busy}
                    onClick={() => run(() => advanceOrder(order.id, { tracking }), 'admin.orders.updated')}
                  >
                    {t(`admin.orders.advance.${next}`)}
                  </Button>
                </>
              ) : (
                <p className={local.muted}>{t('admin.orders.finalState')}</p>
              )}

              {canCancelByStore(order) &&
                (confirmCancel ? (
                  <div className={local.confirm} role="group" aria-label={t('admin.orders.cancelOrder')}>
                    <p>{t('admin.orders.cancelConfirm')}</p>
                    <div className={local.actions}>
                      <Button
                        className={local.danger}
                        disabled={busy}
                        onClick={() => run(() => cancelOrder(order.id), 'admin.orders.cancelled')}
                      >
                        {t('admin.orders.cancelYes')}
                      </Button>
                      <Button variant="secondary" disabled={busy} onClick={() => setConfirmCancel(false)}>
                        {t('order.cancel.back')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="secondary" onClick={() => setConfirmCancel(true)}>
                    {t('admin.orders.cancelOrder')}
                  </Button>
                ))}
            </section>
          )}

          <section className={styles.card} aria-labelledby="history-title">
            <h2 id="history-title">{t('admin.orders.history')}</h2>
            <ol className={local.timeline}>
              {timeline.map((step, index) => (
                <li key={`${step.status}-${index}`}>
                  <strong>
                    {step.status === 'created' ? t('admin.orders.created') : t(`order.statuses.${step.status}`)}
                  </strong>
                  <span className={local.muted}>{fmt.dateTime(step.at)}</span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  )
}
