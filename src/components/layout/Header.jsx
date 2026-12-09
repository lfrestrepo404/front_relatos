import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SearchIcon, CartIcon } from '../common/Icons'
import { LanguageSwitcher } from '../common/LanguageSwitcher'
import { UserMenu } from './UserMenu'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useBookCriteria } from '../../hooks/useBookCriteria'
import styles from './Header.module.css'

export const Header = ({ cartOpen, onToggleCart }) => {
  const { t } = useTranslation()
  const { count } = useCart()
  const isAdmin = useAuth().role === 'admin'
  const { criteria, apply } = useBookCriteria()

  // El campo de búsqueda sigue a la URL (p. ej. al limpiar la búsqueda)
  const [query, setQuery] = useState(criteria.q)
  const [syncedQuery, setSyncedQuery] = useState(criteria.q)
  if (criteria.q !== syncedQuery) {
    setSyncedQuery(criteria.q)
    setQuery(criteria.q)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    apply({ q: query.trim() }) // conserva los filtros activos
  }

  return (
    <header className={styles.header}>
      {isAdmin ? (
        <div className={styles.spacer} />
      ) : (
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
      )}

      <LanguageSwitcher className={styles.language} />

      {!isAdmin && (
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
      )}

      <UserMenu />
    </header>
  )
}
