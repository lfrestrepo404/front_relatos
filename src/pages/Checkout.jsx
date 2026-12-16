import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useFormatters } from '../hooks/useFormatters'
import { BookCover } from '../components/books/BookCover'
import { PaymentSection } from '../components/checkout/PaymentSection'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import { LockIcon, PhoneIcon, UserIcon } from '../components/common/Icons'
import { placeOrder } from '../services/ordersService'
import {
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCard,
  validateShipping,
} from '../utils/checkout'
import styles from './Checkout.module.css'

const ERROR_KEYS = {
  PAYMENT_REJECTED: 'checkout.errors.rejected',
  PAYMENT_CANCELLED: 'checkout.errors.cancelled',
  OUT_OF_STOCK: 'checkout.errors.outOfStock',
}

export const Checkout = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { items, total, subtotal, clear } = useCart()

  const [shipping, setShipping] = useState({
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    phone: user.phone ?? '',
    country: user.country ?? '',
    city: user.city ?? '',
    address: '',
    notes: '',
  })
  const [method, setMethod] = useState('card')
  const [card, setCard] = useState({ number: '', holder: '', expiry: '', cvv: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const abortRef = useRef(null)

  // Si el usuario sale de la página con un pago en curso, se cancela
  useEffect(() => () => abortRef.current?.abort(), [])

  // RF-09: solo los libros físicos necesitan datos de entrega
  const needsShipping = items.some(({ book }) => book.format === 'fisico')

  const handleShippingChange = (event) => {
    const { name, value } = event.target
    setShipping((prev) => ({ ...prev, [name]: value }))
  }

  const handleCardChange = (event) => {
    const { name, value } = event.target
    const formatters = {
      number: formatCardNumber,
      expiry: formatExpiry,
      cvv: digitsOnly,
    }
    setCard((prev) => ({ ...prev, [name]: (formatters[name] ?? ((v) => v))(value) }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const next = {
      ...(needsShipping ? validateShipping(shipping) : {}),
      ...(method === 'card' ? validateCard(card) : {}),
    }
    setErrors(next)
    setSubmitError(null)
    if (Object.keys(next).length > 0) {
      setSubmitError({ key: 'checkout.errors.form' })
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setSubmitting(true)
    try {
      const order = await placeOrder(
        {
          user,
          items,
          total,
          shipping: needsShipping ? shipping : null,
          payment: { method, number: digitsOnly(card.number) },
        },
        { signal: controller.signal },
      )
      // Pago satisfactorio (Actividad 1): alerta, vaciar carrito y volver a la principal, en ese orden
      window.alert(t('checkout.success', { id: order.id }))
      clear()
      navigate('/', { replace: true })
    } catch (error) {
      setSubmitError({
        key: ERROR_KEYS[error.code] ?? 'checkout.errors.generic',
        params: { titles: error.titles?.join(', ') },
      })
      setSubmitting(false)
    } finally {
      abortRef.current = null
    }
  }

  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <h1>{t('checkout.emptyTitle')}</h1>
        <p>{t('checkout.emptyText')}</p>
        <Button onClick={() => navigate('/')}>{t('checkout.emptyAction')}</Button>
      </section>
    )
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>{t('checkout.title')}</h1>

      <form className={styles.layout} onSubmit={handleSubmit} noValidate>
        <div className={styles.main}>
          <section className={styles.section} aria-labelledby="shipping-title">
            <h2 id="shipping-title" className={styles.title}>
              {t('checkout.shipping.title')}
            </h2>
            {needsShipping ? (
              <>
                <p className={styles.subtitle}>{t('checkout.shipping.subtitle')}</p>
                <div className={styles.fields}>
                  <Input
                    label={t('checkout.shipping.fullName.label')}
                    icon={UserIcon}
                    name="fullName"
                    autoComplete="name"
                    placeholder={t('checkout.shipping.fullName.placeholder')}
                    value={shipping.fullName}
                    onChange={handleShippingChange}
                    disabled={submitting}
                    error={errors.fullName && t(errors.fullName)}
                  />
                  <Input
                    label={t('checkout.shipping.phone.label')}
                    icon={PhoneIcon}
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    placeholder={t('checkout.shipping.phone.placeholder')}
                    value={shipping.phone}
                    onChange={handleShippingChange}
                    disabled={submitting}
                    error={errors.phone && t(errors.phone)}
                  />
                  <div className={styles.row}>
                    <Input
                      label={t('checkout.shipping.country.label')}
                      name="country"
                      autoComplete="country-name"
                      placeholder={t('checkout.shipping.country.placeholder')}
                      value={shipping.country}
                      onChange={handleShippingChange}
                      disabled={submitting}
                      error={errors.country && t(errors.country)}
                    />
                    <Input
                      label={t('checkout.shipping.city.label')}
                      name="city"
                      autoComplete="address-level2"
                      placeholder={t('checkout.shipping.city.placeholder')}
                      value={shipping.city}
                      onChange={handleShippingChange}
                      disabled={submitting}
                      error={errors.city && t(errors.city)}
                    />
                  </div>
                  <Input
                    label={t('checkout.shipping.address.label')}
                    name="address"
                    autoComplete="street-address"
                    placeholder={t('checkout.shipping.address.placeholder')}
                    value={shipping.address}
                    onChange={handleShippingChange}
                    disabled={submitting}
                    error={errors.address && t(errors.address)}
                  />
                  <Input
                    label={t('checkout.shipping.notes.label')}
                    name="notes"
                    placeholder={t('checkout.shipping.notes.placeholder')}
                    value={shipping.notes}
                    onChange={handleShippingChange}
                    disabled={submitting}
                  />
                </div>
              </>
            ) : (
              <p className={styles.note}>{t('checkout.shipping.digitalOnly')}</p>
            )}
          </section>

          <PaymentSection
            method={method}
            onMethodChange={setMethod}
            card={card}
            onCardChange={handleCardChange}
            errors={errors}
            disabled={submitting}
          />
        </div>

        <aside className={styles.summary} aria-labelledby="summary-title">
          <h2 id="summary-title" className={styles.title}>
            {t('checkout.summary.title')}
          </h2>
          <ul className={styles.items}>
            {items.map(({ book, quantity }) => (
              <li key={book.id} className={styles.item}>
                <BookCover book={book} size="sm" />
                <div className={styles.itemInfo}>
                  <strong>{book.title}</strong>
                  <span>{t('checkout.summary.units', { count: quantity })}</span>
                </div>
                <span className={styles.itemPrice}>
                  {fmt.price(book.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className={styles.totals}>
            <div>
              <dt>{t('checkout.summary.subtotal')}</dt>
              <dd>{fmt.price(subtotal)}</dd>
            </div>
            <div className={styles.grandTotal}>
              <dt>{t('checkout.summary.total')}</dt>
              <dd>{fmt.price(total)}</dd>
            </div>
          </dl>

          {submitError && (
            <p className={styles.error} role="alert">
              {t(submitError.key, submitError.params)}
            </p>
          )}

          <Button
            type="submit"
            icon={LockIcon}
            className={styles.pay}
            disabled={submitting}
          >
            {submitting
              ? t('checkout.summary.paying')
              : t('checkout.summary.pay', { total: fmt.price(total) })}
          </Button>
          {submitting && (
            <Button
              variant="secondary"
              className={styles.cancel}
              onClick={() => abortRef.current?.abort()}
            >
              {t('checkout.summary.cancel')}
            </Button>
          )}
          <p className={styles.secure}>
            {t('checkout.summary.secure')}
          </p>
        </aside>
      </form>
    </div>
  )
}
