import { useTranslation } from 'react-i18next'
import { StarIcon } from '../common/Icons'
import { useFormatters } from '../../hooks/useFormatters'
import styles from './Rating.module.css'

export const Rating = ({ value, count }) => {
  const { t } = useTranslation()
  const fmt = useFormatters()

  const label =
    count === undefined
      ? t('books.rating', { rating: fmt.rating(value) })
      : t('books.ratingWithVotes', {
          rating: fmt.rating(value),
          votes: fmt.number(count),
        })

  return (
    <span className={styles.rating} aria-label={label}>
      <StarIcon className={styles.star} />
      <strong>{fmt.rating(value)}</strong>
      {count !== undefined && (
        <span className={styles.count}>({fmt.number(count)})</span>
      )}
    </span>
  )
}
