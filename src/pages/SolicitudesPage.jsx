import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileText, PlusCircle, RefreshCw, StickyNote, Send,
  CheckCircle, XCircle, Users, Clock, Gauge,
} from 'lucide-react'
import PageHead from '../components/layout/PageHead.jsx'
import Loader from '../components/ui/Loader.jsx'
import Alert from '../components/ui/Alert.jsx'
import Badge from '../components/ui/Badge.jsx'
import Money from '../components/ui/Money.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  listarSolicitudes, listarNotas, agregarNota,
  listarPendientes, enviarComite, evaluarSolicitud,
  aprozarSolicitud, rechazarSolicitud, asignarGenerar,
  obtenerEstadoFlujo, obtenerEvaluacion, obtenerBuro,
} from '../services/solicitudesService.js'
import { extractError, formatDate, formatDateTime, formatMoney } from '../utils/format.js'

const TABS = [
  { key: 'asesor', label: 'Mis solicitudes', icon: FileText },
  { key: 'pendientes', label: 'Pendientes de cliente', icon: Users },
]

export default function SolicitudesPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState('asesor')

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [notasDe, setNotasDe] = useState(null)
  const [notas, setNotas] = useState([])
  const [notasLoading, setNotasLoading] = useState(false)
  const [nuevaNota, setNuevaNota] = useState('')
  const [savingNota, setSavingNota] = useState(false)

  const [target, setTarget] = useState(null)
  const [action, setAction] = useState(null)
  const [rechazoMotivo, setRechazoMotivo] = useState('')
  const [saving, setSaving] = useState(false)

  const [detalleFlujo, setDetalleFlujo] = useState(null)
  const [flujoData, setFlujoData] = useState(null)
  const [evaluacionData, setEvaluacionData] = useState(null)
  const [buroData, setBuroData] = useState(null)
  const [flujoLoading, setFlujoLoading] = useState(false)

  const cargar = useCallback(() => {
    setLoading(true)
    setError(null)
    const fetch = tab === 'pendientes' ? listarPendientes() : listarSolicitudes()
    fetch
      .then((data) => setItems(data || []))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false))
  }, [tab])

  useEffect(() => { cargar() }, [cargar])

  const abrirNotas = async (sol) => {
    setNotasDe(sol)
    setNotas([])
    setNuevaNota('')
    setNotasLoading(true)
    try {
      setNotas(await listarNotas(sol.id) || [])
    } catch (err) {
      setError(extractError(err))
    } finally {
      setNotasLoading(false)
    }
  }

  const abrirDetalle = async (sol) => {
    setDetalleFlujo(sol)
    setFlujoLoading(true)
    setFlujoData(null)
    setEvaluacionData(null)
    setBuroData(null)
    try {
      const [flujo, evalRes, buroRes] = await Promise.allSettled([
        obtenerEstadoFlujo(sol.id),
        obtenerEvaluacion(sol.id),
        obtenerBuro(sol.id),
      ])
      setFlujoData(flujo.status === 'fulfilled' ? flujo.value : null)
      setEvaluacionData(evalRes.status === 'fulfilled' ? evalRes.value : null)
      setBuroData(buroRes.status === 'fulfilled' ? buroRes.value : null)
    } finally {
      setFlujoLoading(false)
    }
  }

  const guardarNota = async () => {
    if (!nuevaNota.trim() || !notasDe) return
    setSavingNota(true)
    try {
      await agregarNota(notasDe.id, nuevaNota.trim())
      setNotas(await listarNotas(notasDe.id) || [])
      setNuevaNota('')
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSavingNota(false)
    }
  }

  const confirmar = (item, accion) => {
    setTarget(item)
    setAction(accion)
    setRechazoMotivo('')
    setCodigoAsignar('')
    if (accion === 'aprobar') {
      setMontoAprobado(String(item.monto ?? ''))
      setTasaFinal(String((item.tea_referencial * 100)?.toFixed(2) ?? ''))
    }
  }

  const [score, setScore] = useState(85)
  const [codigoAsignar, setCodigoAsignar] = useState('')
  const [montoAprobado, setMontoAprobado] = useState('')
  const [tasaFinal, setTasaFinal] = useState('')

  const ejecutar = async () => {
    if (!target) return
    setSaving(true)
    setError(null)
    try {
      if (action === 'asignar') {
        await asignarGenerar(target.id, codigoAsignar.trim())
        toast.success(`Solicitud asignada a asesor ${codigoAsignar.trim()} y cartera generada`)
      } else if (action === 'comite') {
        await enviarComite(target.id)
        toast.success('Solicitud enviada a comité')
      } else if (action === 'evaluar') {
        await evaluarSolicitud(target.id, score)
        toast.success('Solicitud evaluada (score ' + score + ')')
      } else if (action === 'aprobar') {
        const res = await aprozarSolicitud(target.id, {
          monto_aprobado: parseFloat(montoAprobado) || undefined,
          tasa_final: parseFloat(tasaFinal) / 100 || undefined,
        })
        toast.success(`Crédito #${res.id.slice(0, 8)} aprobado correctamente`)
      } else if (action === 'rechazar') {
        await rechazarSolicitud(target.id, rechazoMotivo)
        toast.success('Solicitud rechazada')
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

  return (
    <>
      <PageHead
        title={tab === 'pendientes' ? 'Pendientes de aprobación' : 'Mis solicitudes'}
        subtitle={
          tab === 'pendientes'
            ? 'Solicitudes enviadas por clientes, pendientes de revisión'
            : 'Tablero de estado de tus expedientes de crédito'
        }
        icon={tab === 'pendientes' ? Users : FileText}
        actions={
          <>
            <button className="hb-btn hb-btn-gray hb-btn-sm" onClick={cargar}>
              <RefreshCw size={15} /> Actualizar
            </button>
            {tab === 'asesor' && (
              <button className="hb-btn" onClick={() => navigate('/solicitudes/nueva')}>
                <PlusCircle size={16} /> Nueva
              </button>
            )}
          </>
        }
      />

      {/* Tabs */}
      <div className="cm-tabs" style={{ marginBottom: 16 }}>
        {TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.key}
              className={`cm-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              <Icon size={16} /> {t.label}
            </button>
          )
        })}
      </div>

      {error && <Alert tipo="error">{error}</Alert>}

      {loading ? (
        <Loader text="Cargando solicitudes…" />
      ) : items.length === 0 ? (
        <div className="hb-card hb-table-empty">
          {tab === 'pendientes'
            ? 'No hay solicitudes de clientes pendientes de aprobación.'
            : 'Aún no has registrado solicitudes este mes.'}
        </div>
      ) : tab === 'pendientes' ? (
        /* ---- Tabla de pendientes de cliente ---- */
        <div className="hb-card" style={{ padding: 0 }}>
          <div className="hb-table-wrap">
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th className="num">Monto</th>
                  <th className="num">Plazo</th>
                  <th className="num">Ingresos</th>
                  <th className="num">Cuota estim.</th>
                  <th className="num">Ratio</th>
                  <th className="num">Score</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th style={{ textAlign: 'center' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.cliente_nombre}</td>
                    <td className="num"><Money value={s.monto} /></td>
                    <td className="num">{s.plazo} meses</td>
                    <td className="num"><Money value={s.ingresos} /></td>
                    <td className="num"><Money value={s.cuota_estimada} /></td>
                    <td className="num">{(s.ratio * 100).toFixed(1)}%</td>
                    <td className="num">{s.score_usado || '—'}</td>
                    <td><Badge estado={s.estado} /></td>
                    <td style={{ fontSize: 13, color: 'var(--hb-muted)' }}>
                      {formatDate(s.created_at)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          className="hb-btn hb-btn-sm hb-btn-gray"
                          onClick={() => abrirDetalle(s)}
                          title="Ver detalle del flujo"
                        >
                          <FileText size={14} /> Detalle
                        </button>
                        {s.estado === 'enviado' && (
                          <>
                            <button
                              className="hb-btn hb-btn-sm"
                              style={{ background: 'var(--hb-azul, #1565c0)' }}
                              onClick={() => confirmar(s, 'asignar')}
                            >
                              <Send size={14} /> Asignar + Cartera
                            </button>
                            <button
                              className="hb-btn hb-btn-sm"
                              style={{ background: 'var(--hb-morado, #7b1fa2)' }}
                              onClick={() => confirmar(s, 'comite')}
                            >
                              <Send size={14} /> Comité
                            </button>
                          </>
                        )}
                        {s.estado === 'recibido_comite' && (
                          <button
                            className="hb-btn hb-btn-sm"
                            style={{ background: 'var(--hb-morado, #7b1fa2)' }}
                            onClick={() => { setScore(s.score_usado || 85); confirmar(s, 'evaluar') }}
                          >
                            <CheckCircle size={14} /> Evaluar
                          </button>
                        )}
                        {s.estado === 'en_evaluacion' && (
                          <button
                            className="hb-btn hb-btn-sm"
                            style={{ background: 'var(--hb-verde)' }}
                            onClick={() => confirmar(s, 'aprobar')}
                          >
                            <CheckCircle size={14} /> Aprobar
                          </button>
                        )}
                        <button
                          className="hb-btn hb-btn-sm hb-btn-gray"
                          style={{ color: 'var(--hb-rojo)' }}
                          onClick={() => confirmar(s, 'rechazar')}
                        >
                          <XCircle size={14} /> Rechazar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ---- Tabla de solicitudes del asesor ---- */
        <div className="hb-card" style={{ padding: 0 }}>
          <div className="hb-table-wrap">
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Expediente</th>
                  <th>Cliente</th>
                  <th className="num">Solicitado</th>
                  <th className="num">Aprobado</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.numero_expediente}</strong></td>
                    <td>{s.cliente_nombre}</td>
                    <td className="num"><Money value={s.monto_solicitado} /></td>
                    <td className="num">{s.monto_aprobado ? <Money value={s.monto_aprobado} /> : '—'}</td>
                    <td><Badge estado={s.estado} /></td>
                    <td>{formatDate(s.created_at)}</td>
                    <td>
                      <button className="hb-btn hb-btn-ghost hb-btn-sm" onClick={() => abrirNotas(s)}>
                        <StickyNote size={14} /> Notas
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de notas */}
      {notasDe && (
        <Modal
          title={`Notas · ${notasDe.numero_expediente}`}
          icon={StickyNote}
          onClose={() => setNotasDe(null)}
        >
          {notasLoading ? (
            <Loader text="Cargando notas…" />
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16, maxHeight: 240, overflowY: 'auto' }}>
                {notas.length === 0 ? (
                  <p style={{ color: 'var(--hb-muted)', margin: 0, fontSize: 14 }}>Sin notas todavía.</p>
                ) : (
                  notas.map((n, i) => (
                    <div key={i} style={{ background: 'var(--hb-bg)', borderRadius: 10, padding: '10px 12px', border: '1px solid var(--hb-border)' }}>
                      <div style={{ fontSize: 14 }}>{n.contenido}</div>
                      {n.created_at && <small style={{ color: 'var(--hb-muted)' }}>{formatDateTime(n.created_at)}</small>}
                    </div>
                  ))
                )}
              </div>
              <div className="hb-field" style={{ marginBottom: 10 }}>
                <textarea
                  className="hb-textarea"
                  placeholder="Escribe una nota interna…"
                  value={nuevaNota}
                  onChange={(e) => setNuevaNota(e.target.value)}
                />
              </div>
              <button className="hb-btn" onClick={guardarNota} disabled={savingNota || !nuevaNota.trim()}>
                <Send size={15} /> {savingNota ? 'Guardando…' : 'Agregar nota'}
              </button>
            </>
          )}
        </Modal>
      )}

      {/* Modal de confirmación comité/evaluar/aprobar/rechazar */}
      {target && (
        <Modal
          title={
            action === 'asignar' ? 'Asignar solicitud + generar cartera' :
            action === 'comite' ? 'Enviar a comité' :
            action === 'evaluar' ? 'Evaluar solicitud' :
            action === 'aprobar' ? 'Aprobar solicitud' : 'Rechazar solicitud'
          }
          icon={
            action === 'asignar' ? Send :
            action === 'comite' ? Send :
            action === 'evaluar' ? CheckCircle :
            action === 'aprobar' ? CheckCircle : XCircle
          }
          onClose={() => { setTarget(null); setAction(null); setError(null) }}
          footer={
            <>
              <button className="hb-btn hb-btn-gray" onClick={() => { setTarget(null); setAction(null); setError(null) }}>
                Cancelar
              </button>
              <button
                className="hb-btn"
                onClick={ejecutar}
                disabled={saving || (action === 'rechazar' && !rechazoMotivo.trim()) || (action === 'asignar' && !codigoAsignar.trim())}
              >
                {saving ? 'Procesando…' : `Confirmar ${action === 'asignar' ? 'asignación' : action === 'comite' ? 'envío' : action === 'evaluar' ? 'evaluación' : action === 'aprobar' ? 'aprobación' : 'rechazo'}`}
              </button>
            </>
          }
        >
          <div className="cm-dl">
            <div><dt>Cliente</dt><dd>{target.cliente_nombre}</dd></div>
            <div><dt>Monto</dt><dd>{formatMoney(target.monto)}</dd></div>
            <div><dt>Plazo</dt><dd>{target.plazo} meses</dd></div>
            <div><dt>Estado</dt><dd>{target.estado}</dd></div>
            <div><dt>Ingresos</dt><dd>{formatMoney(target.ingresos)}</dd></div>
            <div><dt>Cuota estimada</dt><dd>{formatMoney(target.cuota_estimada)}</dd></div>
            <div><dt>Ratio</dt><dd>{(target.ratio * 100).toFixed(1)}%</dd></div>
            <div><dt>Score crediticio</dt><dd>{target.score_usado || '—'}</dd></div>
          </div>

          {action === 'evaluar' && (
            <div className="hb-field" style={{ marginTop: 16 }}>
              <label htmlFor="scoreInput">Score crediticio (0-100)</label>
              <input
                id="scoreInput"
                className="hb-input"
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(parseInt(e.target.value) || 0)}
              />
            </div>
          )}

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

          {action === 'aprobar' && (
            <>
              <p style={{ color: 'var(--hb-muted)', fontSize: 14, marginTop: 8 }}>
                Se creará un crédito con estado APROBADO y se generará el cronograma de pagos.
              </p>
              <div className="hb-field" style={{ marginTop: 12 }}>
                <label htmlFor="montoAprobado">Monto aprobado (S/)</label>
                <input
                  id="montoAprobado"
                  className="hb-input"
                  type="number"
                  step="0.01"
                  min="0"
                  value={montoAprobado}
                  onChange={(e) => setMontoAprobado(e.target.value)}
                />
              </div>
              <div className="hb-field" style={{ marginTop: 8 }}>
                <label htmlFor="tasaFinal">TEA final (%)</label>
                <input
                  id="tasaFinal"
                  className="hb-input"
                  type="number"
                  step="0.01"
                  min="0"
                  value={tasaFinal}
                  onChange={(e) => setTasaFinal(e.target.value)}
                />
              </div>
            </>
          )}

          {action === 'asignar' && (
            <div className="hb-field" style={{ marginTop: 16 }}>
              <label htmlFor="codigoAsignar">Código de empleado del asesor</label>
              <input
                id="codigoAsignar"
                className="hb-input"
                placeholder="Ej: 001"
                value={codigoAsignar}
                onChange={(e) => setCodigoAsignar(e.target.value)}
              />
            </div>
          )}

          {action === 'comite' && (
            <p style={{ color: 'var(--hb-muted)', fontSize: 14, marginTop: 8 }}>
              La solicitud pasará a estado "recibido_comite" para su evaluación.
            </p>
          )}
        </Modal>
      )}

      {/* Modal de detalle del flujo */}
      {detalleFlujo && (
        <Modal
          title={`Flujo · ${detalleFlujo.cliente_nombre}`}
          icon={FileText}
          onClose={() => { setDetalleFlujo(null); setFlujoData(null); setEvaluacionData(null); setBuroData(null) }}
        >
          {flujoLoading ? (
            <Loader text="Cargando detalle…" />
          ) : (
            <>
              {flujoData && (
                <div className="cm-dl" style={{ borderBottom: '1px solid var(--hb-border)', paddingBottom: 16, marginBottom: 16 }}>
                  <div><dt>Estado</dt><dd><Badge estado={flujoData.estado} /></dd></div>
                  <div><dt>Visita registrada</dt><dd className={flujoData.visita_registrada ? 'cm-ok' : 'cm-pend'}>{flujoData.visita_registrada ? '✅ Sí' : '⏳ Pendiente'}</dd></div>
                  <div><dt>Pre-evaluación</dt><dd className={flujoData.preevaluacion_realizada ? 'cm-ok' : 'cm-pend'}>{flujoData.preevaluacion_realizada ? '✅ Realizada' : '⏳ Pendiente'}</dd></div>
                  <div><dt>Buró consultado</dt><dd className={flujoData.buro_consultado ? 'cm-ok' : 'cm-pend'}>{flujoData.buro_consultado ? '✅ Consultada' : '⏳ Pendiente'}</dd></div>
                  <div><dt>Documentos</dt><dd className={flujoData.documentos_completos ? 'cm-ok' : 'cm-pend'}>{flujoData.documentos_completos ? '✅ Completos' : `⏳ ${flujoData.total_documentos_subidos || 0} subidos`}</dd></div>
                  <div><dt>Firma</dt><dd className={flujoData.firma_capturada ? 'cm-ok' : 'cm-pend'}>{flujoData.firma_capturada ? '✅ Capturada' : '⏳ Pendiente'}</dd></div>
                </div>
              )}

              {evaluacionData && (
                <div className={`cm-result ${evaluacionData.resultado === 'APTO' ? 'apto' : evaluacionData.resultado === 'NO_PROCEDE' ? 'rechazo' : 'revisar'}`} style={{ marginBottom: 16 }}>
                  <div className="cm-result-ico">
                    {evaluacionData.resultado === 'APTO' ? '✓' : evaluacionData.resultado === 'NO_PROCEDE' ? '✗' : '!'}
                  </div>
                  <div>
                    <strong>Pre-evaluación</strong><br />
                    <span style={{ fontSize: 13 }}>Resultado: <strong>{evaluacionData.resultado}</strong> · Puntaje: {evaluacionData.puntaje}/100</span><br />
                    <span style={{ fontSize: 12, color: 'var(--hb-muted)' }}>
                      Ratio cuota/ingreso: {(evaluacionData.ratio_cuota_ingreso * 100).toFixed(1)}% · Score: {evaluacionData.score}
                    </span><br />
                    <span style={{ fontSize: 12 }}>{evaluacionData.observaciones}</span>
                  </div>
                </div>
              )}

              {buroData && (
                <div className={`cm-result ${buroData.en_lista_negra ? 'rechazo' : buroData.calificacion === 'NORMAL' ? 'apto' : 'revisar'}`} style={{ marginBottom: 16 }}>
                  <div className="cm-result-ico">{buroData.en_lista_negra ? '✗' : 'i'}</div>
                  <div>
                    <strong>Buró de crédito</strong><br />
                    <span style={{ fontSize: 13 }}>Calificación: <strong>{buroData.calificacion}</strong></span><br />
                    <span style={{ fontSize: 12, color: 'var(--hb-muted)' }}>
                      {buroData.entidades_con_deuda} entidad(es) · Deuda total: {formatMoney(buroData.deuda_total)}
                      {buroData.dias_mayor_mora > 0 ? ` · Mora: ${buroData.dias_mayor_mora} días` : ''}
                    </span><br />
                    <span style={{ fontSize: 12 }}>{buroData.recomendacion}</span>
                    {buroData.motivo_bloqueo && (
                      <div style={{ color: 'var(--hb-rojo)', fontSize: 12, marginTop: 4, fontWeight: 600 }}>⛔ {buroData.motivo_bloqueo}</div>
                    )}
                  </div>
                </div>
              )}

              {!flujoData && !evaluacionData && !buroData && (
                <p style={{ color: 'var(--hb-muted)' }}>No se pudieron cargar los datos del flujo.</p>
              )}
            </>
          )}
        </Modal>
      )}
    </>
  )
}
