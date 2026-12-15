import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Landing } from '../pages/Landing'

// Rutas privadas: sin sesión redirige a /login y recuerda a dónde iba
export const RouteGuard = () => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  // La raíz es pública: el visitante ve la landing en lugar del login
  if (!isAuthenticated && location.pathname === '/') {
    return <Landing />
  }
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

// Panel interno: solo personal y administradores (RF-03)
export const StaffOnly = () => {
  const { isStaff } = useAuth()
  return isStaff ? <Outlet /> : <Navigate to="/" replace />
}

// Módulo del panel: exige el permiso correspondiente
export const RequirePermission = ({ module }) => {
  const { can } = useAuth()
  return can(module) ? <Outlet /> : <Navigate to="/admin" replace />
}

// Zona de cliente: el personal usa su propio panel
export const ClientOnly = () => {
  const { isStaff } = useAuth()
  return isStaff ? <Navigate to="/admin" replace /> : <Outlet />
}
