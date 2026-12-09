import { delay } from './delay'
import { seedBooks } from './mockData/books'

// Mock: las compras descuentan stock; se guarda como "id -> unidades" en localStorage.
// Con la API real el backend es el dueño del inventario.
const STOCK_KEY = 'rdp_stock'

const readStock = () => {
  try {
    return JSON.parse(localStorage.getItem(STOCK_KEY)) ?? {}
  } catch {
    return {}
  }
}

// Los libros digitales (stock null) no tienen inventario
const withStock = (book, overrides = readStock()) =>
  book.stock === null ? book : { ...book, stock: overrides[book.id] ?? book.stock }

export const getBooks = async () => {
  await delay(400)
  const overrides = readStock()
  return seedBooks.map((book) => withStock(book, overrides))
}

export const getBookById = async (id) => {
  await delay(300)
  const book = seedBooks.find((b) => b.id === Number(id))
  if (!book) throw new Error('El libro no existe.')
  return withStock(book)
}

// RF-09/10: devuelve los títulos que no tienen unidades suficientes
export const findOutOfStock = (items) => {
  const overrides = readStock()
  return items
    .filter(({ book, quantity }) => {
      const current = seedBooks.find((b) => b.id === book.id)
      if (!current || current.stock === null) return !current
      return (overrides[book.id] ?? current.stock) < quantity
    })
    .map(({ book }) => book.title)
}

// Descuenta stock de los libros físicos tras una compra confirmada
export const decrementStock = (items) => {
  const overrides = readStock()
  items.forEach(({ book, quantity }) => {
    const current = seedBooks.find((b) => b.id === book.id)
    if (!current || current.stock === null) return
    overrides[book.id] = Math.max(
      0,
      (overrides[book.id] ?? current.stock) - quantity,
    )
  })
  localStorage.setItem(STOCK_KEY, JSON.stringify(overrides))
}
