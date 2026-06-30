import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Users, ArrowLeft, CreditCard, Phone, Mail, MapPin, Building2, RefreshCw } from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Badge from '../components/ui/Badge.jsx'
import Money from '../components/ui/Money.jsx'
import { obtenerCliente } from '../services/clientesService.js'
import { listarCreditos } from '../services/creditosService.js'
import { extractError, formatDateTime } from '../utils/format.js'

function nombreCliente(c) {
  if (!c) return '—'
  if (c.nombres && c.apellidos) return `${c.nombres} ${c.apellidos}`
  if (c.nombre) return c.nombre
  if (c.nombres) return c.nombres
  return '—'
}

function dniCliente(c) {
  return c?.numero_documento || c?.dni || '—'
}

export default function ClienteDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cliente, setCliente] = useState(null)
  const [creditos, setCreditos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    Promise.allSettled([
      obtenerCliente(id),
      listarCreditos({}),
    ]).then(([c, cr]) => {
      if (c.status === 'fulfilled') setCliente(c.value)
      else setError(extractError(c.reason, 'Error al cargar cliente'))
      if (cr.status === 'fulfilled') {
        const items = Array.isArray(cr.value) ? cr.value : (cr.value?.items || [])
        if (c.status === 'fulfilled' && c.value) {
          const nombre = nombreCliente(c.value)
          setCreditos(items.filter((cr) => cr.cliente_nombre === nombre || cr.cliente_id === c.value.id))
        } else {
          setCreditos(items)
        }
      }
    }).finally(() => setLoading(false))
  }, [id])

  const recargar = () => {
    setLoading(true)
    setError(null)
    Promise.allSettled([
      obtenerCliente(id),
      listarCreditos({}),
    ]).then(([c, cr]) => {
      if (c.status === 'fulfilled') setCliente(c.value)
      else setError(extractError(c.reason, 'Error al cargar cliente'))
      if (cr.status === 'fulfilled') {
        const items = Array.isArray(cr.value) ? cr.value : (cr.value?.items || [])
        if (c.status === 'fulfilled' && c.value) {
          const nombre = nombreCliente(c.value)
          setCreditos(items.filter((cr) => cr.cliente_nombre === nombre || cr.cliente_id === c.value.id))
        } else {
          setCreditos(items)
        }
      }
    }).finally(() => setLoading(false))
  }

  if (loading) return <Loader text="Cargando cliente…" />
  if (error && !cliente) return <Alert tipo="error">{error}</Alert>
  if (!cliente) return <Alert tipo="error">Cliente no encontrado</Alert>

  return (
    <>
      <PageHead
        title={nombreCliente(cliente)}
        subtitle={`DNI ${dniCliente(cliente)}`}
        icon={Users}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={recargar}>
              <RefreshCw size={15} /> Actualizar
            </button>
            <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={() => navigate('/clientes')}>
              <ArrowLeft size={15} /> Volver
            </button>
          </div>
        }
      />

      <div className="cm-detail-grid">
        <Card title="Datos del Cliente" icon={Users}>
          <div className="cm-detail-fields">
            <div><dt>Nombre completo</dt><dd>{nombreCliente(cliente)}</dd></div>
            <div><dt>DNI</dt><dd>{dniCliente(cliente)}</dd></div>
            <div><dt><Phone size={14} /> Teléfono</dt><dd>{cliente.telefono || '—'}</dd></div>
            <div><dt><Mail size={14} /> Email</dt><dd>{cliente.email || '—'}</dd></div>
            <div><dt><MapPin size={14} /> Dirección</dt><dd>{cliente.direccion || '—'}</dd></div>
            <div><dt>Estado</dt><dd><Badge estado={cliente.estado ?? cliente.activo ?? 'activo'} /></dd></div>
            <div><dt>Score crediticio</dt><dd>{cliente.score ?? cliente.calificacion_sbs ?? '—'}</dd></div>
            <div><dt>Ingreso mensual</dt><dd><Money value={cliente.ingreso_mensual || cliente.ingresos_estimados} /></dd></div>
            <div><dt>Registrado</dt><dd>{formatDateTime(cliente.created_at || cliente.fecha_creacion)}</dd></div>
          </div>
        </Card>

        {(cliente.tipo_negocio || cliente.nombre_negocio) && (
          <Card title="Datos del Negocio" icon={Building2}>
            <div className="cm-detail-fields">
              {cliente.nombre_negocio && <div><dt>Nombre del negocio</dt><dd>{cliente.nombre_negocio}</dd></div>}
              {cliente.tipo_negocio && <div><dt>Tipo de negocio</dt><dd>{cliente.tipo_negocio}</dd></div>}
              {cliente.antiguedad_negocio_meses != null && <div><dt>Antigüedad</dt><dd>{cliente.antiguedad_negocio_meses} meses</dd></div>}
              {cliente.ruc && <div><dt>RUC</dt><dd>{cliente.ruc}</dd></div>}
            </div>
          </Card>
        )}

        <Card title="Créditos asociados" icon={CreditCard}>
          {creditos.length === 0 ? (
            <div style={{ color: 'var(--hb-muted)', textAlign: 'center', padding: '12px 0' }}>
              Sin créditos registrados
            </div>
          ) : (
            <div className="hb-table-wrap">
              <table className="hb-table">
                <thead>
                  <tr>
                    <th className="num">Monto</th>
                    <th>Estado</th>
                    <th>Score</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {creditos.map((cr) => (
                    <tr key={cr.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/creditos/${cr.id}`)}>
                      <td className="num"><Money value={cr.monto} /></td>
                      <td><span className={`hb-badge hb-badge-${cr.estado === 'APROBADO' || cr.estado === 'DESEMBOLSADO' ? 'green' : cr.estado === 'RECHAZADO' ? 'red' : 'amber'}`}>{cr.estado}</span></td>
                      <td className="num">{cr.score ?? '—'}</td>
                      <td style={{ fontSize: 13, color: 'var(--hb-muted)' }}>{formatDateTime(cr.fecha_creacion)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
