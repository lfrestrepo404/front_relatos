import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import * as authService from '../services/authService'
import { can as canAccess, isStaffRole } from '../utils/permissions'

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

  const updateProfile = useCallback(async (data) => {
    const session = await authService.updateProfile(user.id, data)
    setUser(session)
    return session
  }, [user])

  // Crear la cuenta no inicia sesión: el usuario entra después por el login
  const register = useCallback((data) => authService.register(data), [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      role: user?.role ?? null,
      isStaff: isStaffRole(user?.role),
      can: (module) => canAccess(user, module),
      login,
      logout,
      register,
      updateProfile,
    }),
    [user, login, logout, register, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
