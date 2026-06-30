import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, User, Lock, LogIn, Building2 } from 'lucide-react'
import Logo from '../components/ui/Logo.jsx'
import Alert from '../components/ui/Alert.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { extractError } from '../utils/format.js'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) navigate('/inicio', { replace: true })
  }, [isAuthenticated, navigate])

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.')
      return
    }
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/inicio', { replace: true })
    } catch (err) {
      setError(extractError(err, 'Credenciales inválidas'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cm-login">
      <div className="cm-login-topbar">
        <Logo size={40} variant="dark" subtitle="ADMIN PORTAL" />
        <span className="cm-login-chip">Backoffice · Los Andes Core Banking</span>
      </div>

      <section className="cm-hero" style={{ background: 'var(--hb-grad-hero)' }}>
        <span className="cm-hero-blob b1" />
        <span className="cm-hero-blob b2" />
        <div className="cm-hero-inner" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <Building2 size={64} strokeWidth={1.5} color="#fff" />
          <h1 style={{ color: '#fff', fontSize: 28 }}>Portal Administrativo</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, maxWidth: 360 }}>
            Gestión de créditos, clientes y operaciones del Core Banking Los Andes
          </p>
          <div className="cm-hero-pills" style={{ justifyContent: 'center' }}>
            <span className="cm-hero-pill">Créditos</span>
            <span className="cm-hero-pill">Clientes</span>
            <span className="cm-hero-pill">Dashboard</span>
          </div>
        </div>
      </section>

      <section className="cm-auth">
        <span className="cm-auth-blob a1" />
        <span className="cm-auth-blob a2" />
        <div className="cm-auth-inner">
          <span className="cm-secure"><ShieldCheck size={15} /> Conexión segura</span>
          <h2>Iniciar sesión</h2>
          <p className="cm-auth-lead">Acceso al panel administrativo</p>

          <Alert tipo="error">{error}</Alert>

          <form onSubmit={onSubmit}>
            <div className="cm-field">
              <label htmlFor="email">Correo electrónico</label>
              <div className="cm-input-wrap">
                <User size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="admin@losandes.com"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div className="cm-field">
              <label htmlFor="password">Contraseña</label>
              <div className="cm-input-wrap">
                <Lock size={18} />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="cm-submit" disabled={loading}>
              <LogIn size={18} />
              {loading ? 'Ingresando…' : 'Iniciar sesión'}
            </button>
          </form>


        </div>
      </section>
    </div>
  )
}
