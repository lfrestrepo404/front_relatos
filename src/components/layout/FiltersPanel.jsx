import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '../common/Input'
import { Button } from '../common/Button'
import { useBookCriteria } from '../../hooks/useBookCriteria'
import { SORT_OPTIONS } from '../../utils/bookCriteria'
import styles from './FiltersPanel.module.css'

// Popularidad = valoración mínima (el negocio aún no define esta métrica).
const RATING_OPTIONS = ['4', '4.5', '4.7']

const isRange = (min, max) =>
  min !== '' && max !== '' && Number(min) > Number(max)

// Se monta al abrir: el borrador parte siempre de los criterios actuales
export const FiltersPanel = ({ onClose }) => {
  const { t } = useTranslation()
  const { criteria, apply, clearFilters } = useBookCriteria()
  const ratingId = useId()
  const sortId = useId()
  const panelRef = useRef(null)

  const [draft, setDraft] = useState({
    minPrice: criteria.minPrice,
    maxPrice: criteria.maxPrice,
    minRating: criteria.minRating,
    fromYear: criteria.fromYear,
    toYear: criteria.toYear,
    sort: criteria.sort,
  })
  const [errors, setErrors] = useState({})

  // Cierra con Escape o al hacer clic fuera (el botón que lo abre cuenta como "dentro")
  useEffect(() => {
    const container = panelRef.current?.parentElement
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    const onPointerDown = (event) => {
      if (container && !container.contains(event.target)) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [onClose])

  const handleChange = (event) => {
    const { name, value } = event.target
    setDraft((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = {}
    if (isRange(draft.minPrice, draft.maxPrice)) {
      next.price = t('filters.errors.price')
    }
    if (isRange(draft.fromYear, draft.toYear)) {
      next.year = t('filters.errors.year')
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return
    apply(draft)
    onClose()
  }

  const handleClear = () => {
    clearFilters()
    onClose()
  }

  return (
    <form
      ref={panelRef}
      className={styles.panel}
      role="dialog"
      aria-label={t('filters.title')}
      onSubmit={handleSubmit}
      noValidate
    >
      <h2 className={styles.title}>{t('filters.title')}</h2>

      <fieldset className={styles.group}>
        <legend>{t('filters.price')}</legend>
        <div className={styles.pair}>
          <Input
            label={t('filters.minPrice')}
            type="number"
            name="minPrice"
            min="0"
            inputMode="numeric"
            placeholder="0"
            value={draft.minPrice}
            onChange={handleChange}
          />
          <Input
            label={t('filters.maxPrice')}
            type="number"
            name="maxPrice"
            min="0"
            inputMode="numeric"
            placeholder="100000"
            value={draft.maxPrice}
            onChange={handleChange}
          />
        </div>
        {errors.price && (
          <p className={styles.error} role="alert">
            {errors.price}
          </p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>{t('filters.year')}</legend>
        <div className={styles.pair}>
          <Input
            label={t('filters.fromYear')}
            type="number"
            name="fromYear"
            min="1000"
            max="9999"
            inputMode="numeric"
            placeholder="1900"
            value={draft.fromYear}
            onChange={handleChange}
          />
          <Input
            label={t('filters.toYear')}
            type="number"
            name="toYear"
            min="1000"
            max="9999"
            inputMode="numeric"
            placeholder="2026"
            value={draft.toYear}
            onChange={handleChange}
          />
        </div>
        {errors.year && (
          <p className={styles.error} role="alert">
            {errors.year}
          </p>
        )}
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={ratingId}>{t('filters.rating')}</label>
        <select
          id={ratingId}
          name="minRating"
          value={draft.minRating}
          onChange={handleChange}
        >
          <option value="">{t('filters.anyRating')}</option>
          {RATING_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {t('filters.ratingOption', { value: Number(value).toFixed(1) })}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={sortId}>{t('filters.sort')}</label>
        <select
          id={sortId}
          name="sort"
          value={draft.sort}
          onChange={handleChange}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`filters.sortOptions.${option}`)}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={handleClear}>
          {t('filters.clear')}
        </Button>
        <Button type="submit">{t('filters.apply')}</Button>
      </div>
    </form>
  )
}
