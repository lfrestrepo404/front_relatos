import { useEffect, useState } from 'react'
import { getOrdersByUser } from '../services/ordersService'

// Historial de pedidos del usuario, más recientes primero
export const useOrders = (userId) => {
  const [state, setState] = useState({ orders: [], loading: true })

  useEffect(() => {
    let active = true
    getOrdersByUser(userId)
      .then((orders) => active && setState({ orders, loading: false }))
      .catch(() => active && setState({ orders: [], loading: false }))
    return () => {
      active = false
    }
  }, [userId])

  return state
}
