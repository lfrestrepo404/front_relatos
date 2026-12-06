import { BookCover } from './BookCover'
import { Rating } from './Rating'
import { AddToCartButton } from './AddToCartButton'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './BookRow.module.css'

// Tarjeta horizontal compacta: slide de "Descubre nuevos libros"
export const BookRow = ({ book }) => {
  const fmt = useFormatters()

  return (
    <article className={styles.row}>
      <BookCover book={book} size="md" />
      <div className={styles.info}>
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.author}>{book.author}</p>
        <Rating value={book.rating} />
        <div className={styles.footer}>
          <span className={styles.price}>{fmt.price(book.price)}</span>
          <AddToCartButton book={book} />
        </div>
      </div>
    </article>
  )
}
