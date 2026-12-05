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
