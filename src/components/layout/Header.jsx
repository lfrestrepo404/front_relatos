import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SearchIcon, FiltersIcon, CartIcon, ChevronDownIcon } from '../common/Icons'
import { LanguageSwitcher } from '../common/LanguageSwitcher'
import { FiltersPanel } from './FiltersPanel'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useBookCriteria } from '../../hooks/useBookCriteria'
import styles from './Header.module.css'

export const Header = ({ cartOpen, onToggleCart }) => {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { count } = useCart()
  const { criteria, apply, activeFilters } = useBookCriteria()
  const [filtersOpen, setFiltersOpen] = useState(false)

  // El campo de búsqueda sigue a la URL (p. ej. al limpiar la búsqueda)
  const [query, setQuery] = useState(criteria.q)
  const [syncedQuery, setSyncedQuery] = useState(criteria.q)
  if (criteria.q !== syncedQuery) {
    setSyncedQuery(criteria.q)
    setQuery(criteria.q)
  }

  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()

  const handleSubmit = (event) => {
    event.preventDefault()
    apply({ q: query.trim() }) // conserva los filtros activos
  }

  const filtersLabel =
    activeFilters > 0
      ? t('header.filtersActive', { count: activeFilters })
      : t('header.filters')

  return (
    <header className={styles.header}>
      <form
        className={styles.search}
        onSubmit={handleSubmit}
        role="search"
        aria-label={t('header.searchLabel')}
      >
        <label htmlFor="busqueda" className="sr-only">
          {t('header.searchLabel')}
        </label>
        <SearchIcon className={styles.searchIcon} />
        <input
          id="busqueda"
          type="search"
          className={styles.input}
          placeholder={t('header.searchPlaceholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <div className={styles.filtersWrap}>
        <button
          type="button"
          className={styles.filters}
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-label={filtersLabel}
          title={filtersLabel}
        >
          <FiltersIcon />
          {activeFilters > 0 && (
            <span className={styles.badge}>{activeFilters}</span>
          )}
        </button>
        {filtersOpen && <FiltersPanel onClose={() => setFiltersOpen(false)} />}
      </div>

      <LanguageSwitcher className={styles.language} />

      <button
        type="button"
        className={styles.cartButton}
        onClick={onToggleCart}
        aria-expanded={cartOpen}
        aria-controls="panel-carrito"
        aria-label={t(cartOpen ? 'header.cartHide' : 'header.cartShow', {
          count,
        })}
      >
        <CartIcon />
        {count > 0 && <span className={styles.badge}>{count}</span>}
      </button>

      <div className={styles.user}>
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.name}>{user.firstName}</span>
        <ChevronDownIcon className={styles.chevron} />
      </div>
    </header>
  )
}
