import type { EstadoInscripcion, Inscripcion } from '../types/inscripcion'

/** Filtro de la tabla del organizador: un estado o todos. */
export type FiltroEstado = EstadoInscripcion | 'TODOS'

/** Cuantas inscripciones hay en cada estado. */
export function contarPorEstado(inscripciones: Inscripcion[]) {
  const conteo: Partial<Record<EstadoInscripcion, number>> = {}
  for (const { estado } of inscripciones) conteo[estado] = (conteo[estado] ?? 0) + 1
  return conteo
}

export function filtrarPorEstado(inscripciones: Inscripcion[], filtro: FiltroEstado) {
  return filtro === 'TODOS' ? inscripciones : inscripciones.filter((i) => i.estado === filtro)
}

const FECHA_HORA = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** "16 nov 2026, 10:30" a partir del LocalDateTime del servicio; "Sin fecha" si no trae. */
export function fechaInscripcion(valor: string | null) {
  if (!valor) return 'Sin fecha'
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? valor : FECHA_HORA.format(fecha)
}
