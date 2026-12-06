import { useEffect, useState } from 'react'
import { getBooks } from '../services/booksService'

export const useBooks = () => {
  const [state, setState] = useState({ books: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    getBooks()
      .then((books) => active && setState({ books, loading: false, error: '' }))
      .catch(
        (error) =>
          active &&
          setState({ books: [], loading: false, error: error.message }),
      )
    return () => {
      active = false
    }
  }, [])

  return state
}
