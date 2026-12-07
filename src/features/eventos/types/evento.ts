import { z } from 'zod'

export const ESTADOS_EVENTO = [
  'PROGRAMADO',
  'EN_RIESGO',
  'MANTENIDO',
  'REPROGRAMADO',
  'CAMBIO_UBICACION',
  'CANCELADO',
  'FINALIZADO',
] as const

export type EstadoEvento = (typeof ESTADOS_EVENTO)[number]

/** Programacion que ms-eventos toma de ms-agenda: una fecha (o rango) y un lugar. */
export const agendaSchema = z.object({
  idAgenda: z.number(),
  espacioId: z.number().nullish(),
  nombreEspacio: z.string().nullable(),
  fechaInicio: z.iso.date(),
  fechaFin: z.iso.date().nullable(),
  horaInicio: z.string(),
  horaFin: z.string(),
})

/**
 * EventoResponseDTO de ms-eventos, con lo que usa el front. `agendas` es null cuando ms-eventos no
 * pudo consultar a ms-agenda; una lista vacia significa que el evento no tiene programaciones.
 */
export const eventoSchema = z.object({
  idEvento: z.number(),
  categoriaId: z.number().nullish(),
  organizadorId: z.number().nullish(),
  ciclo: z.string().nullish(),
  porcentajeAsistenciaMinimo: z.number().nullish(),
  titulo: z.string(),
  descripcion: z.string().nullable(),
  cupoMaximo: z.number().nullable(),
  esAlAireLibre: z.boolean().nullable(),
  estado: z.enum(ESTADOS_EVENTO),
  agendas: z.array(agendaSchema).nullable(),
})

export type Agenda = z.infer<typeof agendaSchema>
export type Evento = z.infer<typeof eventoSchema>
