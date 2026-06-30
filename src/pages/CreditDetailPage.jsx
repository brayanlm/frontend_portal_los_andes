import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, CreditCard, CheckCircle, XCircle, Banknote, Search,
  Clock, AlertTriangle, TrendingUp, Users, FileText, History,
} from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Badge from '../components/ui/Badge.jsx'
import Money from '../components/ui/Money.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  obtenerCredito, evaluarCredito, aprobarCredito,
  rechazarCredito, desembolsarCredito, obtenerHistorial,
} from '../services/creditosService.js'
import { obtenerCliente } from '../services/clientesService.js'
import { extractError, humanizar, formatDateTime, formatMoney } from '../utils/format.js'

function RiskIndicator({ score, ratio }) {
  const nivel = score >= 70 ? 'bajo' : score >= 50 ? 'medio' : 'alto'
  const color = nivel === 'bajo' ? 'var(--hb-verde)' : nivel === 'medio' ? 'var(--hb-ambar)' : 'var(--hb-rojo)'
  const bg = nivel === 'bajo' ? '#e6f4ea' : nivel === 'medio' ? '#fef3e2' : '#fdeaea'
  const label = nivel === 'bajo' ? 'Riesgo Bajo' : nivel === 'medio' ? 'Riesgo Medio' : 'Riesgo Alto'

  return (
    <div className="cm-risk" style={{ background: bg, borderLeft: `4px solid ${color}` }}>
      <div className="cm-risk-header">
        <span style={{ fontWeight: 700, fontSize: 18, color }}>{label}</span>
        <span className="cm-risk-score" style={{ background: color }}>{score}</span>
      </div>
      <div className="cm-risk-bar">
        <div className="cm-risk-track">
          <div className="cm-risk-fill" style={{ width: `${Math.min(score, 100)}%`, background: color }} />
        </div>
        <div className="cm-risk-labels">
          <span>0</span>
          <span style={{ color: 'var(--hb-rojo)' }}>50</span>
          <span style={{ color: 'var(--hb-verde)' }}>100</span>
        </div>
      </div>
      {ratio != null && (
        <div style={{ fontSize: 13, color: 'var(--hb-muted)', marginTop: 4 }}>
          Ratio cuota/ingreso: <strong>{(ratio * 100).toFixed(1)}%</strong>
          {ratio > 0.4 && <span style={{ color: 'var(--hb-rojo)', marginLeft: 8 }}>(Excede límite 40%)</span>}
        </div>
      )}
    </div>
  )
}

function HistorialTimeline({ items }) {
  if (!items || items.length === 0) {
    return <div style={{ color: 'var(--hb-muted)', textAlign: 'center', padding: 20 }}>Sin historial de cambios</div>
  }

  return (
    <div className="cm-timeline">
      {items.map((h, i) => (
        <div key={h.id} className="cm-timeline-item">
          <div className="cm-timeline-dot" />
          {i < items.length - 1 && <div className="cm-timeline-line" />}
          <div className="cm-timeline-content">
            <div className="cm-timeline-header">
              <Badge estado={h.estado_nuevo} />
              <span className="cm-timeline-date">{formatDateTime(h.fecha)}</span>
            </div>
            <div className="cm-timeline-detail">
              <span style={{ color: 'var(--hb-muted)' }}>{h.estado_anterior}</span>
              <span style={{ margin: '0 8px', color: 'var(--hb-muted)' }}>→</span>
              <span style={{ fontWeight: 600 }}>{h.estado_nuevo}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--hb-muted)' }}>
              Por: {h.usuario || '—'}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

const ACCIONES = [
  { key: 'evaluar', label: 'Evaluar', icon: Search, color: 'var(--hb-morado)', estados: ['PENDIENTE'] },
  { key: 'aprobar', label: 'Aprobar', icon: CheckCircle, color: 'var(--hb-verde)', estados: ['EN_EVALUACION'] },
  { key: 'rechazar', label: 'Rechazar', icon: XCircle, color: 'var(--hb-rojo)', estados: ['PENDIENTE', 'EN_EVALUACION', 'APROBADO'] },
  { key: 'desembolsar', label: 'Desembolsar', icon: Banknote, color: 'var(--hb-celeste)', estados: ['APROBADO'] },
]

export default function CreditDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [credito, setCredito] = useState(null)
  const [cliente, setCliente] = useState(null)
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [action, setAction] = useState(null)
  const [rechazoMotivo, setRechazoMotivo] = useState('')
  const [saving, setSaving] = useState(false)

  const cargar = () => {
    setLoading(true)
    setError(null)
    Promise.allSettled([
      obtenerCredito(id),
      obtenerHistorial(id),
    ]).then(([c, h]) => {
      if (c.status === 'fulfilled') {
        setCredito(c.value)
        if (c.value.cliente_id) {
          obtenerCliente(c.value.cliente_id)
            .then(setCliente)
            .catch(() => {})
        }
      } else {
        setError(extractError(c.reason, 'Error al cargar crédito'))
      }
      if (h.status === 'fulfilled') setHistorial(h.value || [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [id])

  const ejecutarAccion = async () => {
    if (!credito || !action) return
    setSaving(true)
    setError(null)
    try {
      if (action === 'evaluar') await evaluarCredito(credito.id)
      else if (action === 'aprobar') await aprobarCredito(credito.id)
      else if (action === 'rechazar') await rechazarCredito(credito.id, rechazoMotivo)
      else if (action === 'desembolsar') await desembolsarCredito(credito.id)
      toast.success(`Crédito ${action === 'evaluar' ? 'evaluado' : action} correctamente`)
      setAction(null)
      cargar()
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader text="Cargando detalle del crédito…" />
  if (error && !credito) return <Alert tipo="error">{error}</Alert>
  if (!credito) return <Alert tipo="error">Crédito no encontrado</Alert>

  const accionesDisponibles = ACCIONES.filter((a) => a.estados.includes(credito.estado))

  return (
    <>
      <PageHead
        title={`Crédito #${credito.id?.slice(0, 8)}`}
        subtitle={`${cliente?.nombre || 'Cliente'} · ${formatMoney(credito.monto)}`}
        icon={CreditCard}
        actions={
          <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={() => navigate('/creditos')}>
            <ArrowLeft size={15} /> Volver
          </button>
        }
      />

      {error && <Alert tipo="error">{error}</Alert>}

      <div className="cm-detail-grid">
        {/* Risk Indicator */}
        <Card title="Evaluación de Riesgo" icon={AlertTriangle}>
          <RiskIndicator score={credito.score} ratio={credito.ratio} />
        </Card>

        {/* Actions */}
        <Card title="Acciones" icon={FileText}>
          {accionesDisponibles.length === 0 ? (
            <div style={{ color: 'var(--hb-muted)', textAlign: 'center', padding: '12px 0' }}>
              No hay acciones disponibles para el estado actual
            </div>
          ) : (
            <div className="cm-action-buttons">
              {accionesDisponibles.map((a) => {
                const Icon = a.icon
                return (
                  <button
                    key={a.key}
                    className="cm-action-btn"
                    style={{ '--btn-color': a.color }}
                    onClick={() => { setAction(a.key); setRechazoMotivo('') }}
                  >
                    <Icon size={20} />
                    <span>{a.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Detail Info */}
      <Card title="Información del Crédito" icon={CreditCard} style={{ marginTop: 16 }}>
        <div className="cm-detail-fields">
          <div><dt>Estado</dt><dd><Badge estado={credito.estado} /></dd></div>
          <div><dt>Monto solicitado</dt><dd><Money value={credito.monto} /></dd></div>
          <div><dt>Plazo</dt><dd>{credito.plazo_meses} meses</dd></div>
          <div><dt>Ingreso del cliente</dt><dd><Money value={credito.ingreso_cliente} /></dd></div>
          <div><dt>Cuota estimada</dt><dd><Money value={credito.cuota_estimada} /></dd></div>
          <div><dt>Ratio cuota/ingreso</dt><dd>{(credito.ratio * 100).toFixed(1)}%</dd></div>
          <div><dt>Score crediticio</dt><dd>{credito.score ?? '—'}</dd></div>
          <div><dt>Destino</dt><dd>{credito.destino || 'No especificado'}</dd></div>
          <div><dt>Creado</dt><dd>{formatDateTime(credito.fecha_creacion)}</dd></div>
          {credito.fecha_evaluacion && <div><dt>Evaluado</dt><dd>{formatDateTime(credito.fecha_evaluacion)}</dd></div>}
          {credito.fecha_aprobacion && <div><dt>Aprobado</dt><dd>{formatDateTime(credito.fecha_aprobacion)}</dd></div>}
          {credito.fecha_desembolso && <div><dt>Desembolsado</dt><dd>{formatDateTime(credito.fecha_desembolso)}</dd></div>}
          {credito.motivo_rechazo && <div><dt>Motivo rechazo</dt><dd style={{ color: 'var(--hb-rojo)' }}>{credito.motivo_rechazo}</dd></div>}
        </div>
      </Card>

      {/* Client Info */}
      {cliente && (
        <Card title="Datos del Cliente" icon={Users} style={{ marginTop: 16 }}>
          <div className="cm-detail-fields">
            <div><dt>Nombre</dt><dd>{cliente.nombre}</dd></div>
            <div><dt>DNI</dt><dd>{cliente.dni}</dd></div>
            <div><dt>Teléfono</dt><dd>{cliente.telefono || '—'}</dd></div>
            <div><dt>Email</dt><dd>{cliente.email || '—'}</dd></div>
            <div><dt>Dirección</dt><dd>{cliente.direccion || '—'}</dd></div>
          </div>
        </Card>
      )}

      {/* Historial simulados */}
      {credito.historial_simulado && Object.keys(credito.historial_simulado).length > 0 && (
        <Card title="Historial Crediticio Simulado" icon={TrendingUp} style={{ marginTop: 16 }}>
          <div className="cm-detail-fields">
            {Object.entries(credito.historial_simulado).map(([k, v]) => (
              <div key={k}>
                <dt>{k.replace(/_/g, ' ')}</dt>
                <dd>{typeof v === 'boolean' ? (v ? 'Sí' : 'No') : String(v)}</dd>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Historial de cambios */}
      <Card title="Historial de Cambios" icon={History} style={{ marginTop: 16 }}>
        <HistorialTimeline items={historial} />
      </Card>

      {/* Modal de confirmación */}
      {action && (
        <Modal
          title={`${ACCIONES.find((a) => a.key === action)?.label} crédito`}
          icon={ACCIONES.find((a) => a.key === action)?.icon}
          onClose={() => { setAction(null); setError(null) }}
          footer={
            <>
              <button className="hb-btn hb-btn-gray" onClick={() => { setAction(null); setError(null) }}>Cancelar</button>
              <button
                className="hb-btn"
                onClick={ejecutarAccion}
                disabled={saving || (action === 'rechazar' && !rechazoMotivo.trim())}
              >
                {saving ? 'Procesando…' : `Confirmar ${ACCIONES.find((a) => a.key === action)?.label}`}
              </button>
            </>
          }
        >
          <p>¿Estás seguro de {action === 'evaluar' ? 'evaluar' : action} este crédito?</p>
          <div className="cm-dl">
            <div><dt>Cliente</dt><dd>{cliente?.nombre || credito.cliente_id}</dd></div>
            <div><dt>Monto</dt><dd>{formatMoney(credito.monto)}</dd></div>
            <div><dt>Estado actual</dt><dd><Badge estado={credito.estado} /></dd></div>
          </div>

          {action === 'rechazar' && (
            <div className="hb-field" style={{ marginTop: 16 }}>
              <label htmlFor="motivo">Motivo de rechazo</label>
              <textarea
                id="motivo"
                className="hb-textarea"
                placeholder="Indique el motivo del rechazo…"
                value={rechazoMotivo}
                onChange={(e) => setRechazoMotivo(e.target.value)}
              />
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
