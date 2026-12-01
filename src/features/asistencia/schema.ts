import { z } from 'zod'
import { enteroPositivoOpcional, fechaOpcional } from '../schemaComun'

/**
 * AsistenciaRequestDTO: la inscripcion se identifica con inscripcionId o con eventoId y
 * estudianteId; el QR requiere codigoHash. La fecha es opcional (AAAA-MM-DD) y el servidor solo
 * acepta el dia en curso segun su reloj, por eso aqui no se compara con la fecha del navegador.
 */
export const registroAsistenciaSchema = z
  .object({
    inscripcionId: enteroPositivoOpcional,
    eventoId: enteroPositivoOpcional,
    estudianteId: enteroPositivoOpcional,
    metodoValidacion: z.enum(['MANUAL', 'QR']),
    codigoHash: z.string().trim(),
    fecha: fechaOpcional,
  })
  .superRefine((v, ctx) => {
    if (!v.inscripcionId && !(v.eventoId && v.estudianteId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['inscripcionId'],
        message: 'Escribe la inscripción, o bien el evento y el estudiante',
      })
    }
    if (v.metodoValidacion === 'QR' && !v.codigoHash) {
      ctx.addIssue({ code: 'custom', path: ['codigoHash'], message: 'Escribe el código del QR' })
    }
  })
  .transform(({ inscripcionId, eventoId, estudianteId, codigoHash, ...resto }) => ({
    ...resto,
    ...(inscripcionId ? { inscripcionId } : { eventoId, estudianteId }),
    ...(resto.metodoValidacion === 'QR' && { codigoHash }),
  }))

export type RegistroAsistencia = z.output<typeof registroAsistenciaSchema>
