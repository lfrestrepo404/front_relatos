import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import * as authService from '../services/authService'

export const AuthProvider = ({ children }) => {
  // Se restaura la sesión al montar, sin parpadeo de "no autenticado"
  const [user, setUser] = useState(() => authService.getStoredSession())

  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials)
    setUser(session)
    return session
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      role: user?.role ?? null,
      login,
      logout,
    }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
