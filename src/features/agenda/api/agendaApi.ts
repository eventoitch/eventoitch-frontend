import { z } from 'zod'
import { http } from '@/shared/api'

/** AgendaResponseDTO de ms-agenda. El gateway publica `api/agenda` como `/agendas`. */
const agendaSchema = z.object({
  idAgenda: z.number(),
  eventoId: z.number(),
  tituloEvento: z.string().nullable(),
  espacioId: z.number(),
  nombreEspacio: z.string().nullable(),
  fechaInicio: z.iso.date(),
  fechaFin: z.iso.date().nullable(),
  horaInicio: z.string(),
  horaFin: z.string(),
})

export type Reserva = z.infer<typeof agendaSchema>

export interface FiltrosAgenda {
  evento?: string
  fechaDesde?: string
  fechaHasta?: string
}

export async function buscarAgendas(filtros: FiltrosAgenda): Promise<Reserva[]> {
  const { data } = await http.get('/agendas/buscar', { params: filtros })
  return z.array(agendaSchema).parse(data)
}

export interface Franja {
  espacioId: number
  fechaInicio: string
  fechaFin?: string
  horaInicio: string
  horaFin: string
}

const disponibilidadSchema = z.object({
  disponible: z.boolean(),
  conflictos: z.array(agendaSchema),
})

export async function consultarDisponibilidad(franja: Franja) {
  const { data } = await http.get('/agendas/disponibilidad', { params: franja })
  return disponibilidadSchema.parse(data)
}
