import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute, RouteGuard } from './RouteGuard'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { Login } from '../pages/Login'
import { Register } from '../pages/Register'
import { Home } from '../pages/Home'
import { BookDetail } from '../pages/BookDetail'
import { Checkout } from '../pages/Checkout'
import { OrderDetail } from '../pages/OrderDetail'
import { Orders } from '../pages/Orders'
import { Library } from '../pages/Library'
import { Profile } from '../pages/Profile'
import { Reader } from '../pages/Reader'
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
        <Route path="/perfil" element={<Profile />} />
        <Route path="/biblioteca" element={<Library />} />
        <Route path="/biblioteca/:id/leer" element={<Reader />} />
        <Route
          path="/configuracion"
          element={<ComingSoon titleKey="nav.settings" />}
        />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pedidos" element={<Orders />} />
        <Route path="/pedidos/:id" element={<OrderDetail />} />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)
