import { useEffect, useRef } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookCover } from '../components/books/BookCover'
import { BookCard } from '../components/books/BookCard'
import { Rating } from '../components/books/Rating'
import { AddToCartButton } from '../components/books/AddToCartButton'
import { Button } from '../components/common/Button'
import { ChevronLeftIcon } from '../components/common/Icons'
import { useBook } from '../hooks/useBook'
import { useBooks } from '../hooks/useBooks'
import { useCart } from '../hooks/useCart'
import { useFormatters } from '../hooks/useFormatters'
import styles from './BookDetail.module.css'

const TILT_MAX = 5 // grados de inclinación máxima
const RELATED_COUNT = 4
const LOW_STOCK = 5

// Libros del mismo género primero; se completa con los mejor valorados
const pickRelated = (books, current) => {
  const others = books.filter((b) => b.id !== current.id)
  const sameGenre = others.filter((b) => b.genre === current.genre)
  const rest = others
    .filter((b) => b.genre !== current.genre)
    .sort((a, b) => b.rating - a.rating)
  return [...sameGenre, ...rest].slice(0, RELATED_COUNT)
}

export const BookDetail = () => {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const fmt = useFormatters()
  const { getQuantity } = useCart()
  const { book, status } = useBook(id)
  const { books } = useBooks()
  const stageRef = useRef(null)
  const coverRef = useRef(null)

  // Al pasar de un libro a otro, la página vuelve arriba
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [id])

  // Tilt 3D: el lado más cercano al cursor se hunde y el opuesto se levanta.
  // Se escribe directo en el DOM (variables CSS) para no re-renderizar en cada movimiento.
  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const stage = stageRef.current
    const rect = coverRef.current.getBoundingClientRect()
    const nx = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)))
    const ny = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / (rect.height / 2)))
    stage.classList.add(styles.tracking)
    stage.style.setProperty('--ry', `${nx * TILT_MAX}deg`)
    stage.style.setProperty('--rx', `${-ny * TILT_MAX}deg`)
    stage.style.setProperty('--s', '1.015')
  }

  const handlePointerLeave = () => {
    const stage = stageRef.current
    stage.classList.remove(styles.tracking)
    stage.style.removeProperty('--ry')
    stage.style.removeProperty('--rx')
    stage.style.removeProperty('--s')
  }

  // Si el usuario llegó desde otra pantalla vuelve a ella; si entró directo, al inicio
  const goBack = () =>
    location.key !== 'default' ? navigate(-1) : navigate('/')

  const backButton = (
    <button type="button" className={styles.back} onClick={goBack}>
      <ChevronLeftIcon />
      {t('books.detail.back')}
    </button>
  )

  if (status === 'loading') {
    return (
      <p className={styles.status} role="status">
        {t('books.detail.loading')}
      </p>
    )
  }

  if (status === 'notFound') {
    return (
      <section className={styles.notFound}>
        <h1>{t('books.detail.notFoundTitle')}</h1>
        <p>{t('books.detail.notFoundText')}</p>
        <Button onClick={() => navigate('/')}>{t('books.detail.goHome')}</Button>
      </section>
    )
  }

  const isDigital = book.format === 'digital'
  const soldOut = book.stock === 0
  const lowStock = !isDigital && !soldOut && book.stock <= LOW_STOCK
  const inCart = getQuantity(book.id)
  const description = book.description[i18n.language] ?? book.description.es

  let availability = {
    tone: 'ok',
    text: t('books.detail.availability.inStock', { count: book.stock }),
  }
  if (isDigital) {
    availability = { tone: 'ok', text: t('books.detail.availability.digital') }
  } else if (soldOut) {
    availability = {
      tone: 'out',
      text: t('books.detail.availability.soldOut'),
    }
  } else if (lowStock) {
    availability = {
      tone: 'low',
      text: t('books.detail.availability.lastUnits', { count: book.stock }),
    }
  }

  const specs = [
    [t('books.detail.specs.author'), book.author],
    [t('books.detail.specs.genre'), t(`genres.${book.genre}`)],
    [
      t('books.detail.specs.format'),
      isDigital ? t('books.format.digital') : t('books.format.physical'),
    ],
    [t('books.detail.specs.releaseDate'), fmt.date(book.releaseDate)],
    [t('books.detail.specs.availability'), availability.text],
  ]

  const related = pickRelated(books, book)

  return (
    <div className={styles.page}>
      {backButton}

      <article className={styles.hero} aria-labelledby="book-title">
        <div
          ref={stageRef}
          className={styles.stage}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{ '--from': book.cover.from, '--to': book.cover.to }}
        >
          <div className={styles.glow} aria-hidden="true" />
          <div className={styles.coverWrap} ref={coverRef}>
            <BookCover book={book} size="xl" className={styles.cover} />
          </div>
        </div>

        <div className={styles.info}>
          <ul className={styles.chips}>
            <li className={styles.chip}>{t(`genres.${book.genre}`)}</li>
            <li className={styles.chip}>
              {isDigital ? t('books.format.digital') : t('books.format.physical')}
            </li>
          </ul>

          <h1 id="book-title" className={styles.title}>
            {book.title}
          </h1>
          <p className={styles.author}>
            {t('books.detail.byAuthor', { author: book.author })}
          </p>
          <Rating value={book.rating} count={book.reviewsCount} />

          <p className={styles.price}>{fmt.price(book.price)}</p>
          <p className={`${styles.availability} ${styles[availability.tone]}`}>
            <span className={styles.dot} aria-hidden="true" />
            {availability.text}
          </p>

          <div className={styles.actions}>
            <AddToCartButton book={book} variant="full" />
          </div>
          <p className={styles.inCart} role="status">
            {inCart > 0 && t('books.detail.inCart', { count: inCart })}
          </p>

          <section className={styles.about} aria-labelledby="about-title">
            <h2 id="about-title" className={styles.subheading}>
              {t('books.detail.about')}
            </h2>
            <p className={styles.description}>{description}</p>
          </section>
        </div>
      </article>

      <section className={styles.specs} aria-labelledby="specs-title">
        <h2 id="specs-title" className={styles.subheading}>
          {t('books.detail.specs.title')}
        </h2>
        <dl className={styles.specList}>
          {specs.map(([label, value]) => (
            <div key={label} className={styles.spec}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title" className={styles.heading}>
            {t('books.detail.related')}
          </h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <BookCard key={item.id} book={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
