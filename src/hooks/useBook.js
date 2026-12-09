import { useEffect, useState } from 'react'
import { getBookById } from '../services/booksService'

// Carga un libro por id. `status`: 'loading' | 'ready' | 'notFound'
export const useBook = (id) => {
  const [state, setState] = useState({ id, book: null, status: 'loading' })

  useEffect(() => {
    let active = true
    getBookById(id)
      .then(
        (book) => active && setState({ id, book, status: 'ready' }),
      )
      .catch(
        () => active && setState({ id, book: null, status: 'notFound' }),
      )
    return () => {
      active = false
    }
  }, [id])

  // Si cambia el id y aún no llega el nuevo libro, se muestra "cargando"
  return state.id === id ? state : { id, book: null, status: 'loading' }
}
