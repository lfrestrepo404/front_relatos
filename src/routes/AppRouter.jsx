import { Navigate, Route, Routes } from 'react-router-dom'
import { ClientOnly, PublicOnlyRoute, RequirePermission, RouteGuard, StaffOnly } from './RouteGuard'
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
import { StaffHome } from '../pages/admin/StaffHome'
import { AdminUsers } from '../pages/admin/Users'
import { UserManage } from '../pages/admin/UserManage'
import { AdminOrders } from '../pages/admin/Orders'
import { OrderManage } from '../pages/admin/OrderManage'
import { AdminInventory } from '../pages/admin/Inventory'
import { AdminCatalog } from '../pages/admin/Catalog'
import { BookForm } from '../pages/admin/BookForm'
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
        <Route element={<ClientOnly />}>
          <Route path="/" element={<Home />} />
          <Route path="/libro/:id" element={<BookDetail />} />
          <Route path="/biblioteca" element={<Library />} />
          <Route path="/biblioteca/:id/leer" element={<Reader />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pedidos" element={<Orders />} />
          <Route path="/pedidos/:id" element={<OrderDetail />} />
        </Route>

        <Route path="/admin" element={<StaffOnly />}>
          <Route index element={<StaffHome />} />
          <Route element={<RequirePermission module="catalog" />}>
            <Route path="catalogo" element={<AdminCatalog />} />
            <Route path="catalogo/nuevo" element={<BookForm />} />
            <Route path="catalogo/:id" element={<BookForm />} />
          </Route>
          <Route element={<RequirePermission module="inventory" />}>
            <Route path="inventario" element={<AdminInventory />} />
          </Route>
          <Route element={<RequirePermission module="orders" />}>
            <Route path="pedidos" element={<AdminOrders />} />
            <Route path="pedidos/:id" element={<OrderManage />} />
          </Route>
          <Route element={<RequirePermission module="users" />}>
            <Route path="usuarios" element={<AdminUsers />} />
            <Route path="usuarios/:id" element={<UserManage />} />
          </Route>
          <Route element={<RequirePermission module="reports" />}>
            <Route path="reportes" element={<ComingSoon titleKey="nav.adminReports" />} />
          </Route>
        </Route>

        <Route path="/perfil" element={<Profile />} />
        <Route path="/configuracion" element={<ComingSoon titleKey="nav.settings" />} />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)
