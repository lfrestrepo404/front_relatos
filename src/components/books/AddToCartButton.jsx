import { useTranslation } from 'react-i18next'
import { CartIcon } from '../common/Icons'
import { useCart } from '../../hooks/useCart'
import styles from './AddToCartButton.module.css'

export const AddToCartButton = ({ book }) => {
  const { t } = useTranslation()
  const { add, canAdd } = useCart()
  const soldOut = book.stock === 0
  const disabled = !canAdd(book)

  let hint = t('books.add', { title: book.title })
  if (soldOut) hint = t('books.soldOutHint', { title: book.title })
  else if (disabled) hint = t('books.maxHint', { title: book.title })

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
