import { z } from 'zod'
import { http } from '@/shared/api'
import type { RegistroAsistencia } from '../schemas/registroSchema'
import { eventoEstudianteSchema, inscritoSchema, registroSchema } from '../types/asistencia'

/** El gateway publica `api/asistencia` de ms-asistencia como `/asistencias`. */
export async function inscritosDeEvento(eventoId: number) {
  const { data } = await http.get(`/asistencias/evento/${eventoId}/inscritos`)
  return z.array(inscritoSchema).parse(data)
}

export async function registrosDeEvento(eventoId: number) {
  const { data } = await http.get(`/asistencias/evento/${eventoId}`)
  return z.array(registroSchema).parse(data)
}

export async function asistenciaDeEstudiante(estudianteId: number) {
  const { data } = await http.get(`/asistencias/estudiante/${estudianteId}`)
  return z.array(eventoEstudianteSchema).parse(data)
}

export async function registrarAsistencia(datos: RegistroAsistencia) {
  await http.post('/asistencias/registrar', datos)
}

export async function corregirAsistencia(id: number, asistio: boolean) {
  await http.put(`/asistencias/${id}`, undefined, { params: { asistio } })
}

export async function eliminarAsistencia(id: number) {
  await http.delete(`/asistencias/${id}`)
}
