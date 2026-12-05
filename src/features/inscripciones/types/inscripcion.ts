import { z } from 'zod'

export const ESTADOS_INSCRIPCION = [
  'INSCRITO',
  'EN_LISTA_ESPERA',
  'PENDIENTE',
  'RECHAZADO',
  'CANCELADO',
] as const

export type EstadoInscripcion = (typeof ESTADOS_INSCRIPCION)[number]

/** InscripcionDto de ms-inscripciones. */
export const inscripcionSchema = z.object({
  id: z.number(),
  eventoId: z.number(),
  estudianteId: z.number(),
  fechaInscripcion: z.string().nullable(),
  estado: z.enum(ESTADOS_INSCRIPCION),
})

export type Inscripcion = z.infer<typeof inscripcionSchema>
