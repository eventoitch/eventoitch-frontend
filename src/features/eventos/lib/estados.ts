import type { EstadoEvento } from '../types/evento'

const NOMBRES: Record<EstadoEvento, string> = {
  PROGRAMADO: 'Programado',
  EN_RIESGO: 'En riesgo',
  MANTENIDO: 'Mantenido',
  REPROGRAMADO: 'Reprogramado',
  CAMBIO_UBICACION: 'Cambio de lugar',
  CANCELADO: 'Cancelado',
  FINALIZADO: 'Finalizado',
}

export const nombreEstado = (estado: EstadoEvento) => NOMBRES[estado]

/** ms-eventos no permite cambiar un evento cancelado o finalizado. */
export const modificable = (evento: { estado: EstadoEvento }) =>
  evento.estado !== 'CANCELADO' && evento.estado !== 'FINALIZADO'
