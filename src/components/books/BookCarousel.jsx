import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeftIcon, ChevronRightIcon } from '../common/Icons'
import styles from './BookCarousel.module.css'

const GAP = 16

// Cuántos libros caben según el ancho disponible
const visibleFor = (width) => (width < 600 ? 1 : width < 940 ? 2 : 3)

// Carrusel: avanza de uno en uno con flechas (sin barra de scroll)
export const BookCarousel = ({ id, title, action, items, renderItem }) => {
  const { t } = useTranslation()
  const viewportRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const element = viewportRef.current
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const visible = visibleFor(width)
  const maxIndex = Math.max(0, items.length - visible)
  const current = Math.min(index, maxIndex)
  const slideWidth = width > 0 ? (width - GAP * (visible - 1)) / visible : 0
  const offset = current * (slideWidth + GAP)
  const lastShown = Math.min(current + visible, items.length)

  return (
    <section aria-roledescription="carousel" aria-labelledby={id}>
      <div className={styles.header}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        <div className={styles.controls}>
          {action}
          <button
            type="button"
            className={styles.arrow}
            onClick={() => setIndex(Math.max(0, current - 1))}
            disabled={current === 0}
            aria-label={t('home.carouselPrev')}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => setIndex(Math.min(maxIndex, current + 1))}
            disabled={current >= maxIndex}
            aria-label={t('home.carouselNext')}
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div ref={viewportRef} className={styles.viewport}>
        <div
          className={styles.track}
          style={{ gap: GAP, transform: `translateX(-${offset}px)` }}
        >
          {items.map((item, position) => {
            const inView = position >= current && position < current + visible
            return (
              <div
                key={item.id}
                className={styles.slide}
                style={slideWidth ? { flexBasis: slideWidth } : undefined}
                role="group"
                aria-roledescription="slide"
                aria-label={t('home.carouselSlide', {
                  current: position + 1,
                  total: items.length,
                })}
                inert={!inView}
              >
                {renderItem(item)}
              </div>
            )
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {t('home.carouselPosition', {
          from: current + 1,
          to: lastShown,
          total: items.length,
        })}
      </p>
    </section>
  )
}
