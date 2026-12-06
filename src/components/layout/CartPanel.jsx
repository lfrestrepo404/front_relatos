import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookCover } from '../books/BookCover'
import { Button } from '../common/Button'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CartIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from '../common/Icons'
import { useCart } from '../../hooks/useCart'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './CartPanel.module.css'

export const CartPanel = ({ open, onClose }) => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { items, count, subtotal, total, setQuantity, remove, canAdd } =
    useCart()
  const navigate = useNavigate()

  const goToCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <aside
      id="panel-carrito"
      className={`${styles.panel} ${open ? styles.open : ''}`}
      aria-label={t('cart.title')}
    >
      <div className={styles.header}>
        <CartIcon className={styles.headerIcon} />
        <h2 className={styles.title}>{t('cart.title')}</h2>
        <span className={styles.pill} aria-live="polite">
          {t('cart.count', { count })}
        </span>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label={t('cart.close')}
        >
          <CloseIcon />
        </button>
      </div>

      {/* Solo esta zona se desplaza: la cabecera queda fija */}
      <div className={styles.body}>
        {items.length === 0 ? (
          <p className={styles.empty}>{t('cart.empty')}</p>
        ) : (
          <ul className={styles.list}>
            {items.map(({ book, quantity }) => (
              <li key={book.id} className={styles.item}>
                <BookCover book={book} size="sm" />
                <div className={styles.info}>
                  <h3 className={styles.bookTitle}>{book.title}</h3>
                  <p className={styles.author}>{book.author}</p>
                  <div className={styles.row}>
                    <span className={styles.price}>{fmt.price(book.price)}</span>
                    <div className={styles.stepper}>
                      <button
                        type="button"
                        onClick={() => setQuantity(book.id, quantity - 1)}
                        aria-label={t('cart.decrease', { title: book.title })}
                      >
                        <MinusIcon />
                      </button>
                      <span aria-label={t('cart.units', { count: quantity })}>
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(book.id, quantity + 1)}
                        disabled={!canAdd(book)}
                        aria-label={t('cart.increase', { title: book.title })}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => remove(book.id)}
                      aria-label={t('cart.remove', { title: book.title })}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <dl className={styles.summary}>
          <div>
            <dt>{t('cart.subtotal')}</dt>
            <dd>{fmt.price(subtotal)}</dd>
          </div>
          <div className={styles.total}>
            <dt>{t('cart.total')}</dt>
            <dd>{fmt.price(total)}</dd>
          </div>
        </dl>

        <Button
          className={styles.checkout}
          disabled={items.length === 0}
          onClick={goToCheckout}
        >
          {t('cart.checkout')}
        </Button>
        <Link className={styles.keepExploring} to="/catalogo" onClick={onClose}>
          {t('cart.keepExploring')}
          <ArrowRightIcon />
        </Link>

        <BookOpenIcon className={styles.decoration} aria-hidden="true" />
      </div>
    </aside>
  )
}
