import axios from "axios"

// Cuando exista el Gateway, solo cambia VITE_API_URL en el archivo .env
const REST_API_BASE_URL = `${import.meta.env.VITE_API_URL ?? ""}/api/inscripciones`


export const listInscripciones = () => axios.get(REST_API_BASE_URL)
export const crearInscripcion = (inscripcion) => axios.post(REST_API_BASE_URL, inscripcion)
export const getInscripcion = (id) => axios.get(`${REST_API_BASE_URL}/${id}`)
export const updateInscripcion = (id, inscripcion) => axios.put(`${REST_API_BASE_URL}/${id}`, inscripcion)
export const deleteInscripcion = (id) => axios.delete(`${REST_API_BASE_URL}/${id}`)

// Consultas extra de tu controlador
export const getInscripcionesPorEvento = (eventoId) =>
  axios.get(`${REST_API_BASE_URL}/evento/${eventoId}`)
export const getInscripcionesPorEstudiante = (estudianteId) =>
  axios.get(`${REST_API_BASE_URL}/estudiante/${estudianteId}`)
export const buscarPorNombreEstudiante = (nombre) =>
  axios.get(`${REST_API_BASE_URL}/buscar/estudiante/${encodeURIComponent(nombre)}`)
export const buscarPorNombreEvento = (titulo) =>
  axios.get(`${REST_API_BASE_URL}/buscar/evento/${encodeURIComponent(titulo)}`)
export const buscarPorEstado = (estado) =>
  axios.get(`${REST_API_BASE_URL}/buscar/estado/${estado}`)
export const buscarPorEstadoEvento = (estado) =>
  axios.get(`${REST_API_BASE_URL}/buscar/estado-evento/${estado}`)