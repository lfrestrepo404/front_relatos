import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute, RouteGuard } from './RouteGuard'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { Login } from '../pages/Login'
import { Home } from '../pages/Home'
import { ComingSoon } from '../pages/ComingSoon'

export const AppRouter = () => (
  <Routes>
    <Route element={<PublicOnlyRoute />}>
      <Route path="/login" element={<Login />} />
      {/* TODO: /registro, /recuperar-contrasena */}
    </Route>

    <Route element={<RouteGuard />}>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/catalogo"
          element={<ComingSoon titleKey="nav.explore" />}
        />
        <Route path="/perfil" element={<ComingSoon titleKey="nav.account" />} />
        <Route
          path="/biblioteca"
          element={<ComingSoon titleKey="nav.library" />}
        />
        <Route
          path="/configuracion"
          element={<ComingSoon titleKey="nav.settings" />}
        />
        <Route
          path="/checkout"
          element={<ComingSoon titleKey="nav.checkout" />}
        />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)
