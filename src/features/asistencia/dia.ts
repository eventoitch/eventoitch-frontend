import { estadoVisible } from '../eventos/vencimiento'
import type { Evento, ProgramacionEvento } from '../eventos/api'

/** Dia en curso en formato AAAA-MM-DD (hora local del navegador). */
export const hoyISO = (ahora = new Date()) => {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}

/** La programacion cubre el dia si fechaInicio <= dia <= fechaFin (o solo fechaInicio). */
export const cubreDia = (p: ProgramacionEvento, dia: string) =>
  p.fechaInicio <= dia && dia <= (p.fechaFin ?? p.fechaInicio)

/** Eventos vigentes que se realizan hoy, y los que empiezan despues de hoy. */
export function clasificarEventos(eventos: Evento[], hoy: string, ahora = new Date()) {
  const vigentes = eventos.filter((e) => {
    const estado = estadoVisible(e, ahora)
    return estado !== 'CANCELADO' && estado !== 'FINALIZADO'
  })
  const hoyEv = vigentes.filter((e) => (e.agendas ?? []).some((p) => cubreDia(p, hoy)))
  const proximos = vigentes.filter(
    (e) => !hoyEv.includes(e) && (e.agendas ?? []).some((p) => p.fechaInicio > hoy),
  )
  return { hoyEv, proximos }
}
