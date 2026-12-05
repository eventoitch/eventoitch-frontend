import { z } from 'zod'
import { http } from '@/shared/api'
import { eventoSchema, type Evento } from '../types/evento'

/**
 * Eventos activos de ms-eventos (GET /eventos/buscar, publico). El servicio no filtra por fecha ni
 * pagina: el catalogo lo hace en el cliente (lib/catalogo.ts).
 */
export async function buscarEventos(): Promise<Evento[]> {
  const { data } = await http.get('/eventos/buscar')
  return z.array(eventoSchema).parse(data)
}

/** Un evento por id (GET /eventos/{id}, publico). */
export async function obtenerEvento(id: number): Promise<Evento> {
  const { data } = await http.get(`/eventos/${id}`)
  return eventoSchema.parse(data)
}
