import { useTranslation } from 'react-i18next'
import { Input } from '../common/Input'
import { BankIcon, CreditCardIcon, LockIcon, UserIcon, WalletIcon } from '../common/Icons'
import styles from './PaymentSection.module.css'

const PAYMENT_METHODS = [
  { id: 'card', icon: CreditCardIcon },
  { id: 'paypal', icon: WalletIcon },
  { id: 'pse', icon: BankIcon },
]

// Selector de método de pago y, si es tarjeta, sus datos (RF-08: métodos disponibles)
export const PaymentSection = ({
  method,
  onMethodChange,
  card,
  onCardChange,
  errors,
  disabled,
}) => {
  const { t } = useTranslation()

  return (
    <section className={styles.section} aria-labelledby="payment-title">
      <h2 id="payment-title" className={styles.title}>
        {t('checkout.payment.title')}
      </h2>

      <fieldset className={styles.methods} disabled={disabled}>
        <legend className="sr-only">{t('checkout.payment.legend')}</legend>
        {PAYMENT_METHODS.map(({ id, icon: Icon }) => (
          <label key={id} className={styles.method}>
            <input
              type="radio"
              name="paymentMethod"
              value={id}
              checked={method === id}
              onChange={() => onMethodChange(id)}
              className={styles.radio}
            />
            <Icon className={styles.methodIcon} />
            <span className={styles.methodText}>
              <strong>{t(`checkout.payment.methods.${id}.name`)}</strong>
              <span>{t(`checkout.payment.methods.${id}.description`)}</span>
            </span>
            <span className={styles.check} aria-hidden="true" />
          </label>
        ))}
      </fieldset>

      {method === 'card' ? (
        <div className={styles.card}>
          <Input
            label={t('checkout.payment.card.number.label')}
            icon={CreditCardIcon}
            name="number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder={t('checkout.payment.card.number.placeholder')}
            value={card.number}
            onChange={onCardChange}
            disabled={disabled}
            error={errors.number && t(errors.number)}
          />
          <Input
            label={t('checkout.payment.card.holder.label')}
            icon={UserIcon}
            name="holder"
            autoComplete="cc-name"
            placeholder={t('checkout.payment.card.holder.placeholder')}
            value={card.holder}
            onChange={onCardChange}
            disabled={disabled}
            error={errors.holder && t(errors.holder)}
          />
          <div className={styles.row}>
            <Input
              label={t('checkout.payment.card.expiry.label')}
              name="expiry"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder={t('checkout.payment.card.expiry.placeholder')}
              value={card.expiry}
              onChange={onCardChange}
              disabled={disabled}
              error={errors.expiry && t(errors.expiry)}
            />
            <Input
              label={t('checkout.payment.card.cvv.label')}
              icon={LockIcon}
              name="cvv"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              placeholder={t('checkout.payment.card.cvv.placeholder')}
              value={card.cvv}
              onChange={onCardChange}
              disabled={disabled}
              error={errors.cvv && t(errors.cvv)}
            />
          </div>
          <p className={styles.hint}>{t('checkout.payment.testHint')}</p>
        </div>
      ) : (
        <p className={styles.note}>
          {t('checkout.payment.redirectNote', {
            method: t(`checkout.payment.methods.${method}.name`),
          })}
        </p>
      )}
    </section>
  )
}
