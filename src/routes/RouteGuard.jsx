import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// Rutas privadas: sin sesión redirige a /login y recuerda a dónde iba
export const RouteGuard = () => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

// Rutas solo para visitantes (login, registro): con sesión van al inicio
export const PublicOnlyRoute = () => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}

// Rol requerido: 'admin' solo entra al panel; el cliente nunca ve /admin (RF-03)
export const AdminOnly = () => {
  const { role } = useAuth()
  return role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

// Zona de cliente: el administrador usa su propio panel
export const ClientOnly = () => {
  const { role } = useAuth()
  return role === 'admin' ? <Navigate to="/admin" replace /> : <Outlet />
}
