import axios from "axios"

// Cuando exista el Gateway, solo cambia VITE_API_URL en el archivo .env

const REST_API_BASE_URL = `${import.meta.env.VITE_API_URL ?? ""}/api/constancias`

export const listConstancias = () => axios.get(REST_API_BASE_URL)
export const crearConstancia = (constancia) => axios.post(REST_API_BASE_URL, constancia)
export const getConstancia = (id) => axios.get(`${REST_API_BASE_URL}/${id}`)
export const deleteConstancia = (id) => axios.delete(`${REST_API_BASE_URL}/${id}`)

// Consultas extra de tu controlador
export const getConstanciaPorFolio = (folio) =>
  axios.get(`${REST_API_BASE_URL}/folio/${encodeURIComponent(folio)}`)
export const getConstanciasPorEstudiante = (estudianteId) =>
  axios.get(`${REST_API_BASE_URL}/estudiante/${estudianteId}`)
export const getConstanciasPorEvento = (eventoId) =>
  axios.get(`${REST_API_BASE_URL}/evento/${eventoId}`)

// Pide el PDF como archivo binario (blob)
const pedirPdf = async (id) => {
  try {
    return await axios.get(`${REST_API_BASE_URL}/${id}/pdf`, { responseType: "blob" })
  } catch (err) {
    // El error llega como blob; se convierte a JSON para leer el "mensaje"
    if (err.response?.data instanceof Blob) {
      try { err.response.data = JSON.parse(await err.response.data.text()) } catch { /* no era JSON */ }
    }
    throw err
  }
}

// Abre el PDF en otra pestaña
export const verPdf = async (id) => {
  // Se abre la pestaña antes de la petición para que el navegador no la bloquee
  const ventana = window.open("", "_blank")
  try {
    const response = await pedirPdf(id)
    const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }))
    if (ventana) {
      ventana.location.href = url
    } else {
      window.open(url, "_blank")
    }
  } catch (err) {
    if (ventana) ventana.close()
    throw err
  }
}

// Descarga el PDF como archivo
export const descargarPdf = async (id) => {
  const response = await pedirPdf(id)
  const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }))
  const enlace = document.createElement("a")
  enlace.href = url
  enlace.download = `constancia-${id}.pdf`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}