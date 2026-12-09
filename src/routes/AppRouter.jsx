import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute, RouteGuard } from './RouteGuard'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { Login } from '../pages/Login'
import { Register } from '../pages/Register'
import { Home } from '../pages/Home'
import { BookDetail } from '../pages/BookDetail'
import { ComingSoon } from '../pages/ComingSoon'

export const AppRouter = () => (
  <Routes>
    <Route element={<PublicOnlyRoute />}>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      {/* TODO: /recuperar-contrasena */}
    </Route>

    <Route element={<RouteGuard />}>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/libro/:id" element={<BookDetail />} />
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
