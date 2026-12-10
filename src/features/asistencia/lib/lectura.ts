import type { ConsultaCodigo } from '@/features/qr'
import type { Inscrito } from '../types/asistencia'

/** Que hacer con un QR leido en la entrada de un evento. */
export type Lectura =
  | { tipo: 'registrar'; inscripcionId: number; estudianteId: number }
  | { tipo: 'ya-registrado'; estudianteId: number }
  | { tipo: 'codigo-usado'; estudianteId: number }
  | { tipo: 'otro-evento' }

/**
 * Decide la lectura antes de pedir la asistencia: el codigo debe ser de un inscrito de este evento, y no se
 * gasta en quien ya entro hoy. Un codigo usado no vuelve a servir (ms-qr lo acepta una vez por evento).
 */
export function clasificarLectura(
  consulta: ConsultaCodigo,
  inscritos: Inscrito[],
  hoy: string,
): Lectura {
  const inscrito = inscritos.find((i) => i.id === consulta.inscripcionId)
  if (!inscrito) return { tipo: 'otro-evento' }
  const { estudianteId } = inscrito
  if (inscrito.registros.some((r) => r.fecha === hoy))
    return { tipo: 'ya-registrado', estudianteId }
  if (consulta.fechaUso) return { tipo: 'codigo-usado', estudianteId }
  return { tipo: 'registrar', inscripcionId: inscrito.id, estudianteId }
}
