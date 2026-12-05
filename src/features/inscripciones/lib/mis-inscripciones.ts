import { eventoAbierto, proximaDe, type Agenda, type Evento } from '@/features/eventos'
import type { Inscripcion } from '../types/inscripcion'

export interface FilaInscripcion {
  inscripcion: Inscripcion
  /** null si el evento ya no esta en el catalogo (dado de baja). */
  evento: Evento | null
  proxima: Agenda | null
  /** Por que va al historial; null si es una inscripcion proxima. */
  motivo: string | null
}

const VIGENTES = ['INSCRITO', 'EN_LISTA_ESPERA', 'PENDIENTE']

/**
 * Separa las inscripciones del usuario en proximas (vigentes en eventos que no han terminado) e
 * historial (canceladas, rechazadas, de eventos que ya pasaron o que ya no existen). Las proximas van
 * por fecha; el historial, de la mas reciente a la mas antigua.
 */
export function clasificarInscripciones(
  inscripciones: Inscripcion[],
  eventos: Evento[],
  hoy: string,
) {
  const porId = new Map(eventos.map((evento) => [evento.idEvento, evento]))
  const filas = inscripciones.map((inscripcion): FilaInscripcion => {
    const evento = porId.get(inscripcion.eventoId) ?? null
    return {
      inscripcion,
      evento,
      proxima: evento && proximaDe(evento, hoy),
      motivo: motivoHistorial(inscripcion, evento, hoy),
    }
  })
  const momento = (fila: FilaInscripcion) =>
    fila.proxima ? `${fila.proxima.fechaInicio}T${fila.proxima.horaInicio}` : '9999'
  return {
    proximas: filas.filter((f) => !f.motivo).sort((a, b) => momento(a).localeCompare(momento(b))),
    historial: filas
      .filter((f) => f.motivo)
      .sort((a, b) =>
        (b.inscripcion.fechaInscripcion ?? '').localeCompare(a.inscripcion.fechaInscripcion ?? ''),
      ),
  }
}

function motivoHistorial(inscripcion: Inscripcion, evento: Evento | null, hoy: string) {
  if (!VIGENTES.includes(inscripcion.estado)) return inscripcion.estado
  if (!evento) return 'Evento no disponible'
  if (evento.estado === 'CANCELADO') return 'Evento cancelado'
  if (!eventoAbierto(evento, hoy)) return 'Terminado'
  return null
}
