import { useEffect, useState } from 'react'
import { getOrdersByUser } from '../services/ordersService'
import { getBooks } from '../services/booksService'

// Libros comprados por el usuario (pedidos no cancelados), sin repetir:
// { book, quantity, purchasedAt, orderId }. Más recientes primero.
export const useLibrary = (userId) => {
  const [state, setState] = useState({ entries: [], loading: true })

  useEffect(() => {
    let active = true
    Promise.all([getOrdersByUser(userId), getBooks()])
      .then(([orders, books]) => {
        const byBook = new Map()
        orders
          .filter((order) => order.status !== 'cancelled')
          .forEach((order) => {
            order.items.forEach((item) => {
              const book = books.find((b) => b.id === item.bookId)
              if (!book) return
              const entry = byBook.get(item.bookId)
              if (entry) {
                entry.quantity += item.quantity
              } else {
                // orders llega ordenado: el primero es el pedido más reciente
                byBook.set(item.bookId, {
                  book,
                  quantity: item.quantity,
                  purchasedAt: order.createdAt,
                  orderId: order.id,
                })
              }
            })
          })
        if (active) setState({ entries: [...byBook.values()], loading: false })
      })
      .catch(() => active && setState({ entries: [], loading: false }))
    return () => {
      active = false
    }
  }, [userId])

  return state
}
