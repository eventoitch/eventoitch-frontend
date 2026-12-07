import type { Evento } from '@/features/eventos'
import type { Constancia, Plantilla } from '../types/constancia'

/** Inscripcion minima que hace falta para saber si se puede pedir constancia. */
interface InscripcionBase {
  eventoId: number
  estado: string
}

export const TIPOS: Record<Plantilla, string> = {
  PARTICIPACION: 'Constancia de participación',
  PONENTE: 'Constancia de ponente',
  RECONOCIMIENTO: 'Reconocimiento',
}

/**
 * Eventos finalizados en los que el usuario quedo inscrito y aun no tiene constancia: los que puede
 * pedir. Si cumple la asistencia lo decide ms-constancias al pedirla; aqui no se calcula.
 */
export function eventosParaSolicitar(
  inscripciones: InscripcionBase[],
  eventos: Evento[],
  constancias: Constancia[],
): Evento[] {
  const conConstancia = new Set(constancias.map((c) => c.eventoId))
  const inscrito = new Set(
    inscripciones.filter((i) => i.estado === 'INSCRITO').map((i) => i.eventoId),
  )
  return eventos
    .filter(
      (e) =>
        e.estado === 'FINALIZADO' && inscrito.has(e.idEvento) && !conConstancia.has(e.idEvento),
    )
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'))
}

const FECHA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

/** "16 de noviembre de 2026"; null si el servicio no mando la fecha. */
export function fechaEmision(valor: string | null) {
  if (!valor) return null
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? valor : FECHA.format(fecha)
}

/** "66.7 %" con un decimal como mucho. */
export const porcentaje = (valor: number) =>
  `${new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 }).format(valor)} %`
