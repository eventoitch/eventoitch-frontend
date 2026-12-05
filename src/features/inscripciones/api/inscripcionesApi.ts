import { z } from 'zod'
import { http } from '@/shared/api'
import { inscripcionSchema, type Inscripcion } from '../types/inscripcion'

/** Inscripciones del usuario (GET /inscripciones/estudiante/{id}); el servicio solo deja ver las propias. */
export async function misInscripciones(usuarioId: number): Promise<Inscripcion[]> {
  const { data } = await http.get(`/inscripciones/estudiante/${usuarioId}`)
  return z.array(inscripcionSchema).parse(data)
}

/**
 * Inscribe al usuario en un evento (POST /inscripciones). ms-inscripciones toma el id del token para
 * quien no es staff, pero el cuerpo lo exige. Valida cupo, fechas y traslapes; devuelve el estado
 * resultante (inscrito, lista de espera o pendiente de autorizacion).
 */
export async function inscribirse(eventoId: number, usuarioId: number): Promise<Inscripcion> {
  const { data } = await http.post('/inscripciones', { eventoId, estudianteId: usuarioId })
  return inscripcionSchema.parse(data)
}

/** Cancela una inscripcion propia (DELETE /inscripciones/{id}). */
export async function cancelarInscripcion(id: number): Promise<void> {
  await http.delete(`/inscripciones/${id}`)
}
