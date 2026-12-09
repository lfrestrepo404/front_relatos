import { useEffect, useState } from 'react'
import { getOrderById } from '../services/ordersService'

// Carga un pedido del usuario. `status`: 'loading' | 'ready' | 'notFound'
export const useOrder = (id, userId) => {
  const [state, setState] = useState({ id, order: null, status: 'loading' })

  useEffect(() => {
    let active = true
    getOrderById(id, userId)
      .then((order) => active && setState({ id, order, status: 'ready' }))
      .catch(() => active && setState({ id, order: null, status: 'notFound' }))
    return () => {
      active = false
    }
  }, [id, userId])

  return state.id === id ? state : { id, order: null, status: 'loading' }
}
