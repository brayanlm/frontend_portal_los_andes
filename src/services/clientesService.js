import api from './api.js'

export async function listarClientes() {
  const { data } = await api.get('/clientes')
  return data
}

export async function obtenerCliente(id) {
  const { data } = await api.get(`/clientes/${id}`)
  return data
}

export async function obtenerFicha(id) {
  const { data } = await api.get(`/ficha/${id}`)
  return data
}

export async function crearCliente(cliente) {
  const { data } = await api.post('/clientes', cliente)
  return data
}
