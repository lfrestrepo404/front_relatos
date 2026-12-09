import { normalize } from './text'

// Criterios de búsqueda y filtros (briefing §4; RF-05/06; HU-03).
// Viven en la URL (?q=...&minPrice=...) para poder compartirlos y volver atrás.
export const SORT_OPTIONS = [
  'relevance',
  'popularity',
  'priceAsc',
  'priceDesc',
  'newest',
]

export const FILTER_KEYS = [
  'genre',
  'format',
  'minPrice',
  'maxPrice',
  'minRating',
  'fromYear',
  'toYear',
]

export const EMPTY_CRITERIA = {
  q: '',
  genre: '',
  format: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  fromYear: '',
  toYear: '',
  sort: 'relevance',
}

export const parseCriteria = (params) => ({
  q: params.get('q') ?? '',
  genre: params.get('genre') ?? '',
  format: ['fisico', 'digital'].includes(params.get('format'))
    ? params.get('format')
    : '',
  minPrice: params.get('minPrice') ?? '',
  maxPrice: params.get('maxPrice') ?? '',
  minRating: params.get('minRating') ?? '',
  fromYear: params.get('fromYear') ?? '',
  toYear: params.get('toYear') ?? '',
  sort: SORT_OPTIONS.includes(params.get('sort'))
    ? params.get('sort')
    : 'relevance',
})

export const toSearchParams = (criteria) => {
  const params = new URLSearchParams()
  const q = criteria.q.trim()
  if (q) params.set('q', q)
  FILTER_KEYS.forEach((key) => {
    if (criteria[key] !== '') params.set(key, criteria[key])
  })
  if (criteria.sort !== 'relevance') params.set('sort', criteria.sort)
  return params
}

export const countActiveFilters = (criteria) =>
  FILTER_KEYS.filter((key) => criteria[key] !== '').length +
  (criteria.sort !== 'relevance' ? 1 : 0)

export const hasCriteria = (criteria) =>
  criteria.q.trim() !== '' || countActiveFilters(criteria) > 0

const toNumber = (value) => (value === '' ? null : Number(value))

const releaseYear = (book) => Number(book.releaseDate.slice(0, 4))

// getFields(book) -> { primary, secondary }
//   primary: título, autor y género (pesa más en la relevancia)
//   secondary: descripción / palabras clave
export const filterBooks = (books, criteria, getFields) => {
  const terms = normalize(criteria.q.trim()).split(/\s+/).filter(Boolean)
  const minPrice = toNumber(criteria.minPrice)
  const maxPrice = toNumber(criteria.maxPrice)
  const minRating = toNumber(criteria.minRating)
  const fromYear = toNumber(criteria.fromYear)
  const toYear = toNumber(criteria.toYear)

  const scored = []
  for (const book of books) {
    if (criteria.genre && book.genre !== criteria.genre) continue
    if (criteria.format && book.format !== criteria.format) continue
    if (minPrice !== null && book.price < minPrice) continue
    if (maxPrice !== null && book.price > maxPrice) continue
    if (minRating !== null && book.rating < minRating) continue
    if (fromYear !== null && releaseYear(book) < fromYear) continue
    if (toYear !== null && releaseYear(book) > toYear) continue

    let score = 0
    if (terms.length > 0) {
      const { primary, secondary } = getFields(book)
      const primaryText = normalize(primary)
      const secondaryText = normalize(secondary)
      let matchesAll = true
      for (const term of terms) {
        if (primaryText.includes(term)) score += 2
        else if (secondaryText.includes(term)) score += 1
        else matchesAll = false
      }
      if (!matchesAll) continue
    }
    scored.push({ book, score })
  }

  const byPopularity = (a, b) => b.reviewsCount - a.reviewsCount
  const sorters = {
    relevance: (a, b) =>
      b.score - a.score || byPopularity(a.book, b.book),
    popularity: (a, b) => byPopularity(a.book, b.book),
    priceAsc: (a, b) => a.book.price - b.book.price,
    priceDesc: (a, b) => b.book.price - a.book.price,
    newest: (a, b) => b.book.releaseDate.localeCompare(a.book.releaseDate),
  }
  const sorter = sorters[criteria.sort] ?? sorters.relevance
  return scored
    .sort((a, b) => sorter(a, b))
    .map(({ book }) => book)
}
