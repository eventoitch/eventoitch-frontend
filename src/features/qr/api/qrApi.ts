import { isAxiosError } from 'axios'
import { http } from '@/shared/api'
import { codigoQrSchema, type CodigoQr } from '../types/codigo-qr'

/** Codigo activo de la inscripcion; null si aun no tiene (ms-qr responde 404). */
export async function codigoDeInscripcion(inscripcionId: number): Promise<CodigoQr | null> {
  try {
    const { data } = await http.get(`/codigos-qr/inscripciones/${inscripcionId}`)
    return codigoQrSchema.parse(data)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** Genera un codigo para la inscripcion; ms-qr invalida el anterior. */
export async function generarCodigo(inscripcionId: number): Promise<CodigoQr> {
  const { data } = await http.post('/codigos-qr', { inscripcionId })
  return codigoQrSchema.parse(data)
}
