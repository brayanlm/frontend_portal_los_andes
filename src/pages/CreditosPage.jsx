import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { RefreshCw, CreditCard, CheckCircle, XCircle, Banknote, Search, Download, Eye } from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Badge from '../components/ui/Badge.jsx'
import Money from '../components/ui/Money.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  listarCreditos, obtenerCredito, evaluarCredito, aprobarCredito,
  rechazarCredito, desembolsarCredito
} from '../services/creditosService.js'
import { extractError, humanizar, formatDateTime, formatMoney } from '../utils/format.js'

const ESTADOS_FILTRO = ['', 'PENDIENTE', 'EN_EVALUACION', 'APROBADO', 'RECHAZADO', 'DESEMBOLSADO']

export default function CreditosPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [target, setTarget] = useState(null)
  const [action, setAction] = useState(null)
  const [rechazoMotivo, setRechazoMotivo] = useState('')
  const [saving, setSaving] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  const filtroEstado = searchParams.get('estado') || ''
  const filtroAsesor = searchParams.get('asesor_id') || ''

  const cargar = useCallback(() => {
    setLoading(true)
    const params = {}
    if (filtroEstado) params.estado = filtroEstado
    if (filtroAsesor) params.asesor_id = filtroAsesor
    listarCreditos(params)
      .then((data) => setItems(Array.isArray(data) ? data : (data?.items || [])))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false))
  }, [filtroEstado, filtroAsesor])

  useEffect(() => { cargar() }, [cargar])

  const pendientes = items.filter((i) => i.estado === 'PENDIENTE').length
  const enEvaluacion = items.filter((i) => i.estado === 'EN_EVALUACION').length
  const aprobados = items.filter((i) => i.estado === 'APROBADO').length
  const desembolsados = items.filter((i) => i.estado === 'DESEMBOLSADO').length

  const filtrados = items.filter((c) => {
    if (!busqueda.trim()) return true
    const q = busqueda.toLowerCase()
    return c.cliente_nombre?.toLowerCase().includes(q)
  })

  const confirmar = async (item, accion) => {
    let detalle = item
    if (accion !== 'evaluar') {
      try { detalle = await obtenerCredito(item.id) } catch (_) {}
    }
    setTarget(detalle)
    setAction(accion)
    setRechazoMotivo('')
  }

  const ejecutar = async () => {
    if (!target) return
    setSaving(true)
    setError(null)
    try {
      const id = target.id
      if (action === 'evaluar') {
        const result = await evaluarCredito(id)
        toast.info(result.detalle || 'Crédito evaluado')
      } else if (action === 'aprobar') {
        await aprobarCredito(id)
        toast.success('Crédito aprobado correctamente')
      } else if (action === 'rechazar') {
        await rechazarCredito(id, rechazoMotivo)
        toast.success('Crédito rechazado')
      } else if (action === 'desembolsar') {
        await desembolsarCredito(id)
        toast.success('Crédito desembolsado correctamente')
      }
      cargar()
      setTarget(null)
      setAction(null)
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  const puede = (item, accion) => {
    const e = item.estado
    if (accion === 'evaluar') return e === 'PENDIENTE'
    if (accion === 'aprobar') return e === 'EN_EVALUACION'
    if (accion === 'rechazar') return e === 'PENDIENTE' || e === 'EN_EVALUACION' || e === 'APROBADO'
    if (accion === 'desembolsar') return e === 'APROBADO'
    return false
  }

  const accionLabel = (accion) => {
    const map = { evaluar: 'Evaluar', aprobar: 'Aprobar', rechazar: 'Rechazar', desembolsar: 'Desembolsar' }
    return map[accion] || accion
  }

  const exportCSV = () => {
    const headers = ['Cliente', 'Monto', 'Estado', 'Score', 'Fecha']
    const rows = filtrados.map((i) => [
      i.cliente_nombre || '',
      i.monto,
      i.estado,
      i.score ?? '',
      i.fecha_creacion ? formatDateTime(i.fecha_creacion) : '',
    ])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `creditos_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Créditos exportados a CSV')
  }

  const setFiltro = (key, val) => {
    const params = new URLSearchParams(searchParams)
    if (val) params.set(key, val)
    else params.delete(key)
    setSearchParams(params)
  }

  return (
    <>
      <PageHead
        title="Gestión de Créditos"
        subtitle={`${items.length} registros · ${pendientes} pendientes · ${enEvaluacion} en evaluación · ${aprobados} aprobados · ${desembolsados} desembolsados`}
        icon={CreditCard}
        actions={
          <>
            <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={exportCSV}>
              <Download size={15} /> Exportar CSV
            </button>
            <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={cargar}>
              <RefreshCw size={15} /> Actualizar
            </button>
          </>
        }
      />

      {error && <Alert tipo="error">{error}</Alert>}

      {/* Filtros */}
      <div className="cm-filters">
        <div className="cm-input-wrap" style={{ maxWidth: 300 }}>
          <Search size={18} />
          <input
            placeholder="Buscar por cliente…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className="hb-select"
          value={filtroEstado}
          onChange={(e) => setFiltro('estado', e.target.value)}
        >
          <option value="">Todos los estados</option>
          {ESTADOS_FILTRO.filter(Boolean).map((e) => (
            <option key={e} value={e}>{humanizar(e)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader text="Cargando créditos…" />
      ) : filtrados.length === 0 ? (
        <div className="hb-card hb-table-empty">No hay solicitudes de crédito registradas.</div>
      ) : (
        <div className="hb-card" style={{ padding: 0 }}>
          <div className="hb-table-wrap">
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th className="num">Monto</th>
                  <th>Score</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <Link to={`/creditos/${it.id}`} style={{ fontWeight: 600, color: 'var(--hb-celeste)' }}>
                        {it.cliente_nombre || '—'}
                      </Link>
                    </td>
                    <td className="num"><Money value={it.monto} /></td>
                    <td className="num">{it.score ?? '—'}</td>
                    <td><Badge estado={it.estado} /></td>
                    <td style={{ fontSize: 13, color: 'var(--hb-muted)' }}>{it.fecha_creacion ? formatDateTime(it.fecha_creacion) : '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="hb-btn hb-btn-sm hb-btn-ghost" onClick={() => navigate(`/creditos/${it.id}`)}>
                          <Eye size={14} /> Ver
                        </button>
                        {puede(it, 'evaluar') && (
                          <button className="hb-btn hb-btn-sm" style={{ background: 'var(--hb-morado)' }} onClick={() => confirmar(it, 'evaluar')}>
                            <Search size={14} /> Evaluar
                          </button>
                        )}
                        {puede(it, 'aprobar') && (
                          <button className="hb-btn hb-btn-sm" style={{ background: 'var(--hb-verde)' }} onClick={() => confirmar(it, 'aprobar')}>
                            <CheckCircle size={14} /> Aprobar
                          </button>
                        )}
                        {puede(it, 'rechazar') && (
                          <button className="hb-btn hb-btn-sm hb-btn-gray" style={{ color: 'var(--hb-rojo)' }} onClick={() => confirmar(it, 'rechazar')}>
                            <XCircle size={14} /> Rechazar
                          </button>
                        )}
                        {puede(it, 'desembolsar') && (
                          <button className="hb-btn hb-btn-sm" style={{ background: 'var(--hb-celeste)' }} onClick={() => confirmar(it, 'desembolsar')}>
                            <Banknote size={14} /> Desembolsar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {target && (
        <Modal
          title={`${accionLabel(action)} crédito · ${target.cliente_nombre || 'Cliente'}`}
          icon={action === 'aprobar' ? CheckCircle : action === 'rechazar' ? XCircle : action === 'desembolsar' ? Banknote : Search}
          onClose={() => { setTarget(null); setAction(null); setError(null) }}
          footer={
            <>
              <button className="hb-btn hb-btn-gray" onClick={() => { setTarget(null); setAction(null); setError(null) }}>Cancelar</button>
              <button className="hb-btn" onClick={ejecutar} disabled={saving || (action === 'rechazar' && !rechazoMotivo.trim())}>
                {saving ? 'Procesando…' : `Confirmar ${accionLabel(action)}`}
              </button>
            </>
          }
        >
          <div className="cm-dl">
            <div><dt>Cliente</dt><dd>{target.cliente_nombre || '—'}</dd></div>
            <div><dt>Monto</dt><dd>{formatMoney(target.monto)}</dd></div>
            {target.plazo_meses && <div><dt>Plazo</dt><dd>{target.plazo_meses} meses</dd></div>}
            {target.score != null && <div><dt>Score</dt><dd>{target.score}</dd></div>}
            {target.ratio != null && <div><dt>Ratio</dt><dd>{(target.ratio * 100).toFixed(1)}%</dd></div>}
          </div>

          {action === 'rechazar' && (
            <div className="hb-field" style={{ marginTop: 16 }}>
              <label htmlFor="motivoRechazo">Motivo de rechazo</label>
              <textarea
                id="motivoRechazo"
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
