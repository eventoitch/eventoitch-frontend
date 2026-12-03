import { z } from 'zod'
import { anioDeFecha, cicloDe } from './ciclos'
import {
  enteroPositivo,
  enteroPositivoOpcional,
  fecha,
  fechaOpcional,
  horaTexto,
} from '../schemaComun'

type Rango = {
  fechaInicio: string
  fechaFin?: string
  horaInicio: string
  horaFin: string
}

/** Mismas reglas de rango que el servidor. Que la fecha no sea pasada lo decide su reloj. */
export function validarRango(
  v: Rango,
  ctx: z.core.$RefinementCtx,
  campos = { fechaFin: 'fechaFin', horaFin: 'horaFin' },
) {
  if (v.fechaFin && v.fechaFin < v.fechaInicio) {
    ctx.addIssue({
      code: 'custom',
      path: [campos.fechaFin],
      message: 'La fecha final no puede ser antes de la inicial',
    })
  }
  if (v.horaFin <= v.horaInicio) {
    ctx.addIssue({
      code: 'custom',
      path: [campos.horaFin],
      message: 'La hora final debe ser después de la inicial',
    })
  }
}

export const programacionSchema = z
  .object({
    espacioId: enteroPositivo,
    fechaInicio: fecha,
    fechaFin: fechaOpcional,
    horaInicio: horaTexto,
    horaFin: horaTexto,
  })
  .superRefine((v, ctx) => validarRango(v, ctx))

const porcentaje = enteroPositivoOpcional.refine(
  (v) => v === undefined || v <= 100,
  'Debe estar entre 1 y 100',
)

const descripcion = z.string().trim().max(1000, 'Máximo 1000 caracteres')

const datosEvento = {
  titulo: z.string().trim().min(1, 'Escribe el título').max(255, 'Máximo 255 caracteres'),
  categoriaId: enteroPositivo,
  cupoMaximo: enteroPositivo,
  porcentajeAsistenciaMinimo: porcentaje,
}

const MENSAJE_CICLO = 'Usa AAAA-1 o AAAA-2, por ejemplo 2027-1'

/** El ciclo se arma con el periodo elegido y el año de la primera fecha de inicio. */
export const eventoNuevoSchema = z
  .object({
    ...datosEvento,
    descripcion: descripcion.transform((v) => v || undefined),
    periodo: z.enum(['1', '2'], 'Elige el ciclo'),
    organizadorId: enteroPositivo,
    esAlAireLibre: z.boolean(),
    programaciones: z.array(programacionSchema).min(1, 'Agrega al menos una programación'),
  })
  .transform(({ periodo, ...datos }) => ({
    ...datos,
    ciclo: cicloDe(anioDeFecha(datos.programaciones[0].fechaInicio)!, periodo),
  }))

/** En la edicion la descripcion vacia si se envia, para poder borrarla. */
export const eventoEdicionSchema = z.object({
  ...datosEvento,
  descripcion,
  // Los eventos anteriores no tienen ciclo: se puede dejar vacio y no cambia.
  ciclo: z
    .string()
    .trim()
    .regex(/^(\d{4}-[12])?$/, MENSAJE_CICLO)
    .transform((v) => v || undefined),
})

export const ACCIONES = ['MANTENER', 'CAMBIAR_UBICACION', 'REPROGRAMAR', 'CANCELAR'] as const

/** Solo se envian los campos que usa cada accion. */
export const decisionSchema = z
  .object({
    accion: z.enum(ACCIONES),
    agendaId: enteroPositivoOpcional,
    nuevoEspacioId: enteroPositivoOpcional,
    nuevaFechaInicio: fechaOpcional,
    nuevaFechaFin: fechaOpcional,
    nuevaHoraInicio: z.union([z.literal(''), horaTexto]),
    nuevaHoraFin: z.union([z.literal(''), horaTexto]),
    motivo: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    const falta = (campo: string) =>
      ctx.addIssue({ code: 'custom', path: [campo], message: 'Campo obligatorio' })
    if (v.accion === 'CAMBIAR_UBICACION' && !v.nuevoEspacioId) falta('nuevoEspacioId')
    if (v.accion !== 'REPROGRAMAR') return
    if (!v.nuevaFechaInicio) falta('nuevaFechaInicio')
    if (!v.nuevaHoraInicio) falta('nuevaHoraInicio')
    if (!v.nuevaHoraFin) falta('nuevaHoraFin')
    if (v.nuevaFechaInicio && v.nuevaHoraInicio && v.nuevaHoraFin) {
      validarRango(
        {
          fechaInicio: v.nuevaFechaInicio,
          fechaFin: v.nuevaFechaFin,
          horaInicio: v.nuevaHoraInicio,
          horaFin: v.nuevaHoraFin,
        },
        ctx,
        { fechaFin: 'nuevaFechaFin', horaFin: 'nuevaHoraFin' },
      )
    }
  })
  .transform((v) => ({
    accion: v.accion,
    agendaId: v.accion === 'MANTENER' ? undefined : v.agendaId,
    motivo: v.motivo || undefined,
    ...(v.accion === 'CAMBIAR_UBICACION' && { nuevoEspacioId: v.nuevoEspacioId }),
    ...(v.accion === 'REPROGRAMAR' && {
      nuevaFechaInicio: v.nuevaFechaInicio,
      nuevaFechaFin: v.nuevaFechaFin,
      nuevaHoraInicio: v.nuevaHoraInicio,
      nuevaHoraFin: v.nuevaHoraFin,
    }),
  }))

export type Programacion = z.output<typeof programacionSchema>
export type EventoNuevo = z.output<typeof eventoNuevoSchema>
export type EventoEdicion = z.output<typeof eventoEdicionSchema>
export type Decision = z.output<typeof decisionSchema>
