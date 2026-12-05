import type { Agenda, EstadoEvento, Evento } from '../types/evento'

/** Evento del catalogo con su programacion mas proxima (null si no se pudo consultar la agenda). */
export interface EventoCatalogo {
  evento: Evento
  proxima: Agenda | null
}

export interface FiltrosCatalogo {
  texto: string
  /** AAAA-MM-DD, o vacio para no filtrar. */
  fecha: string
}

const ESTADOS_CERRADOS: readonly EstadoEvento[] = ['CANCELADO', 'FINALIZADO']

/** Ultimo dia de una programacion: las de un solo dia no traen fechaFin. */
const terminaEl = (agenda: Agenda) => agenda.fechaFin ?? agenda.fechaInicio

const momento = (agenda: Agenda) => `${agenda.fechaInicio}T${agenda.horaInicio}`

/**
 * Catalogo publico: eventos presentes y futuros (no cancelados ni finalizados, con alguna
 * programacion que no haya terminado), ordenados por su programacion mas proxima. Los eventos cuya
 * agenda no se pudo consultar se conservan al final, porque no se sabe si ya pasaron.
 * Las fechas se comparan como texto AAAA-MM-DD.
 */
export function armarCatalogo(eventos: Evento[], hoy: string): EventoCatalogo[] {
  const catalogo: EventoCatalogo[] = []
  for (const evento of eventos) {
    if (ESTADOS_CERRADOS.includes(evento.estado)) continue
    if (evento.agendas === null) {
      catalogo.push({ evento, proxima: null })
      continue
    }
    const proxima = proximaProgramacion(evento.agendas, hoy)
    if (proxima) catalogo.push({ evento, proxima })
  }
  return catalogo.sort(compararPorFecha)
}

function proximaProgramacion(agendas: Agenda[], hoy: string): Agenda | null {
  const vigentes = agendas.filter((agenda) => terminaEl(agenda) >= hoy)
  vigentes.sort((a, b) => momento(a).localeCompare(momento(b)))
  return vigentes[0] ?? null
}

function compararPorFecha(a: EventoCatalogo, b: EventoCatalogo) {
  if (a.proxima && b.proxima) return momento(a.proxima).localeCompare(momento(b.proxima))
  if (a.proxima) return -1
  if (b.proxima) return 1
  return a.evento.titulo.localeCompare(b.evento.titulo)
}

/** Minusculas y sin acentos, para buscar "programacion" y encontrar "Programación". */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/** Busca por titulo, descripcion o lugar, y deja los eventos que ocurren en la fecha elegida. */
export function filtrarCatalogo(catalogo: EventoCatalogo[], filtros: FiltrosCatalogo) {
  const texto = normalizar(filtros.texto)
  return catalogo.filter(
    ({ evento }) =>
      (!texto || normalizar(textoBuscable(evento)).includes(texto)) &&
      (!filtros.fecha || ocurreEl(evento, filtros.fecha)),
  )
}

const textoBuscable = (evento: Evento) =>
  [evento.titulo, evento.descripcion, ...(evento.agendas ?? []).map((a) => a.nombreEspacio)]
    .filter(Boolean)
    .join(' ')

const ocurreEl = (evento: Evento, fecha: string) =>
  (evento.agendas ?? []).some((agenda) => agenda.fechaInicio <= fecha && fecha <= terminaEl(agenda))

/** Fecha de hoy en la zona del navegador, como AAAA-MM-DD. */
export function hoyLocal(ahora = new Date()) {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}
