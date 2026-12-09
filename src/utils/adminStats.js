// Cálculos del panel del administrador a partir de la lista de pedidos.
// Una venta es un pedido no cancelado (supuesto; el negocio puede ajustarlo).
export const isSale = (order) => order.status !== 'cancelled'

const dayKey = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

// Ventas por día de los últimos `days` días (incluye hoy), más antiguo primero
export const dailySales = (orders, days, now = new Date()) => {
  const slots = Array.from({ length: days }, (_, i) => {
    const date = new Date(now)
    date.setDate(now.getDate() - (days - 1 - i))
    return { date, key: dayKey(date), total: 0, orders: 0 }
  })
  const byKey = new Map(slots.map((s) => [s.key, s]))
  orders.filter(isSale).forEach((order) => {
    const slot = byKey.get(dayKey(order.createdAt))
    if (slot) {
      slot.total += order.total
      slot.orders += 1
    }
  })
  return slots
}

const sum = (list, pick) => list.reduce((acc, x) => acc + pick(x), 0)

// Resumen de un periodo: `range` días actuales vs. los `range` días anteriores
export const summarize = (daily, range) => {
  const current = daily.slice(-range)
  const previous = daily.slice(-range * 2, -range)
  const revenue = sum(current, (d) => d.total)
  const orders = sum(current, (d) => d.orders)
  const prevRevenue = sum(previous, (d) => d.total)
  const prevOrders = sum(previous, (d) => d.orders)
  const pct = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 100) : null)
  return {
    days: current,
    revenue,
    orders,
    average: orders > 0 ? Math.round(revenue / orders) : 0,
    revenueDelta: pct(revenue, prevRevenue),
    ordersDelta: pct(orders, prevOrders),
  }
}

// Ranking: agrupa las líneas de pedido de los últimos `range` días
export const breakdown = (orders, range, keyOf, now = new Date()) => {
  const from = new Date(now)
  from.setDate(now.getDate() - (range - 1))
  from.setHours(0, 0, 0, 0)
  const totals = new Map()
  orders
    .filter((o) => isSale(o) && new Date(o.createdAt) >= from)
    .forEach((order) =>
      order.items.forEach((item) => {
        const key = keyOf(item)
        const row = totals.get(key) ?? { key, total: 0, units: 0 }
        row.total += item.price * item.quantity
        row.units += item.quantity
        totals.set(key, row)
      }),
    )
  return [...totals.values()].sort((a, b) => b.total - a.total)
}

export const countByStatus = (orders) => {
  const counts = {}
  orders.forEach((o) => {
    counts[o.status] = (counts[o.status] ?? 0) + 1
  })
  return counts
}
