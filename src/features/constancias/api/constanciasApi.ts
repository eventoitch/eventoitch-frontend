import { z } from 'zod'
import { http } from '@/shared/api'
import { constanciaSchema, type Constancia } from '../types/constancia'

/**
 * Constancias vigentes de un usuario. ms-constancias no tiene consulta por usuario: se pide la lista
 * de vigentes (GET /constancias) y se filtra aqui.
 */
export async function constanciasDe(usuarioId: number): Promise<Constancia[]> {
  const { data } = await http.get('/constancias')
  return z
    .array(constanciaSchema)
    .parse(data)
    .filter((c) => c.estudianteId === usuarioId)
}

/**
 * Pide la constancia de un evento (POST /constancias). El servicio decide la plantilla por el tipo de
 * usuario y valida que el evento este FINALIZADO y, para PARTICIPACION, la inscripcion y la asistencia.
 */
export async function solicitarConstancia(
  eventoId: number,
  usuarioId: number,
): Promise<Constancia> {
  const { data } = await http.post('/constancias', { eventoId, estudianteId: usuarioId })
  return constanciaSchema.parse(data)
}

/** El PDF pide token, asi que se descarga como Blob en lugar de abrir la URL directamente. */
export async function descargarPdf(id: number): Promise<Blob> {
  const { data } = await http.get<Blob>(`/constancias/${id}/pdf`, { responseType: 'blob' })
  return data
}
