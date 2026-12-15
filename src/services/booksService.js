import { delay } from './delay'
import { seedBooks } from './mockData/books'
import { buildDemoMovements } from './mockData/demoMovements'

// Mock: el catálogo base viene de mockData; el administrador puede crear y
// editar libros (RF-04), y las compras descuentan stock (RF-10). Todo se guarda
// en localStorage. Con la API real el backend es el dueño del catálogo y del inventario.
const STOCK_KEY = 'rdp_stock' // id -> unidades actuales (compras / ajustes)
const CATALOG_KEY = 'rdp_catalog' // { edits: { id: campos }, created: [libro] }
const MOVEMENTS_KEY = 'rdp_stock_movements' // historial de cambios de stock

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const readStock = () => readJson(STOCK_KEY, {})
const readCatalog = () => ({ edits: {}, created: [], ...readJson(CATALOG_KEY, {}) })

// Portada generada cuando un libro nuevo no tiene imagen
const COVERS = {
  fantasy: { from: '#1b2a5c', to: '#0b1030', ink: '#f5c04a' },
  novel: { from: '#41692f', to: '#1f3a17', ink: '#f1e4b3' },
  classic: { from: '#2c5db0', to: '#16336b', ink: '#fff6d6' },
  romance: { from: '#c9a77c', to: '#8a6a43', ink: '#2b1d0e' },
  dystopia: { from: '#b3261e', to: '#5a0f0b', ink: '#ffffff' },
}
const DEFAULT_COVER = { from: '#5a4a6e', to: '#2a2036', ink: '#f2e9ff' }

// Libros del catálogo (base + creados + ediciones), sin aplicar stock
const catalog = () => {
  const { edits, created } = readCatalog()
  return [...seedBooks, ...created].map((book) => ({
    active: true,
    ...book,
    ...edits[book.id],
  }))
}

// Los libros digitales (stock null) no tienen inventario
const withStock = (book, overrides = readStock()) =>
  book.stock === null ? book : { ...book, stock: overrides[book.id] ?? book.stock }

const allWithStock = () => {
  const overrides = readStock()
  return catalog().map((book) => withStock(book, overrides))
}

// --- Cliente: solo libros activos ---
export const getBooks = async () => {
  await delay(400)
  return allWithStock().filter((book) => book.active)
}

export const getBookById = async (id) => {
  await delay(300)
  const book = allWithStock().find((b) => b.id === Number(id))
  if (!book || !book.active) throw new Error('El libro no existe.')
  return book
}

// RF-09/10: devuelve los títulos que no tienen unidades suficientes
export const findOutOfStock = (items) => {
  const books = allWithStock()
  return items
    .filter(({ book, quantity }) => {
      const current = books.find((b) => b.id === book.id)
      if (!current || !current.active) return true
      if (current.stock === null) return false
      return current.stock < quantity
    })
    .map(({ book }) => book.title)
}

const logMovement = (entry) => {
  const log = readJson(MOVEMENTS_KEY, [])
  log.push({ id: `MV-${Date.now()}-${log.length}`, at: new Date().toISOString(), ...entry })
  localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(log))
}

const changeStock = (items, sign, reason) => {
  const overrides = readStock()
  const books = catalog()
  items.forEach(({ book, quantity }) => {
    const current = books.find((b) => b.id === book.id)
    if (!current || current.stock === null) return
    const from = overrides[book.id] ?? current.stock
    const to = Math.max(0, from + sign * quantity)
    overrides[book.id] = to
    logMovement({ bookId: book.id, title: current.title, from, to, reason })
  })
  localStorage.setItem(STOCK_KEY, JSON.stringify(overrides))
}

// Descuenta stock de los libros físicos tras una compra confirmada
export const decrementStock = (items) => changeStock(items, -1, 'sale')

// Devuelve stock cuando se cancela un pedido ({ book: { id }, quantity })
export const restoreStock = (items) => changeStock(items, +1, 'cancellation')

// --- Administrador (RF-04) ---
export const getAllBooks = async () => {
  await delay(300)
  return allWithStock()
}

export const getBookForAdmin = async (id) => {
  await delay(200)
  const book = allWithStock().find((b) => b.id === Number(id))
  if (!book) throw new Error('El libro no existe.')
  return book
}

// Crea o edita. `data`: title, author, genre, format, price, stock, releaseDate,
// description { es, en }, image. El stock indicado pasa a ser el actual.
export const saveBook = async (data) => {
  await delay(600)
  const state = readCatalog()
  const books = catalog()
  const isDigital = data.format === 'digital'
  const fields = {
    title: data.title.trim(),
    author: data.author.trim(),
    genre: data.genre,
    format: data.format,
    price: Number(data.price),
    releaseDate: data.releaseDate,
    stock: isDigital ? null : Number(data.stock),
    description: {
      es: data.description.es.trim(),
      en: data.description.en.trim() || data.description.es.trim(),
    },
    image: data.image.trim() || null,
  }

  let id = data.id
  if (id) {
    state.edits[id] = { ...state.edits[id], ...fields }
    const created = state.created.findIndex((b) => b.id === id)
    if (created > -1) state.created[created] = { ...state.created[created], ...fields }
  } else {
    id = Math.max(0, ...books.map((b) => b.id)) + 1
    state.created.push({
      id,
      ...fields,
      active: true,
      rating: 0,
      reviewsCount: 0,
      cover: COVERS[fields.genre] ?? DEFAULT_COVER,
    })
  }

  // El stock guardado en el libro manda sobre los descuentos anteriores
  const overrides = readStock()
  delete overrides[id]
  localStorage.setItem(STOCK_KEY, JSON.stringify(overrides))
  localStorage.setItem(CATALOG_KEY, JSON.stringify(state))
  return id
}

// "Dar de baja" no borra: el libro sale del catálogo y se puede reactivar
export const setBookActive = async (id, active) => {
  await delay(400)
  const state = readCatalog()
  state.edits[id] = { ...state.edits[id], active }
  localStorage.setItem(CATALOG_KEY, JSON.stringify(state))
}

// RF-10: el administrador fija las unidades disponibles de un libro físico
export const adjustStock = async (id, quantity, reason, note = '') => {
  await delay(500)
  const book = allWithStock().find((b) => b.id === Number(id))
  if (!book || book.stock === null) throw new Error('NOT_PHYSICAL')
  const to = Number(quantity)
  if (!Number.isInteger(to) || to < 0) throw new Error('INVALID_QUANTITY')
  const overrides = readStock()
  overrides[book.id] = to
  localStorage.setItem(STOCK_KEY, JSON.stringify(overrides))
  logMovement({ bookId: book.id, title: book.title, from: book.stock, to, reason, note: note.trim() })
}

// Entrada de mercancía: suma las unidades recibidas al stock. `note` guarda la
// referencia del surtido (proveedor, remisión o factura).
export const restockBook = async (id, units, note = '') => {
  await delay(500)
  const book = allWithStock().find((b) => b.id === Number(id))
  if (!book || book.stock === null) throw new Error('NOT_PHYSICAL')
  const received = Number(units)
  if (!Number.isInteger(received) || received < 1) throw new Error('INVALID_QUANTITY')
  const overrides = readStock()
  const to = book.stock + received
  overrides[book.id] = to
  localStorage.setItem(STOCK_KEY, JSON.stringify(overrides))
  logMovement({ bookId: book.id, title: book.title, from: book.stock, to, reason: 'restock', note: note.trim() })
}

// Historial de movimientos: los reales + movimientos de demostración
export const getStockMovements = async () => {
  await delay(300)
  return [...buildDemoMovements(), ...readJson(MOVEMENTS_KEY, [])].sort((a, b) =>
    b.at.localeCompare(a.at),
  )
}
