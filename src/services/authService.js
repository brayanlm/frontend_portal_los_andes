import api, { TOKEN_KEY, USER_KEY } from './api.js'

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  const token = data.access_token
  const a = data.asesor
  const user = {
    id: a.id,
    email: a.email || email,
    full_name: a.full_name || `${a.nombres} ${a.apellidos}`,
    nombre: a.full_name || `${a.nombres} ${a.apellidos}`,
    rol: a.rol || 'ASESOR',
  }
  return { token, user }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
