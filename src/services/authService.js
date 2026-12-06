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

export const getStoredSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export const login = async ({ email, password }) => {
  await delay(700)
  const found = seedUsers.find(
    (u) =>
      u.email.toLowerCase() === email.trim().toLowerCase() &&
      u.password === password,
  )
  if (!found) {
    const error = new Error('INVALID_CREDENTIALS')
    error.code = 'INVALID_CREDENTIALS'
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
