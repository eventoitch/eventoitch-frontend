import type { EstadoEvento } from '../types/evento'

/** Estados que el publico debe notar; PROGRAMADO y MANTENIDO no llevan aviso. */
export const AVISOS: Partial<Record<EstadoEvento, string>> = {
  EN_RIESGO: 'Por confirmar por clima',
  REPROGRAMADO: 'Reprogramado',
  CAMBIO_UBICACION: 'Cambió de lugar',
}
