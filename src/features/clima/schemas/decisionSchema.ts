import { z } from 'zod'
import type { DecisionEvento } from '@/features/eventos'

export const decisionSchema = z
  .object({
    accion: z.enum(['MANTENER', 'REPROGRAMAR', 'CAMBIAR_UBICACION', 'CANCELAR']),
    fecha: z.string(),
    horaInicio: z.string(),
    horaFin: z.string(),
    motivo: z.string().trim(),
  })
  .superRefine((datos, ctx) => {
    if (datos.accion !== 'REPROGRAMAR') return
    const falta = (campo: 'fecha' | 'horaInicio' | 'horaFin', mensaje: string) =>
      ctx.addIssue({ code: 'custom', path: [campo], message: mensaje })
    if (!datos.fecha) falta('fecha', 'Elige la nueva fecha.')
    if (!datos.horaInicio) falta('horaInicio', 'Indica la hora de inicio.')
    if (!datos.horaFin) falta('horaFin', 'Indica la hora de fin.')
    else if (datos.horaInicio && datos.horaFin <= datos.horaInicio) {
      falta('horaFin', 'Debe ser posterior a la hora de inicio.')
    }
  })

export type DecisionForm = z.infer<typeof decisionSchema>

/** Cuerpo para ms-eventos: siempre sobre la programacion de la tarjeta; sin campos vacios. */
export function aDecision(datos: DecisionForm, agendaId: number): DecisionEvento {
  const reprogramar =
    datos.accion === 'REPROGRAMAR'
      ? {
          nuevaFechaInicio: datos.fecha,
          nuevaHoraInicio: datos.horaInicio,
          nuevaHoraFin: datos.horaFin,
        }
      : {}
  return {
    accion: datos.accion,
    agendaId,
    ...reprogramar,
    ...(datos.motivo && { motivo: datos.motivo }),
  }
}
