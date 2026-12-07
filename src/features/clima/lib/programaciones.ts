import { eventoAbierto, hoyLocal, type Agenda, type Evento } from '@/features/eventos'

/** Dias de pronostico de ms-clima (clima.proveedor.dias-pronostico), contando hoy. */
export const DIAS_PRONOSTICO = 16

/** Un horario de un evento al aire libre; `fecha` es el dia a consultar (hoy si ya va en curso). */
export interface Programacion {
  evento: Evento
  agenda: Agenda
  fecha: string
}

const sumarDias = (iso: string, dias: number) => {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return hoyLocal(new Date(anio, mes - 1, dia + dias))
}

/**
 * Programaciones vigentes de eventos al aire libre, ordenadas por fecha. Las que caen dentro del
 * pronostico se pueden consultar; de las demas solo se cuenta cuantas hay.
 */
export function programacionesAlAireLibre(eventos: Evento[], hoy: string) {
  const limite = sumarDias(hoy, DIAS_PRONOSTICO - 1)
  const vigentes = eventos
    .filter((evento) => evento.esAlAireLibre && eventoAbierto(evento, hoy))
    .flatMap((evento) =>
      (evento.agendas ?? [])
        .filter((agenda) => (agenda.fechaFin ?? agenda.fechaInicio) >= hoy)
        .map((agenda) => ({
          evento,
          agenda,
          fecha: agenda.fechaInicio < hoy ? hoy : agenda.fechaInicio,
        })),
    )
    .sort(
      (a, b) =>
        a.fecha.localeCompare(b.fecha) || a.agenda.horaInicio.localeCompare(b.agenda.horaInicio),
    )
  return {
    conPronostico: vigentes.filter((programacion) => programacion.fecha <= limite),
    despues: vigentes.filter((programacion) => programacion.fecha > limite).length,
    limite,
  }
}
