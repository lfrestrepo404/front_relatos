import { seedBooks } from './books'

// Movimientos de inventario de DEMOSTRACIÓN (SOLO mock) para que el historial
// no aparezca vacío. Con la API real los entrega el backend.
const PLAN = [
  { bookId: 1, daysAgo: 12, reason: 'restock', delta: 20 },
  { bookId: 4, daysAgo: 10, reason: 'restock', delta: 15 },
  { bookId: 2, daysAgo: 8, reason: 'adjustment', delta: -2 },
  { bookId: 5, daysAgo: 6, reason: 'restock', delta: 12 },
  { bookId: 7, daysAgo: 5, reason: 'damage', delta: -1 },
  { bookId: 9, daysAgo: 3, reason: 'adjustment', delta: -1 },
  { bookId: 1, daysAgo: 2, reason: 'restock', delta: 10 },
  { bookId: 4, daysAgo: 1, reason: 'damage', delta: -2 },
]

export const buildDemoMovements = (now = new Date()) =>
  PLAN.map((step, index) => {
    const book = seedBooks.find((b) => b.id === step.bookId)
    const at = new Date(now)
    at.setDate(now.getDate() - step.daysAgo)
    at.setHours(9 + (index % 6), 15, 0, 0)
    const to = Math.max(book.stock ?? 0, 0) + 2 * (index % 3)
    return {
      id: `MV-demo-${index}`,
      at: at.toISOString(),
      bookId: book.id,
      title: book.title,
      from: Math.max(to - step.delta, 0),
      to,
      reason: step.reason,
      demo: true,
    }
  })
