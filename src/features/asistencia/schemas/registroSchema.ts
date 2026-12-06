import { z } from 'zod'

/**
 * AsistenciaRequestDTO para el dia en curso (la fecha la pone el servidor). El QR requiere su codigo.
 */
export const registroSchema = z
  .object({
    estudianteId: z
      .string()
      .trim()
      .regex(/^[1-9]\d*$/, 'Escribe el id del estudiante.')
      .transform(Number),
    metodoValidacion: z.enum(['MANUAL', 'QR']),
    codigoHash: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    if (v.metodoValidacion === 'QR' && !v.codigoHash) {
      ctx.addIssue({ code: 'custom', path: ['codigoHash'], message: 'Escribe el código del QR.' })
    }
  })

export type RegistroAsistencia =
  | { inscripcionId: number; metodoValidacion: 'MANUAL' }
  | {
      eventoId: number
      estudianteId: number
      metodoValidacion: 'MANUAL' | 'QR'
      codigoHash?: string
    }
