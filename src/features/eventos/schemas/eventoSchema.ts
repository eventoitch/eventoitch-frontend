import { z } from 'zod'
import { textoRequerido } from '@/shared/lib/formularios'
import { cicloDeFecha } from '../lib/ciclos'

/** Los inputs entregan texto: estas piezas validan y convierten al tipo que espera la API. */
const entero = z
  .string()
  .trim()
  .regex(/^[1-9]\d*$/, 'Escribe un número entero mayor a 0.')
  .transform(Number)

const enteroOpcional = z
  .string()
  .trim()
  .regex(/^([1-9]\d*)?$/, 'Escribe un número entero mayor a 0.')
  .transform((v) => (v ? Number(v) : undefined))

const fecha = z.iso.date('Elige una fecha.')
const fechaOpcional = z.union([z.literal(''), fecha]).transform((v) => v || undefined)
const hora = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Escribe una hora.')

const porcentaje = enteroOpcional.refine((v) => v === undefined || v <= 100, 'Entre 1 y 100.')

interface Rango {
  fechaInicio?: string
  fechaFin?: string
  horaInicio: string
  horaFin: string
}

/** Mismas reglas de rango que el servidor; que la fecha no sea pasada lo decide su reloj. */
function validarRango(v: Rango, ctx: z.core.$RefinementCtx) {
  if (v.fechaFin && v.fechaInicio && v.fechaFin < v.fechaInicio) {
    ctx.addIssue({ code: 'custom', path: ['fechaFin'], message: 'No puede ser antes del inicio.' })
  }
  if (v.horaInicio && v.horaFin && v.horaFin <= v.horaInicio) {
    ctx.addIssue({ code: 'custom', path: ['horaFin'], message: 'Debe ser después del inicio.' })
  }
}

const camposProgramacion = {
  espacioId: entero,
  fechaInicio: fecha,
  fechaFin: fechaOpcional,
  horaInicio: hora,
  horaFin: hora,
}

export const programacionSchema = z.object(camposProgramacion).superRefine(validarRango)

const datosEvento = {
  titulo: textoRequerido(255),
  categoriaId: entero,
  cupoMaximo: entero,
  porcentajeAsistenciaMinimo: porcentaje,
}

const descripcion = z.string().trim().max(1000, 'Usa máximo 1000 caracteres.')

/** Alta con su primera programacion. El ciclo sale de la fecha de inicio. */
export const eventoNuevoSchema = z
  .object({
    ...datosEvento,
    descripcion: descripcion.transform((v) => v || undefined),
    esAlAireLibre: z.boolean(),
    organizadorId: enteroOpcional,
    ...camposProgramacion,
  })
  .superRefine(validarRango)
  .transform(({ espacioId, fechaInicio, fechaFin, horaInicio, horaFin, ...evento }) => ({
    ...evento,
    ciclo: cicloDeFecha(fechaInicio),
    programaciones: [{ espacioId, fechaInicio, fechaFin, horaInicio, horaFin }],
  }))

/** En la edicion la descripcion vacia si se envia, para poder borrarla. */
export const eventoEdicionSchema = z.object({ ...datosEvento, descripcion })

export const reprogramacionSchema = z
  .object({
    fechaInicio: fecha,
    fechaFin: fechaOpcional,
    horaInicio: hora,
    horaFin: hora,
    motivo: z.string().trim(),
  })
  .superRefine(validarRango)

export const ubicacionSchema = z.object({ espacioId: entero, motivo: z.string().trim() })

export type Programacion = z.output<typeof programacionSchema>
export type EventoNuevo = z.output<typeof eventoNuevoSchema>
export type EventoEdicion = z.output<typeof eventoEdicionSchema>

export type Decision =
  | { accion: 'MANTENER' | 'CANCELAR'; agendaId?: number; motivo?: string }
  | { accion: 'CAMBIAR_UBICACION'; agendaId?: number; nuevoEspacioId: number; motivo?: string }
  | {
      accion: 'REPROGRAMAR'
      agendaId?: number
      nuevaFechaInicio: string
      nuevaFechaFin?: string
      nuevaHoraInicio: string
      nuevaHoraFin: string
      motivo?: string
    }
