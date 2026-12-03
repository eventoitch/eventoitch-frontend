import axios from "axios"

// Cuando exista el Gateway, solo cambia VITE_API_URL en el archivo .env
// CategoriaService.js
const REST_API_BASE_URL = `${import.meta.env.VITE_API_URL ?? ""}/api/categorias`



export const listCategorias = () => axios.get(REST_API_BASE_URL)
export const crearCategoria = (categoria) => axios.post(REST_API_BASE_URL, categoria)
export const getCategoria = (id) => axios.get(`${REST_API_BASE_URL}/${id}`)
export const updateCategoria = (id, categoria) => axios.put(`${REST_API_BASE_URL}/${id}`, categoria)
export const deleteCategoria = (id) => axios.delete(`${REST_API_BASE_URL}/${id}`)

// Endpoints extra de tu controlador
export const getCategoriaPorNombre = (nombre) =>
  axios.get(`${REST_API_BASE_URL}/nombre/${encodeURIComponent(nombre)}`)
export const listCategoriasEliminadas = () => axios.get(`${REST_API_BASE_URL}/eliminadas`)