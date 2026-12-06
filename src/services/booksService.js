import { delay } from './delay'
import { seedBooks } from './mockData/books'

export const getBooks = async () => {
  await delay(400)
  return seedBooks
}

export const getBookById = async (id) => {
  await delay(300)
  const book = seedBooks.find((b) => b.id === Number(id))
  if (!book) throw new Error('El libro no existe.')
  return book
}
