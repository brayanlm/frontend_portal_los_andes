import api from './api.js'

/** Historial / tablero de solicitudes del asesor. GET /solicitudes */
export async function listarSolicitudes() {
  const { data } = await api.get('/solicitudes')
  return data
}

/** Crea una solicitud de crédito. POST /solicitudes */
export async function crearSolicitud(payload) {
  const { data } = await api.post('/solicitudes', payload)
  return data
}

/** Notas internas de una solicitud. GET /solicitudes/{id}/notas */
export async function listarNotas(solicitudId) {
  const { data } = await api.get(`/solicitudes/${solicitudId}/notas`)
  return data
}

/** Agrega una nota interna. POST /solicitudes/{id}/notas */
export async function agregarNota(solicitudId, contenido) {
  const { data } = await api.post(`/solicitudes/${solicitudId}/notas`, { contenido })
  return data
}

/** Solicitudes de clientes pendientes de aprobación. GET /solicitudes/pendientes */
export async function listarPendientes() {
  const { data } = await api.get('/solicitudes/pendientes')
  return data
}

/** Envía una solicitud a comité. PUT /solicitudes/{id}/comite */
export async function enviarComite(id) {
  const { data } = await api.put(`/solicitudes/${id}/comite`, {})
  return data
}

/** Evalúa una solicitud (asigna score). PUT /solicitudes/{id}/evaluar */
export async function evaluarSolicitud(id, score) {
  const { data } = await api.put(`/solicitudes/${id}/evaluar`, { score })
  return data
}

/** Aprueba una solicitud de cliente. PUT /solicitudes/{id}/aprobar */
export async function aprozarSolicitud(id, body = {}) {
  const { data } = await api.put(`/solicitudes/${id}/aprobar`, body)
  return data
}

/** Rechaza una solicitud de cliente. PUT /solicitudes/{id}/rechazar */
export async function rechazarSolicitud(id, motivo) {
  const { data } = await api.put(`/solicitudes/${id}/rechazar`, { motivo })
  return data
}

/** Asigna solicitud a asesor por código de empleado y genera cartera. PUT /solicitudes/{id}/asignar-generar */
export async function asignarGenerar(id, codigoEmpleado) {
  const { data } = await api.put(`/solicitudes/${id}/asignar-generar`, { codigo_empleado: codigoEmpleado })
  return data
}

/** Estado del flujo de crédito. GET /solicitudes/{id}/estado-flujo */
export async function obtenerEstadoFlujo(id) {
  const { data } = await api.get(`/solicitudes/${id}/estado-flujo`)
  return data
}

/** Resultado de pre-evaluación. GET /solicitudes/{id}/evaluacion */
export async function obtenerEvaluacion(id) {
  const { data } = await api.get(`/solicitudes/${id}/evaluacion`)
  return data
}

/** Resultado de consulta de buró. GET /solicitudes/{id}/buro */
export async function obtenerBuro(id) {
  const { data } = await api.get(`/solicitudes/${id}/buro`)
  return data
}
