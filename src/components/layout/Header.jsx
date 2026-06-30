import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, CreditCard, Users, BarChart3, FileText, ShieldCheck,
  ChevronDown, LogOut, User, Moon, Sun, Clock,
} from 'lucide-react'
import Logo from '../ui/Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { iniciales, humanizar } from '../../utils/format.js'

export const TABS = [
  { to: '/inicio', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/solicitudes', label: 'Solicitudes', icon: FileText },
  { to: '/creditos', label: 'Créditos', icon: CreditCard },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/evaluacion', label: 'Evaluación', icon: ShieldCheck },
  { to: '/reportes', label: 'Reportes', icon: BarChart3 },
]

function Reloj() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="cm-clock"><Clock size={15} /> {now.toLocaleTimeString()}</span>
}

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('cm_dark') === 'true')
  const wrapRef = useRef(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('cm_dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header>
      <div className="cm-topbar">
        <div className="cm-topbar-inner">
          <button className="cm-brand" onClick={() => navigate('/inicio')} aria-label="Inicio">
            <Logo size={38} variant="light" subtitle="ADMIN PORTAL" />
          </button>

          <div className="cm-topbar-right">
            <Reloj />
            <button
              className="cm-theme-toggle"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Alternar modo oscuro"
              title={darkMode ? 'Modo claro' : 'Modo oscuro'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="cm-user-wrap" ref={wrapRef}>
              <button className="cm-user" onClick={() => setMenuOpen((o) => !o)}>
                <span className="cm-avatar">{iniciales(user?.nombre || user?.full_name)}</span>
                <span className="cm-user-text">
                  <strong>{user?.nombre || user?.full_name || 'Admin'}</strong>
                  <small>{humanizar(user?.rol)}</small>
                </span>
                <ChevronDown size={16} />
              </button>
              {menuOpen && (
                <div className="cm-user-menu">
                  <div className="cm-user-menu-head">
                    <strong>{user?.nombre || user?.full_name}</strong>
                    <small>{user?.email} · {humanizar(user?.rol)}</small>
                  </div>
                  <button onClick={onLogout}>
                    <LogOut size={16} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="cm-tabs">
        <div className="cm-tabs-inner">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = location.pathname === t.to || location.pathname.startsWith(t.to + '/')
            return (
              <button key={t.to} className={`cm-tab ${active ? 'active' : ''}`} onClick={() => navigate(t.to)}>
                <Icon size={17} /> {t.label}
              </button>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
