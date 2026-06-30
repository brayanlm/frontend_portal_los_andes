import api from './api.js'

export async function listarCreditos(params = {}) {
  const { data } = await api.get('/creditos', { params })
  return data
}

export async function obtenerCredito(id) {
  const { data } = await api.get(`/creditos/${id}`)
  return data
}

export async function evaluarCredito(id) {
  const { data } = await api.put(`/creditos/${id}/evaluar`)
  return data
}

export async function aprobarCredito(id) {
  const { data } = await api.put(`/creditos/${id}/aprobar`)
  return data
}

export async function rechazarCredito(id, motivo) {
  const { data } = await api.put(`/creditos/${id}/rechazar`, { motivo })
  return data
}

export async function desembolsarCredito(id) {
  const { data } = await api.post(`/creditos/${id}/desembolsar`, {})
  return data
}

export async function obtenerHistorial(id) {
  const { data } = await api.get(`/creditos/${id}/historial`)
  return data
}

export async function obtenerStats() {
  const { data } = await api.get('/creditos/stats')
  return data
}
