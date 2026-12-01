import { z } from 'zod'
import { validarRango } from '../eventos/schema'
import { enteroPositivo, fecha, fechaOpcional, horaTexto } from '../schemaComun'

export const reservaSchema = z
  .object({
    eventoId: enteroPositivo,
    tituloEvento: z
      .string()
      .trim()
      .max(255, 'Máximo 255 caracteres')
      .transform((v) => v || undefined),
    espacioId: enteroPositivo,
    fechaInicio: fecha,
    fechaFin: fechaOpcional,
    horaInicio: horaTexto,
    horaFin: horaTexto,
  })
  .superRefine((v, ctx) => validarRango(v, ctx))

/** El servicio no valida el titulo en esta ruta: se exige aqui para no dejarlo vacio. */
export const tituloSchema = z.object({
  titulo: z.string().trim().min(1, 'Escribe el título').max(255, 'Máximo 255 caracteres'),
})

export type Reserva = z.output<typeof reservaSchema>
