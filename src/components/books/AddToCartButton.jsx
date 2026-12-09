import { useTranslation } from 'react-i18next'
import { CartIcon } from '../common/Icons'
import { useCart } from '../../hooks/useCart'
import styles from './AddToCartButton.module.css'

// variant "icon": botón compacto de las tarjetas. variant "full": ficha del libro.
export const AddToCartButton = ({ book, variant = 'icon' }) => {
  const { t } = useTranslation()
  const { add, canAdd } = useCart()
  const soldOut = book.stock === 0
  const disabled = !canAdd(book)

  let hint = t('books.add', { title: book.title })
  if (soldOut) hint = t('books.soldOutHint', { title: book.title })
  else if (disabled) hint = t('books.maxHint', { title: book.title })

  if (variant === 'full') {
    let label = t('books.detail.addToCart')
    if (soldOut) label = t('books.detail.soldOut')
    else if (disabled) label = t('books.detail.maxReached')

    return (
      <button
        type="button"
        className={`${styles.button} ${styles.full}`}
        onClick={() => add(book)}
        disabled={disabled}
        title={hint}
      >
        <CartIcon />
        {label}
      </button>
    )
  }

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => add(book)}
      disabled={disabled}
      aria-label={hint}
      title={hint}
    >
      <CartIcon />
    </button>
  )
}
