import { seedBooks } from './books'

// Ventas de DEMOSTRACIÓN para poblar el panel del administrador (SOLO mock).
// Son deterministas (misma semilla = mismos datos) y se mezclan con los pedidos
// reales que cree el usuario. Con la API real este archivo desaparece.
export const DEMO_DAYS = 60

export const demoCustomers = [
  'Camila Torres', 'Andrés Rojas', 'Valentina Gómez', 'Sebastián Pérez',
  'Daniela Ruiz', 'Mateo Herrera', 'Isabella Cruz', 'Santiago Díaz',
  'Mariana Castro', 'Julián Vargas', 'Sofía Ortiz', 'Nicolás Mejía',
].map((name, index) => ({ id: 100 + index, name }))

// Generador pseudoaleatorio con semilla (mulberry32)
const seeded = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const statusFor = (age, random) => {
  if (age <= 1) return random() < 0.8 ? 'paid' : 'preparing'
  if (age <= 4) return random() < 0.5 ? 'preparing' : 'shipped'
  const roll = random()
  if (roll < 0.06) return 'cancelled'
  if (roll < 0.1 && age <= 20) return 'cancelRequested'
  return 'delivered'
}

export const buildDemoOrders = (now = new Date()) => {
  const orders = []

  for (let age = DEMO_DAYS - 1; age >= 0; age -= 1) {
    const day = new Date(now)
    day.setDate(now.getDate() - age)
    // Semilla por día: los pedidos y sus ids no cambian al pasar los días
    const stamp = day.getMonth() * 100 + day.getDate()
    const random = seeded(2026 * 1000 + stamp)
    const mmdd = String(stamp + 100).padStart(4, "0")
    const weekend = [0, 6].includes(day.getDay())
    // Tendencia al alza + fines de semana más fuertes
    const base = 1.5 + ((DEMO_DAYS - age) / DEMO_DAYS) * 2.5 + (weekend ? 1.5 : 0)
    const count = Math.max(0, Math.round(base + (random() - 0.5) * 3))

    for (let i = 0; i < count; i += 1) {
      const lines = 1 + Math.floor(random() * 3)
      const items = []
      for (let l = 0; l < lines; l += 1) {
        // Los primeros títulos del catálogo venden más
        const book = seedBooks[Math.floor(random() ** 1.6 * seedBooks.length)]
        if (items.some((x) => x.bookId === book.id)) continue
        items.push({
          bookId: book.id,
          title: book.title,
          author: book.author,
          format: book.format,
          genre: book.genre,
          price: book.price,
          quantity: random() < 0.8 ? 1 : 2,
        })
      }
      const customer = demoCustomers[Math.floor(random() * demoCustomers.length)]
      const createdAt = new Date(day)
      createdAt.setHours(8 + Math.floor(random() * 13), Math.floor(random() * 60), 0, 0)
      if (createdAt > now) createdAt.setTime(now.getTime() - 60000)
      orders.push({
        id: `RP-${mmdd}-${String(i + 1).padStart(2, "0")}`,
        userId: customer.id,
        customer: customer.name,
        createdAt: createdAt.toISOString(),
        status: statusFor(age, random),
        items,
        total: items.reduce((sum, x) => sum + x.price * x.quantity, 0),
        demo: true,
      })
    }
  }
  return orders
}
