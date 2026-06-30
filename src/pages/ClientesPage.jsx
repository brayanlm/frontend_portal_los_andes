import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Search, RefreshCw, Eye } from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Money from '../components/ui/Money.jsx'
import Badge from '../components/ui/Badge.jsx'
import { listarClientes } from '../services/clientesService.js'
import { extractError, formatDateTime } from '../utils/format.js'

function nombreCliente(c) {
  if (c.nombres && c.apellidos) return `${c.nombres} ${c.apellidos}`
  if (c.nombre) return c.nombre
  if (c.nombres) return c.nombres
  return '—'
}

function dniCliente(c) {
  return c.numero_documento || c.dni || '—'
}

function extraerItems(data) {
  if (Array.isArray(data)) return data
  if (data?.items) return data.items
  if (data?.data) return data.data
  return []
}

export default function ClientesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  const cargar = useCallback(() => {
    setLoading(true)
    setError(null)
    listarClientes()
      .then((data) => setItems(extraerItems(data)))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const filtrados = items.filter((c) => {
    if (!busqueda.trim()) return true
    const q = busqueda.toLowerCase()
    return (
      (c.nombres || c.nombre || '')?.toLowerCase().includes(q) ||
      (c.apellidos || '')?.toLowerCase().includes(q) ||
      (c.numero_documento || c.dni || '')?.includes(q) ||
      (c.email || '')?.toLowerCase().includes(q) ||
      (c.telefono || '')?.includes(q)
    )
  })

  return (
    <>
      <PageHead
        title="Clientes"
        subtitle={`${items.length} registros`}
        icon={Users}
        actions={
          <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={cargar}>
            <RefreshCw size={15} /> Actualizar
          </button>
        }
      />

      {error && <Alert tipo="error">{error}</Alert>}

      <div className="cm-filters">
        <div className="cm-input-wrap" style={{ maxWidth: 400 }}>
          <Search size={18} />
          <input
            placeholder="Buscar por nombre, DNI, email o teléfono…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Loader text="Cargando clientes…" />
      ) : filtrados.length === 0 ? (
        <div className="hb-card hb-table-empty">
          {busqueda ? 'No se encontraron clientes con ese criterio.' : 'No hay clientes registrados.'}
        </div>
      ) : (
        <div className="hb-card" style={{ padding: 0 }}>
          <div className="hb-table-wrap">
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>DNI</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Estado</th>
                  <th>Score</th>
                  <th>Fecha Registro</th>
                  <th style={{ textAlign: 'center' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{nombreCliente(c)}</td>
                    <td>{dniCliente(c)}</td>
                    <td>{c.email || '—'}</td>
                    <td>{c.telefono || '—'}</td>
                    <td><Badge estado={c.estado ?? c.activo ?? 'activo'} /></td>
                    <td className="num">{c.score ?? c.calificacion_sbs ?? '—'}</td>
                    <td style={{ fontSize: 13, color: 'var(--hb-muted)' }}>{formatDateTime(c.created_at || c.fecha_creacion)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="hb-btn hb-btn-sm hb-btn-ghost"
                        onClick={() => navigate(`/clientes/${c.id}`)}
                      >
                        <Eye size={14} /> Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
