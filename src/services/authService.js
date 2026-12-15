import { delay } from './delay'
import { seedUsers } from './mockData/users'

// Mock: la sesión se guarda en localStorage.
// Con la API real esto será un token (preferiblemente cookie httpOnly).
const SESSION_KEY = 'rdp_session'

const toPublicUser = (user) => {
  const publicUser = { ...user }
  delete publicUser.password
  return publicUser
}

// Al restaurar la sesión se relee la cuenta: así los cambios de rol, permisos o
// estado hechos por un administrador se aplican sin volver a iniciar sesión.
export const getStoredSession = () => {
  let session = null
  try {
    session = JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
  if (!session) return null
  const account = getAllUsers().find((u) => u.id === session.id)
  if (!account) return session
  if (account.active === false) {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
  return toPublicUser(account)
}

// Mock: las cuentas registradas se guardan en localStorage junto a los usuarios semilla.
const USERS_KEY = 'rdp_users'

const getRegisteredUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? []
  } catch {
    return []
  }
}

// Mock: los cambios de perfil se guardan como "sobrescrituras" por id (sirve para
// usuarios semilla y registrados). Con la API real los guarda el backend.
const OVERRIDES_KEY = 'rdp_profile_overrides'

const getOverrides = () => {
  try {
    return JSON.parse(localStorage.getItem(OVERRIDES_KEY)) ?? {}
  } catch {
    return {}
  }
}

const getAllUsers = (extra = []) => {
  const overrides = getOverrides()
  return [...seedUsers, ...getRegisteredUsers(), ...extra].map((user) => ({
    ...user,
    ...(overrides[user.id] ?? {}),
  }))
}

const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

// RF-01: crea la cuenta si el correo no existe. No inicia sesión (CU-01).
export const register = async (data) => {
  await delay(900)
  if (getAllUsers().some((u) => sameEmail(u.email, data.email))) {
    const error = new Error('EMAIL_TAKEN')
    error.code = 'EMAIL_TAKEN'
    throw error
  }
  const user = {
    id: Date.now(),
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password,
    phone: data.phone?.trim() ?? '',
    country: data.country?.trim() ?? '',
    city: data.city?.trim() ?? '',
    role: 'cliente',
    language: data.language ?? 'es',
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify([...getRegisteredUsers(), user]),
  )
  return toPublicUser(user)
}

export const login = async ({ email, password }) => {
  await delay(700)
  const found = getAllUsers().find(
    (u) =>
      sameEmail(u.email, email) && u.password === password,
  )
  if (!found) {
    const error = new Error('INVALID_CREDENTIALS')
    error.code = 'INVALID_CREDENTIALS'
    throw error
  }
  if (found.active === false) {
    const error = new Error('ACCOUNT_DISABLED')
    error.code = 'ACCOUNT_DISABLED'
    throw error
  }
  const session = toPublicUser(found)
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export const logout = async () => {
  await delay(200)
  localStorage.removeItem(SESSION_KEY)
}

// Edita los datos personales (el correo no cambia). Actualiza también la sesión.
export const updateProfile = async (userId, data) => {
  await delay(600)
  const fields = {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    phone: data.phone.trim(),
    country: data.country.trim(),
    city: data.city.trim(),
  }
  const overrides = getOverrides()
  overrides[userId] = { ...overrides[userId], ...fields }
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides))

  const session = { ...getStoredSession(), ...fields }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

// --- Gestión de cuentas (RF-03): lo usa el servicio del administrador ---
export const listAccounts = (extra = []) => getAllUsers(extra).map(toPublicUser)

// Guarda cambios de rol, permisos o estado sobre cualquier cuenta
export const patchAccount = (userId, changes) => {
  const overrides = getOverrides()
  overrides[userId] = { ...overrides[userId], ...changes }
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides))
}
