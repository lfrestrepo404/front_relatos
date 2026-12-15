// Roles y permisos (RF-03). El negocio aún no definió el detalle: estos son
// supuestos para el MVP.
//  - cliente: compra; no entra al panel.
//  - personal: usa el panel solo en los módulos que el administrador le asigne
//    (por defecto: pedidos e inventario).
//  - admin: acceso total.
export const ROLES = ['cliente', 'personal', 'admin']

export const MODULES = ['dashboard', 'catalog', 'inventory', 'orders', 'users', 'reports']

export const MODULE_PATHS = {
  dashboard: '/admin',
  catalog: '/admin/catalogo',
  inventory: '/admin/inventario',
  orders: '/admin/pedidos',
  users: '/admin/usuarios',
  reports: '/admin/reportes',
}

export const DEFAULT_STAFF_PERMISSIONS = ['orders', 'inventory']

export const isStaffRole = (role) => role === 'admin' || role === 'personal'

// Módulos a los que tiene acceso una cuenta
export const permissionsOf = (user) => {
  if (!user) return []
  if (user.role === 'admin') return MODULES
  if (user.role === 'personal') return user.permissions ?? DEFAULT_STAFF_PERMISSIONS
  return []
}

export const can = (user, module) => permissionsOf(user).includes(module)

// Primer módulo del panel disponible para la cuenta (o null)
export const firstAllowedPath = (user) => {
  const module = MODULES.find((m) => can(user, m))
  return module ? MODULE_PATHS[module] : null
}
