import { useEffect, useId, useState } from 'react'
import AOS from 'aos'
import { useTranslation } from 'react-i18next'
import { BookCard } from './BookCard'
import { BookQuickView } from './BookQuickView'
import { ChevronDownIcon, SearchIcon } from '../common/Icons'
import { EMPTY_CRITERIA, SORT_OPTIONS, filterBooks } from '../../utils/bookCriteria'
import styles from './LandingCatalog.module.css'

const PAGE_SIZE = 12 // 3 columnas x 4 filas
const FORMATS = ['', 'fisico', 'digital']

// Explorador público del catálogo (landing): buscador grande, filtros y grilla.
// El estado es local: no toca la URL ni requiere sesión.
export const LandingCatalog = ({ books }) => {
  const { t, i18n } = useTranslation()
  const [criteria, setCriteria] = useState({ ...EMPTY_CRITERIA, sort: 'popularity' })
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState(null)
  const searchId = useId()
  const sortId = useId()

  const update = (next) => {
    setCriteria((prev) => ({ ...prev, ...next }))
    setVisible(PAGE_SIZE)
  }

  // Misma búsqueda que el catálogo: título, autor, género y descripción en ES/EN
  const es = i18n.getFixedT('es')
  const en = i18n.getFixedT('en')
  const getFields = (book) => ({
    primary: `${book.title} ${book.author} ${es(`genres.${book.genre}`)} ${en(`genres.${book.genre}`)}`,
    secondary: `${book.description.es} ${book.description.en}`,
  })

  const results = filterBooks(books, criteria, getFields)

  // Las tarjetas se montan/desmontan al filtrar: AOS debe volver a detectarlas
  useEffect(() => {
    AOS.refreshHard()
  }, [results.length, visible, criteria.genre, criteria.format, criteria.sort])
  const genres = [...new Set(books.map((book) => book.genre))]
  const dirty =
    criteria.q !== '' ||
    criteria.genre !== '' ||
    criteria.format !== '' ||
    criteria.sort !== 'popularity'

  return (
    <div className={styles.wrap}>
      <form
        className={styles.search}
        role="search"
        data-aos="fade-up"
        onSubmit={(event) => event.preventDefault()}
      >
        <label htmlFor={searchId} className="sr-only">
          {t('landing.featured.searchLabel')}
        </label>
        <SearchIcon className={styles.searchIcon} />
        <input
          id={searchId}
          type="search"
          value={criteria.q}
          onChange={(event) => update({ q: event.target.value })}
          placeholder={t('landing.featured.searchPlaceholder')}
          autoComplete="off"
        />
      </form>

      <div className={styles.filters} data-aos="fade-up">
        <div className={styles.chips} role="group" aria-label={t('filters.genreGroup')}>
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
          <div className={styles.segmented} role="group" aria-label={t('filters.format')}>
            {FORMATS.map((value) => (
              <button
                key={value || 'all'}
                type="button"
                aria-pressed={criteria.format === value}
                onClick={() => update({ format: value })}
              >
                {value ? t(`filters.formatOptions.${value}`) : t('filters.anyFormat')}
              </button>
            ))}
          </div>

          <label className={styles.sort} htmlFor={sortId}>
            <span className="sr-only">{t('filters.sort')}</span>
            <select
              id={sortId}
              value={criteria.sort}
              onChange={(event) => update({ sort: event.target.value })}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`filters.sortOptions.${option}`)}
                </option>
              ))}
            </select>
            <ChevronDownIcon />
          </label>
        </div>
      </div>

      <div className={styles.summary}>
        <p role="status">{t('results.count', { count: results.length })}</p>
        {dirty && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => update({ ...EMPTY_CRITERIA, sort: 'popularity' })}
          >
            {t('results.clear')}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <p className={styles.empty}>{t('results.empty')}</p>
      ) : (
        <ul className={styles.grid}>
          {results.slice(0, visible).map((book, index) => (
            <li
              key={book.id}
              className={styles.item}
              data-aos="fade-up"
              data-aos-delay={(index % 3) * 60}
            >
              <BookCard book={book} onOpen={setSelected} />
            </li>
          ))}
        </ul>
      )}

      {visible < results.length && (
        <button
          type="button"
          className={styles.more}
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
        >
          {t('landing.featured.showMore')}
        </button>
      )}
      <BookQuickView book={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
