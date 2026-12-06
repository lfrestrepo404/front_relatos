import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute, RouteGuard } from './RouteGuard'
import { Login } from '../pages/Login'
import { Home } from '../pages/Home'

export const AppRouter = () => (
  <Routes>
    <Route element={<PublicOnlyRoute />}>
      <Route path="/login" element={<Login />} />
      {/* TODO: /registro, /recuperar-contrasena */}
    </Route>

    <Route element={<RouteGuard />}>
      <Route path="/" element={<Home />} />
      {/* TODO: /catalogo, /libro/:id, /carrito, /perfil, /biblioteca */}
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)
