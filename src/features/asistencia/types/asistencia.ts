import { z } from 'zod'

/** DTO de ms-asistencia, con lo que usa el front. */
const avance = {
  diasAsistidos: z.number(),
  diasDelEvento: z.number(),
  porcentaje: z.number(),
  porcentajeMinimo: z.number(),
  cumple: z.boolean(),
  definitivo: z.boolean(),
}

const metodo = z.enum(['QR', 'MANUAL'])

export const inscritoSchema = z.object({
  ...avance,
  id: z.number(),
  estudianteId: z.number(),
  registros: z.array(z.object({ fecha: z.iso.date(), metodo: metodo.nullish() })),
})

export const eventoEstudianteSchema = z.object({
  ...avance,
  inscripcionId: z.number(),
  eventoId: z.number(),
  titulo: z.string(),
  dias: z.array(
    z.object({ fecha: z.iso.date(), situacion: z.enum(['PRESENTE', 'FALTA', 'PENDIENTE']) }),
  ),
})

export const registroSchema = z.object({
  idAsistencia: z.number(),
  estudianteId: z.number(),
  fecha: z.iso.date(),
  metodoValidacion: metodo.nullish(),
  asistio: z.boolean().nullish(),
})

export type Avance = Pick<z.infer<typeof inscritoSchema>, keyof typeof avance>
export type Inscrito = z.infer<typeof inscritoSchema>
export type EventoEstudiante = z.infer<typeof eventoEstudianteSchema>
export type Registro = z.infer<typeof registroSchema>
