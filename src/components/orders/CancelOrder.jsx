import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../common/Button'
import { requestCancellation } from '../../services/ordersService'
import styles from './CancelOrder.module.css'

// Solicitud de cancelación con confirmación en dos pasos (RF-11)
export const CancelOrder = ({ order, userId, onRequested }) => {
  const { t } = useTranslation()
  const [step, setStep] = useState('idle') // idle | confirming | sending
  const [reason, setReason] = useState('')
  const [error, setError] = useState(false)

  const handleConfirm = async () => {
    setStep('sending')
    setError(false)
    try {
      const updated = await requestCancellation(order.id, userId, reason)
      onRequested(updated)
    } catch {
      setError(true)
      setStep('confirming')
    }
  }

  if (step === 'idle') {
    return (
      <Button
        variant="secondary"
        className={styles.trigger}
        onClick={() => setStep('confirming')}
      >
        {t('order.cancel.action')}
      </Button>
    )
  }

  return (
    <div className={styles.box} role="group" aria-labelledby="cancel-title">
      <h3 id="cancel-title" className={styles.title}>
        {t('order.cancel.title')}
      </h3>
      <p className={styles.text}>{t('order.cancel.text')}</p>

      <label className={styles.label} htmlFor="cancel-reason">
        {t('order.cancel.reasonLabel')}
      </label>
      <textarea
        id="cancel-reason"
        className={styles.reason}
        rows={3}
        maxLength={300}
        placeholder={t('order.cancel.reasonPlaceholder')}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        disabled={step === 'sending'}
      />

      {error && (
        <p className={styles.error} role="alert">
          {t('order.cancel.error')}
        </p>
      )}

      <div className={styles.actions}>
        <Button
          variant="secondary"
          onClick={() => setStep('idle')}
          disabled={step === 'sending'}
        >
          {t('order.cancel.back')}
        </Button>
        <Button
          className={styles.confirm}
          onClick={handleConfirm}
          disabled={step === 'sending'}
        >
          {step === 'sending' ? t('order.cancel.sending') : t('order.cancel.confirm')}
        </Button>
      </div>
    </div>
  )
}
