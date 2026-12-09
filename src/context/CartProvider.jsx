import { useEffect, useReducer } from 'react'
import { CartContext } from './cartContext'

// Mock: el carrito se guarda en localStorage por usuario.
// Con la API real vivirá en el backend.
const storageKey = (userId) => `rdp_cart_${userId ?? 'guest'}`

const loadCart = (userId) => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId))) ?? []
  } catch {
    return []
  }
}

// Unidades máximas: stock en libros físicos; sin límite en digitales (stock null)
const maxQuantity = (book) => (book.stock === null ? Infinity : book.stock)

// El reducer garantiza que clics seguidos no se pierdan y que nunca se
// supere el inventario disponible (HU-04)
const cartReducer = (items, action) => {
  switch (action.type) {
    case 'add': {
      const current = items.find((item) => item.book.id === action.book.id)
      if ((current?.quantity ?? 0) >= maxQuantity(action.book)) return items
      return current
        ? items.map((item) =>
            item.book.id === action.book.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...items, { book: action.book, quantity: 1 }]
    }
    case 'setQuantity': {
      const target = items.find((item) => item.book.id === action.bookId)
      if (!target) return items
      if (action.quantity <= 0) {
        return items.filter((item) => item.book.id !== action.bookId)
      }
      const limited = Math.min(action.quantity, maxQuantity(target.book))
      return items.map((item) =>
        item.book.id === action.bookId ? { ...item, quantity: limited } : item,
      )
    }
    case 'remove':
      return items.filter((item) => item.book.id !== action.bookId)
    case 'clear':
      return []
    default:
      return items
  }
}

// Se monta con key={userId} para reiniciar el carrito al cambiar de usuario
export const CartProvider = ({ userId, children }) => {
  const [items, dispatch] = useReducer(cartReducer, userId, loadCart)

  useEffect(() => {
    localStorage.setItem(storageKey(userId), JSON.stringify(items))
  }, [userId, items])

  const getQuantity = (bookId) =>
    items.find((item) => item.book.id === bookId)?.quantity ?? 0

  const canAdd = (book) => getQuantity(book.id) < maxQuantity(book)

  const count = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce(
    (total, item) => total + item.book.price * item.quantity,
    0,
  )

  const value = {
    items,
    count,
    subtotal,
    // TODO: cupones y descuentos (reglas aún no definidas por el negocio)
    total: subtotal,
    getQuantity,
    canAdd,
    add: (book) => dispatch({ type: 'add', book }),
    setQuantity: (bookId, quantity) =>
      dispatch({ type: 'setQuantity', bookId, quantity }),
    remove: (bookId) => dispatch({ type: 'remove', bookId }),
    clear: () => dispatch({ type: 'clear' }),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
