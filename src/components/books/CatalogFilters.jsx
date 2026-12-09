import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDownIcon, FiltersIcon } from '../common/Icons'
import { useBookCriteria } from '../../hooks/useBookCriteria'
import { SORT_OPTIONS } from '../../utils/bookCriteria'
import styles from './CatalogFilters.module.css'

// Popularidad = valoración mínima (el negocio aún no define esta métrica).
const RATING_OPTIONS = ['4', '4.5', '4.7']
const FORMAT_OPTIONS = ['', 'fisico', 'digital']
const SECONDARY_RESET = {
  format: '',
  minPrice: '',
  maxPrice: '',
  fromYear: '',
  toYear: '',
  minRating: '',
}

const isInvalidRange = (min, max) =>
  min !== '' && max !== '' && Number(min) > Number(max)

// Rango "desde / hasta" que se aplica al salir del campo o con Enter.
// Se remonta (key) cuando cambian los criterios de la URL.
const RangeFilter = ({ label, minName, maxName, criteria, onApply, errorKey, ...inputProps }) => {
  const { t } = useTranslation()
  const [draft, setDraft] = useState({
    min: criteria[minName],
    max: criteria[maxName],
  })
  const invalid = isInvalidRange(draft.min, draft.max)

  const commit = () => {
    if (invalid) return
    if (draft.min === criteria[minName] && draft.max === criteria[maxName]) return
    onApply({ [minName]: draft.min, [maxName]: draft.max })
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    }
  }

  const field = (key, name, placeholder) => (
    <input
      type="number"
      inputMode="numeric"
      aria-label={`${label}: ${placeholder}`}
      aria-invalid={invalid}
      placeholder={placeholder}
      value={draft[key]}
      onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      className={invalid ? styles.invalid : ''}
      {...inputProps}
    />
  )

  return (
    <fieldset className={styles.group}>
      <legend>{label}</legend>
      <div className={styles.pair}>
        {field('min', minName, t('filters.minPrice'))}
        <span aria-hidden="true">–</span>
        {field('max', maxName, t('filters.maxPrice'))}
      </div>
      {invalid && (
        <p className={styles.error} role="alert">
          {t(errorKey)}
        </p>
      )}
    </fieldset>
  )
}

// Barra fija y delgada sobre las cards: géneros + orden + "Filtros" (formato,
// precio, año y popularidad en un popover). Cada cambio se aplica al instante.
export const CatalogFilters = ({ genres }) => {
  const { t } = useTranslation()
  const { criteria, apply } = useBookCriteria()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const sortId = useId()
  const ratingId = useId()
  const update = (next) => apply(next, { replace: true })

  const activeSecondary = [
    criteria.format,
    criteria.minPrice || criteria.maxPrice,
    criteria.fromYear || criteria.toYear,
    criteria.minRating,
  ].filter(Boolean).length

  // Escape o clic fuera cierran el popover
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    const onPointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const rangesKey = [
    criteria.minPrice,
    criteria.maxPrice,
    criteria.fromYear,
    criteria.toYear,
  ].join('|')

  return (
    <div className={styles.bar}>
      <div className={styles.row} role="region" aria-label={t('filters.bar')}>
        <div
          className={styles.chips}
          role="group"
          aria-label={t('filters.genreGroup')}
        >
          {['', ...genres].map((genre) => (
            <button
              key={genre || 'all'}
              type="button"
              className={styles.chip}
              aria-pressed={criteria.genre === genre}
              onClick={() => update({ genre })}
            >
              {genre ? t(`genres.${genre}`) : t('filters.allGenres')}
            </button>
          ))}
        </div>

        <div className={styles.tools}>
          <label className={styles.sort} htmlFor={sortId}>
            <span className="sr-only">{t('filters.sort')}</span>
            <select
              id={sortId}
              value={criteria.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`filters.sortOptions.${option}`)}
                </option>
              ))}
            </select>
            <ChevronDownIcon />
          </label>

          <div className={styles.more} ref={wrapRef}>
            <button
              type="button"
              className={styles.moreButton}
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-haspopup="dialog"
            >
              <FiltersIcon />
              {t('header.filters')}
              {activeSecondary > 0 && (
                <span className={styles.count}>{activeSecondary}</span>
              )}
            </button>

            {open && (
              <div className={styles.popover} role="dialog" aria-label={t('filters.title')}>
                <fieldset className={styles.group}>
                  <legend>{t('filters.format')}</legend>
                  <div className={styles.segmented}>
                    {FORMAT_OPTIONS.map((value) => (
                      <button
                        key={value || 'all'}
                        type="button"
                        aria-pressed={criteria.format === value}
                        onClick={() => update({ format: value })}
                      >
                        {value
                          ? t(`filters.formatOptions.${value}`)
                          : t('filters.anyFormat')}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <RangeFilter
                  key={`price-${rangesKey}`}
                  label={t('filters.price')}
                  minName="minPrice"
                  maxName="maxPrice"
                  criteria={criteria}
                  onApply={update}
                  errorKey="filters.errors.price"
                  min="0"
                />

                <RangeFilter
                  key={`year-${rangesKey}`}
                  label={t('filters.year')}
                  minName="fromYear"
                  maxName="toYear"
                  criteria={criteria}
                  onApply={update}
                  errorKey="filters.errors.year"
                  min="1000"
                  max="9999"
                />

                <div className={styles.group}>
                  <label htmlFor={ratingId} className={styles.legend}>
                    {t('filters.rating')}
                  </label>
                  <select
                    id={ratingId}
                    className={styles.select}
                    value={criteria.minRating}
                    onChange={(e) => update({ minRating: e.target.value })}
                  >
                    <option value="">{t('filters.anyRating')}</option>
                    {RATING_OPTIONS.map((value) => (
                      <option key={value} value={value}>
                        {t('filters.ratingOption', { value: Number(value).toFixed(1) })}
                      </option>
                    ))}
                  </select>
                </div>

                {activeSecondary > 0 && (
                  <button
                    type="button"
                    className={styles.clear}
                    onClick={() => update(SECONDARY_RESET)}
                  >
                    {t('filters.clearAll')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
