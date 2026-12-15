import { delay } from './delay'
import { decrementStock, findOutOfStock } from './booksService'
import { canRequestCancellation } from '../utils/orders'

// Mock: pedidos y transacciones en localStorage. Con la API real, los crea el
// backend a partir de la respuesta de la pasarela de pagos (RF-08/RF-10).
const ORDERS_KEY = 'rdp_orders'
const TRANSACTIONS_KEY = 'rdp_transactions'

// Tarjeta de prueba que la pasarela simulada siempre rechaza
const DECLINED_CARD = '4000000000000002'
const PROCESSING_MS = 2000

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

const append = (key, entry) =>
  localStorage.setItem(key, JSON.stringify([...read(key), entry]))

const fail = (code, extra = {}) => {
  const error = new Error(code)
  error.code = code
  Object.assign(error, extra)
  return error
}

// Espera `ms` o termina antes si el usuario cancela el pago
const waitOrAbort = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(fail('PAYMENT_CANCELLED'))
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(fail('PAYMENT_CANCELLED'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })

const recordTransaction = ({ userId, method, amount, status }) => {
  const transaction = {
    id: `TX-${Date.now()}`,
    userId,
    method,
    amount,
    status, // 'approved' | 'rejected' | 'cancelled'
    createdAt: new Date().toISOString(),
  }
  append(TRANSACTIONS_KEY, transaction)
  return transaction
}

// Flujo: validar stock -> pagar -> (si se aprueba) crear pedido y descontar stock.
// Si el pago se rechaza o cancela, no se crea el pedido ni cambia el inventario.
export const placeOrder = async (
  { user, items, total, shipping, payment },
  { signal } = {},
) => {
  await delay(400)

  const outOfStock = findOutOfStock(items)
  if (outOfStock.length > 0) throw fail('OUT_OF_STOCK', { titles: outOfStock })

  const base = { userId: user.id, method: payment.method, amount: total }

  try {
    await waitOrAbort(PROCESSING_MS, signal)
  } catch (error) {
    recordTransaction({ ...base, status: 'cancelled' })
    throw error
  }

  if (payment.method === 'card' && payment.number === DECLINED_CARD) {
    recordTransaction({ ...base, status: 'rejected' })
    throw fail('PAYMENT_REJECTED')
  }

  const transaction = recordTransaction({ ...base, status: 'approved' })
  decrementStock(items)

  const orders = read(ORDERS_KEY)
  const order = {
    id: `RP-${1001 + orders.length}`,
    userId: user.id,
    createdAt: transaction.createdAt,
    status: 'paid',
    items: items.map(({ book, quantity }) => ({
      bookId: book.id,
      title: book.title,
      author: book.author,
      format: book.format,
      price: book.price,
      quantity,
    })),
    total,
    shipping,
    payment: {
      method: payment.method,
      last4: payment.method === 'card' ? payment.number.slice(-4) : null,
    },
    transactionId: transaction.id,
  }
  append(ORDERS_KEY, order)
  return order
}

export const getOrderById = async (id, userId) => {
  await delay(300)
  const order = read(ORDERS_KEY).find(
    (o) => o.id === id && o.userId === userId,
  )
  if (!order) throw fail('ORDER_NOT_FOUND')
  return order
}

export const getOrdersByUser = async (userId) => {
  await delay(300)
  return read(ORDERS_KEY)
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// RF-11: el cliente solicita cancelar antes del envío; el personal autorizado
// resuelve la solicitud (panel de admin, pendiente).
export const requestCancellation = async (id, userId, reason = '') => {
  await delay(700)
  const orders = read(ORDERS_KEY)
  const index = orders.findIndex((o) => o.id === id && o.userId === userId)
  if (index === -1) throw fail('ORDER_NOT_FOUND')
  if (!canRequestCancellation(orders[index])) throw fail('NOT_CANCELLABLE')

  const updated = {
    ...orders[index],
    status: 'cancelRequested',
    cancellation: {
      previousStatus: orders[index].status,
      requestedAt: new Date().toISOString(),
      reason: reason.trim(),
    },
  }
  orders[index] = updated
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  return updated
}
