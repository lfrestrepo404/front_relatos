import { useEffect, useState } from 'react'
import { getDashboardStats } from '../services/adminService'

export const useAdminDashboard = () => {
  const [state, setState] = useState({ stats: null, loading: true })

  useEffect(() => {
    let active = true
    getDashboardStats()
      .then((stats) => active && setState({ stats, loading: false }))
      .catch(() => active && setState({ stats: null, loading: false }))
    return () => {
      active = false
    }
  }, [])

  return state
}
