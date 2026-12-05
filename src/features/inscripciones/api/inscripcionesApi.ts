import { z } from 'zod'
import { http } from '@/shared/api'
import { inscripcionSchema, type Inscripcion } from '../types/inscripcion'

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
