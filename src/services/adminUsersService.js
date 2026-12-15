import { delay } from './delay'
import { listAccounts, patchAccount } from './authService'
import { demoUsers } from './mockData/demoUsers'
import { loadAllOrders } from './adminOrdersService'
import { DEFAULT_STAFF_PERMISSIONS, MODULES, ROLES } from '../utils/permissions'

// Mock: gestión de usuarios y roles (RF-03, CU-03). Los cambios se guardan como
// sobrescrituras por cuenta y cada uno queda en un registro de auditoría. Con la
// API real el backend valida y registra todo esto.
const AUDIT_KEY = 'rdp_audit'

const fail = (code) => Object.assign(new Error(code), { code })

const readAudit = () => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_KEY)) ?? []
  } catch {
    return []
  }
}

const allUsers = () => {
  const orders = loadAllOrders()
  return listAccounts(demoUsers).map((user) => ({
    ...user,
    active: user.active !== false,
    orders: orders.filter((o) => o.userId === user.id).length,
  }))
}

export const getAdminUsers = async () => {
  await delay(350)
  return allUsers()
}

export const getAdminUser = async (id) => {
  await delay(250)
  const user = allUsers().find((u) => u.id === Number(id))
  if (!user) throw fail('USER_NOT_FOUND')
  return user
}

export const getAuditLog = async (userId) => {
  await delay(250)
  const log = readAudit()
  const rows = userId ? log.filter((e) => e.userId === Number(userId)) : log
  return rows.sort((a, b) => b.at.localeCompare(a.at))
}

const samePermissions = (a = [], b = []) =>
  a.length === b.length && a.every((m) => b.includes(m))

// Cambia rol, permisos y estado de una cuenta.
// Reglas de CU-03: no se puede cambiar la propia cuenta (auto-revocación), no se
// puede dejar el sistema sin administradores activos y quien no es administrador
// no puede otorgar ni modificar el rol de administrador (permisos insuficientes).
export const updateUser = async (operator, id, { role, permissions, active }) => {
  await delay(600)
  const users = allUsers()
  const target = users.find((u) => u.id === Number(id))
  if (!target) throw fail('USER_NOT_FOUND')
  if (!ROLES.includes(role)) throw fail('INVALID_ROLE')
  if (target.id === operator.id) throw fail('SELF_CHANGE')
  if (operator.role !== 'admin' && (role === 'admin' || target.role === 'admin')) {
    throw fail('INSUFFICIENT_PERMISSIONS')
  }

  const wasActiveAdmin = target.role === 'admin' && target.active
  const staysActiveAdmin = role === 'admin' && active
  if (wasActiveAdmin && !staysActiveAdmin) {
    const otherAdmins = users.filter((u) => u.role === 'admin' && u.active && u.id !== target.id)
    if (otherAdmins.length === 0) throw fail('LAST_ADMIN')
  }

  const nextPermissions =
    role === 'personal'
      ? MODULES.filter((m) => (permissions ?? DEFAULT_STAFF_PERMISSIONS).includes(m))
      : null
  const before = {
    role: target.role,
    active: target.active,
    permissions: target.role === 'personal' ? target.permissions ?? DEFAULT_STAFF_PERMISSIONS : null,
  }

  const changes = []
  if (before.role !== role) changes.push({ field: 'role', from: before.role, to: role })
  if (before.active !== active) changes.push({ field: 'active', from: before.active, to: active })
  if (role === 'personal' && !samePermissions(before.permissions ?? [], nextPermissions)) {
    changes.push({ field: 'permissions', from: before.permissions, to: nextPermissions })
  }
  if (changes.length === 0) throw fail('NO_CHANGES')

  patchAccount(target.id, { role, active, permissions: nextPermissions })
  localStorage.setItem(
    AUDIT_KEY,
    JSON.stringify([
      ...readAudit(),
      {
        id: `AU-${Date.now()}`,
        at: new Date().toISOString(),
        by: operator.id,
        byName: `${operator.firstName} ${operator.lastName}`,
        userId: target.id,
        userName: `${target.firstName} ${target.lastName}`,
        changes,
      },
    ]),
  )
  return allUsers().find((u) => u.id === target.id)
}
