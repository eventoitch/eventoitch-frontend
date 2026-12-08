import { z } from 'zod'
import { http } from '@/shared/api'
import { inscripcionSchema, type EstadoInscripcion, type Inscripcion } from '../types/inscripcion'

export async function misInscripciones(usuarioId: number): Promise<Inscripcion[]> {
  const { data } = await http.get(`/inscripciones/estudiante/${usuarioId}`)
  return z.array(inscripcionSchema).parse(data)
}
export async function inscribirse(eventoId: number, usuarioId: number): Promise<Inscripcion> {
  const { data } = await http.post('/inscripciones', { eventoId, estudianteId: usuarioId })
  return inscripcionSchema.parse(data)
}

export async function cancelarInscripcion(id: number): Promise<void> {
  await http.delete(`/inscripciones/${id}`)
}

/** Inscripciones de un evento, de la mas antigua a la mas nueva, con las canceladas como historial. */
export async function inscripcionesDeEvento(eventoId: number): Promise<Inscripcion[]> {
  const { data } = await http.get(`/inscripciones/evento/${eventoId}`)
  return z.array(inscripcionSchema).parse(data)
}

/** Estados a los que se puede mover una inscripcion con PUT; para cancelar se usa DELETE. */
export type EstadoEditable = Extract<EstadoInscripcion, 'INSCRITO' | 'EN_LISTA_ESPERA'>

export async function cambiarEstado(id: number, estado: EstadoEditable): Promise<Inscripcion> {
  const { data } = await http.put(`/inscripciones/${id}`, { estado })
  return inscripcionSchema.parse(data)
}

/** Resuelve una solicitud PENDIENTE (docentes e invitados); PUT con estado no la acepta. */
export async function resolverSolicitud(id: number, decision: 'autorizar' | 'rechazar') {
  await http.put(`/inscripciones/${id}/${decision}`)
}
