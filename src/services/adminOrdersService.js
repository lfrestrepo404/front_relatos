import { delay } from './delay'
import { buildDemoOrders } from './mockData/demoSales'
import { seedUsers } from './mockData/users'
import { restoreStock } from './booksService'
import { canCancelByStore, nextStatus } from '../utils/orders'

// Mock: gestión de pedidos del administrador (RF-11, RF-12, RF-13).
// Los pedidos reales están en localStorage; los de demostración se generan y sus
// cambios se guardan aparte. Con la API real todo esto lo resuelve el backend.
const ORDERS_KEY = 'rdp_orders'
const OVERRIDES_KEY = 'rdp_order_overrides'

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const fail = (code) => Object.assign(new Error(code), { code })

// Todos los pedidos (demo + reales) con el nombre del cliente
export const loadAllOrders = () => {
  const users = [...seedUsers, ...readJson('rdp_users', [])]
  const overrides = readJson(OVERRIDES_KEY, {})
  const nameOf = (order) => {
    if (order.customer) return order.customer
    const user = users.find((u) => u.id === order.userId)
    return user ? `${user.firstName} ${user.lastName}` : order.shipping?.fullName ?? '—'
  }
  const demo = buildDemoOrders().map((o) => ({ ...o, ...overrides[o.id] }))
  return [...demo, ...readJson(ORDERS_KEY, [])].map((o) => ({
    ...o,
    customer: nameOf(o),
  }))
}

const findOrder = (id) => {
  const order = loadAllOrders().find((o) => o.id === id)
  if (!order) throw fail('ORDER_NOT_FOUND')
  return order
}

// Guarda los cambios en el pedido real o, si es de demostración, en overrides
const patchOrder = (order, changes) => {
  const real = readJson(ORDERS_KEY, [])
  const index = real.findIndex((o) => o.id === order.id)
  if (index > -1) {
    real[index] = { ...real[index], ...changes }
    localStorage.setItem(ORDERS_KEY, JSON.stringify(real))
  } else {
    const overrides = readJson(OVERRIDES_KEY, {})
    overrides[order.id] = { ...overrides[order.id], ...changes }
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides))
  }
}

const withHistory = (order, status) => [
  ...(order.history ?? []),
  { status, at: new Date().toISOString() },
]

// Solo los pedidos reales descontaron stock al comprarse
const giveBackStock = (order) => {
  if (order.demo) return
  restoreStock(
    order.items
      .filter((i) => i.format === 'fisico')
      .map((i) => ({ book: { id: i.bookId }, quantity: i.quantity })),
  )
}

export const getAdminOrders = async () => {
  await delay(300)
  return loadAllOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export const getAdminOrder = async (id) => {
  await delay(250)
  return findOrder(id)
}

// Avanza el pedido al siguiente estado. `tracking`: guía de envío (RF-13).
export const advanceOrder = async (id, { tracking = '' } = {}) => {
  await delay(500)
  const order = findOrder(id)
  const status = nextStatus(order)
  if (!status) throw fail('INVALID_TRANSITION')
  const changes = { status, history: withHistory(order, status) }
  if (status === 'shipped') {
    changes.shipment = { tracking: tracking.trim(), shippedAt: new Date().toISOString() }
  }
  patchOrder(order, changes)
  return findOrder(id)
}

// El personal cancela un pedido físico que aún no se envió
export const cancelOrder = async (id) => {
  await delay(500)
  const order = findOrder(id)
  if (!canCancelByStore(order)) throw fail('INVALID_TRANSITION')
  giveBackStock(order)
  patchOrder(order, { status: 'cancelled', history: withHistory(order, 'cancelled') })
  return findOrder(id)
}

// Responde a la solicitud de cancelación del cliente
export const resolveCancellation = async (id, approve) => {
  await delay(500)
  const order = findOrder(id)
  if (order.status !== 'cancelRequested') throw fail('INVALID_TRANSITION')
  const resolvedAt = new Date().toISOString()
  const resolution = approve ? 'approved' : 'rejected'
  const status = approve ? 'cancelled' : order.cancellation?.previousStatus ?? 'paid'
  if (approve) giveBackStock(order)
  patchOrder(order, {
    status,
    cancellation: { ...order.cancellation, resolution, resolvedAt },
    history: withHistory(order, status),
  })
  return findOrder(id)
}
