import axios from 'axios'

export const TOKEN_KEY = 'cm_token'
export const USER_KEY = 'cm_user'

if (!import.meta.env.VITE_API_BASE_URL) {
  console.error(
    '%c[ERROR] VITE_API_BASE_URL no está definida.\n' +
    'Crea un archivo .env con:\n' +
    '  VITE_API_BASE_URL=https://backend-core-los-andes.onrender.com\n' +
    'O configúrala como variable de entorno en Vercel.',
    'color: red; font-size: 14px; font-weight: bold;'
  )
}
const baseURL = import.meta.env.VITE_API_BASE_URL || ''

// Instancia central de axios para todo el portal del personal (Core Mobile).
const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
})

// --- Request: inyecta el Bearer token del asesor en cada petición ---
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// --- Response: ante 401 limpia la sesión y redirige al login ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401) {
      const enLogin = window.location.pathname.startsWith('/login') ||
        window.location.pathname === '/'
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      // No redirige si el propio intento de login devolvió 401
      // (para que el LoginPage muestre "Credenciales inválidas").
      if (!enLogin) window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export default api
