import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CreditCard, CheckCircle2, XCircle, Clock, Banknote, TrendingUp,
  Users, RefreshCw, FileText, Search, Wallet,
} from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Badge from '../components/ui/Badge.jsx'
import Money from '../components/ui/Money.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { obtenerStats, listarCreditos } from '../services/creditosService.js'
import { listarClientes } from '../services/clientesService.js'
import { extractError, formatDateTime } from '../utils/format.js'

const ACCESOS = [
  { to: '/solicitudes', icon: FileText, color: '#1DA1F2', t: 'Solicitudes', d: 'Gestión de expedientes de crédito' },
  { to: '/creditos', icon: CreditCard, color: '#10B981', t: 'Créditos', d: 'Listado, evaluación y desembolso' },
  { to: '/clientes', icon: Users, color: '#8B5CF6', t: 'Clientes', d: 'Registro y consulta de clientes' },
  { to: '/reportes', icon: TrendingUp, color: '#F59E0B', t: 'Reportes', d: 'Productividad y estadísticas' },
]

function SkeletonKPI() {
  return (
    <div className="cm-kpi cm-skel">
      <div className="cm-skel-ico" />
      <div style={{ flex: 1 }}>
        <div className="cm-skel-line sm" />
        <div className="cm-skel-line lg" style={{ marginTop: 4 }} />
      </div>
    </div>
  )
}

function SkeletonRow() {
  return (
    <tr>
      <td><div className="cm-skel-line md" /></td>
      <td><div className="cm-skel-line sm" /></td>
      <td><div className="cm-skel-line sm" /></td>
      <td><div className="cm-skel-line sm" /></td>
    </tr>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recientes, setRecientes] = useState([])
  const [totalClientes, setTotalClientes] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const cargar = () => {
    setLoading(true)
    setError(null)
    Promise.allSettled([
      obtenerStats(),
      listarCreditos({}),
      listarClientes(),
    ]).then(([s, c, cl]) => {
      if (s.status === 'fulfilled') setStats(s.value)
      if (c.status === 'fulfilled') {
        const items = Array.isArray(c.value) ? c.value : (c.value?.items || [])
        setRecientes(items.slice(0, 5))
      }
      if (cl.status === 'fulfilled') {
        const data = Array.isArray(cl.value) ? cl.value : (cl.value?.items || [])
        setTotalClientes(data.length)
      }
      if (s.status === 'rejected') setError(extractError(s.reason, 'Error al cargar datos'))
    }).finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const creditosArr = recientes
  const totalCreditos = stats?.total ?? creditosArr.length
  const pendientes = stats?.PENDIENTE ?? creditosArr.filter((i) => i.estado === 'PENDIENTE').length
  const enEvaluacion = stats?.EN_EVALUACION ?? creditosArr.filter((i) => i.estado === 'EN_EVALUACION').length
  const aprobados = stats?.APROBADO ?? creditosArr.filter((i) => i.estado === 'APROBADO').length
  const rechazados = stats?.RECHAZADO ?? creditosArr.filter((i) => i.estado === 'RECHAZADO').length
  const desembolsados = stats?.DESEMBOLSADO ?? creditosArr.filter((i) => i.estado === 'DESEMBOLSADO').length
  const montoTotal = creditosArr.reduce((s, i) => s + (i.monto || 0), 0)

  const kpis = [
    { label: 'Total Créditos', value: totalCreditos, icon: CreditCard, color: '#1DA1F2', bg: '#E3F2FD' },
    { label: 'Pendientes', value: pendientes, icon: Clock, color: '#F59E0B', bg: '#fef3e2' },
    { label: 'En Evaluación', value: enEvaluacion, icon: Search, color: '#8B5CF6', bg: '#f3e6f7' },
    { label: 'Aprobados', value: aprobados, icon: CheckCircle2, color: '#10B981', bg: '#e6f4ea' },
    { label: 'Rechazados', value: rechazados, icon: XCircle, color: '#EF4444', bg: '#fdeaea' },
    { label: 'Desembolsados', value: desembolsados, icon: Banknote, color: '#0284C7', bg: '#e0f2fe' },
    { label: 'Clientes', value: totalClientes, icon: Users, color: '#8B5CF6', bg: '#f3e6f7' },
  ]

  return (
    <>
      <PageHead
        title="Panel Administrativo"
        subtitle={`Bienvenido, ${user?.full_name || user?.nombre || 'Admin'}`}
        icon={TrendingUp}
        actions={
          <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={cargar} disabled={loading}>
            <RefreshCw size={15} /> {loading ? 'Cargando…' : 'Actualizar'}
          </button>
        }
      />

      {error && <Alert tipo="error">{error}</Alert>}

      <div className="cm-kpis">
        {loading
          ? Array.from({ length: 7 }).map((_, i) => <SkeletonKPI key={i} />)
          : kpis.map((k) => (
              <div className="cm-kpi" key={k.label}>
                <span className="cm-kpi-ico" style={{ background: k.bg, color: k.color }}>
                  <k.icon size={24} />
                </span>
                <div>
                  <div className="cm-kpi-label">{k.label}</div>
                  <span className="cm-kpi-val">{k.value}</span>
                </div>
              </div>
            ))
        }
      </div>

      {!loading && (
        <>
          <div className="cm-kpis">
            <div className="cm-kpi" style={{ borderLeftColor: '#10B981' }}>
              <span className="cm-kpi-ico" style={{ background: '#e6f4ea', color: '#10B981' }}><Wallet size={24} /></span>
              <div>
                <div className="cm-kpi-label">Monto total desembolsado</div>
                <span className="cm-kpi-val" style={{ fontSize: 22 }}><Money value={montoTotal} /></span>
              </div>
            </div>
            <div className="cm-kpi" style={{ borderLeftColor: '#F59E0B' }}>
              <span className="cm-kpi-ico" style={{ background: '#fef3e2', color: '#F59E0B' }}><Clock size={24} /></span>
              <div>
                <div className="cm-kpi-label">Tasa aprobación</div>
                <span className="cm-kpi-val">{totalCreditos > 0 ? `${((aprobados + desembolsados) / totalCreditos * 100).toFixed(1)}%` : '—'}</span>
              </div>
            </div>
          </div>

          <h2 className="cm-section-title">Accesos rápidos</h2>
          <div className="cm-quick-grid">
            {ACCESOS.map((a) => {
              const Icon = a.icon
              return (
                <button key={a.to} className="cm-quick" onClick={() => navigate(a.to)}>
                  <span className="cm-quick-ico" style={{ background: `${a.color}1a`, color: a.color }}>
                    <Icon size={24} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <h3>{a.t}</h3>
                    <p>{a.d}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {recientes.length > 0 && (
            <Card title="Últimos créditos" icon={FileText} style={{ marginTop: 22 }}>
              <div className="hb-table-wrap">
                <table className="hb-table">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th className="num">Monto</th>
                      <th>Estado</th>
                      <th>Score</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading
                      ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                      : recientes.map((it) => (
                          <tr key={it.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/creditos/${it.id}`)}>
                            <td style={{ fontWeight: 600 }}>{it.cliente_nombre || '—'}</td>
                            <td className="num"><Money value={it.monto} /></td>
                            <td><Badge estado={it.estado} /></td>
                            <td className="num">{it.score ?? '—'}</td>
                            <td style={{ fontSize: 13, color: 'var(--hb-muted)' }}>{formatDateTime(it.fecha_creacion)}</td>
                          </tr>
                        ))
                    }
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </>
  )
}
