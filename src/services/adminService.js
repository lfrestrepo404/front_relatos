import { delay } from './delay'
import { getBooks } from './booksService'
import { seedUsers } from './mockData/users'
import { buildDemoOrders, DEMO_DAYS, demoCustomers } from './mockData/demoSales'
import { dailySales } from '../utils/adminStats'

// Mock: métricas del panel calculadas en el cliente. Mezcla ventas de
// demostración con los pedidos reales de localStorage. Con la API real las
// entrega el backend ya agregadas (RF-17).
export const LOW_STOCK_THRESHOLD = 5 // supuesto: "pocas unidades" ≤ 5

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

export const getDashboardStats = async () => {
  await delay(400)
  const books = await getBooks()
  const users = [...seedUsers, ...read('rdp_users')]
  const nameOf = (order) => {
    if (order.customer) return order.customer
    const user = users.find((u) => u.id === order.userId)
    return user ? `${user.firstName} ${user.lastName}` : order.shipping?.fullName ?? '—'
  }

  const orders = [...buildDemoOrders(), ...read('rdp_orders')].map((o) => ({
    ...o,
    customer: nameOf(o),
  }))
  const physical = books.filter((b) => b.stock !== null)

  return {
    orders,
    books,
    daily: dailySales(orders, DEMO_DAYS),
    customers: users.filter((u) => u.role === 'cliente').length + demoCustomers.length,
    toShip: orders.filter(
      (o) =>
        ['paid', 'preparing'].includes(o.status) &&
        o.items.some((i) => i.format === 'fisico'),
    ).length,
    pendingCancellations: orders.filter((o) => o.status === 'cancelRequested').length,
    outOfStock: physical.filter((b) => b.stock === 0),
    lowStock: physical
      .filter((b) => b.stock > 0 && b.stock <= LOW_STOCK_THRESHOLD)
      .sort((a, b) => a.stock - b.stock),
    recentOrders: [...orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6),
  }
}
