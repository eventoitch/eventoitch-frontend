import { z } from 'zod'
import { http } from '@/shared/api'
import type { Decision, EventoEdicion, EventoNuevo, Programacion } from '../schemas/eventoSchema'
import { eventoSchema, type Evento } from '../types/evento'

export async function buscarEventos(): Promise<Evento[]> {
  const { data } = await http.get('/eventos/buscar')
  return z.array(eventoSchema).parse(data)
}

export async function obtenerEvento(id: number): Promise<Evento> {
  const { data } = await http.get(`/eventos/${id}`)
  return eventoSchema.parse(data)
}

const categoriaSchema = z.object({ id: z.number(), nombre: z.string() })

export type Categoria = z.infer<typeof categoriaSchema>

export async function listarCategorias(): Promise<Categoria[]> {
  const { data } = await http.get('/categorias')
  return z.array(categoriaSchema).parse(data)
}

export async function crearEvento(datos: EventoNuevo) {
  await http.post('/eventos/save', datos)
}

export async function editarEvento(id: number, datos: EventoEdicion) {
  await http.put(`/eventos/${id}`, datos)
}

export async function eliminarEvento(id: number) {
  await http.delete(`/eventos/${id}`)
}

export async function agregarProgramacion(id: number, datos: Programacion) {
  await http.post(`/eventos/${id}/programacion`, datos)
}

export async function marcarEnRiesgo(id: number) {
  await http.put(`/eventos/${id}/en-riesgo`)
}

export async function decidirEvento(id: number, datos: Decision) {
  await http.put(`/eventos/${id}/decision`, datos)
}

export async function finalizarEvento(id: number) {
  await http.put(`/eventos/${id}/finalizar`)
/** DecisionRequestDTO de ms-eventos: lo que el organizador decide sobre un evento en riesgo. */
export interface DecisionEvento {
  accion: 'MANTENER' | 'REPROGRAMAR' | 'CAMBIAR_UBICACION' | 'CANCELAR'
  /** Programacion afectada; con una sola es opcional. */
  agendaId?: number
  nuevaFechaInicio?: string
  nuevaHoraInicio?: string
  nuevaHoraFin?: string
  motivo?: string
}

export async function decidirEvento(idEvento: number, decision: DecisionEvento): Promise<void> {
  await http.put(`/eventos/${idEvento}/decision`, decision)
}
