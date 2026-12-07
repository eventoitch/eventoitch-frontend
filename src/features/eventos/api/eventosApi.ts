import { z } from 'zod'
import { http } from '@/shared/api'
import { eventoSchema, type Evento } from '../types/evento'

export async function buscarEventos(): Promise<Evento[]> {
  const { data } = await http.get('/eventos/buscar')
  return z.array(eventoSchema).parse(data)
}

export async function obtenerEvento(id: number): Promise<Evento> {
  const { data } = await http.get(`/eventos/${id}`)
  return eventoSchema.parse(data)
}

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
