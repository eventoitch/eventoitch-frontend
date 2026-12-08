import type { Agenda, EstadoEvento, Evento } from '../types/evento'

/** Evento del catalogo con su programacion mas proxima (null si no se pudo consultar la agenda). */
export interface EventoCatalogo {
  evento: Evento
  proxima: Agenda | null
}

/** Atajos de fecha: hoy, los proximos 7 dias o lo que resta del mes. */
export type Periodo = 'todos' | 'hoy' | 'semana' | 'mes'

export interface FiltrosCatalogo {
  texto: string
  periodo: Periodo
  /** AAAA-MM-DD elegida en el calendario; si hay, tiene prioridad sobre el periodo. */
  fecha: string
  soloAireLibre: boolean
  /** 0 es cualquier categoria. */
  categoria: number
}

export const SIN_FILTROS: FiltrosCatalogo = {
  texto: '',
  periodo: 'todos',
  fecha: '',
  soloAireLibre: false,
  categoria: 0,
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

/** Proxima programacion de un evento (la mas cercana que no ha terminado), o null. */
export const proximaDe = (evento: Evento, hoy: string) =>
  evento.agendas ? proximaProgramacion(evento.agendas, hoy) : null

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

/**
 * El evento recibe inscripciones: no esta cancelado ni finalizado y le queda alguna fecha. Si la agenda
 * no se pudo consultar (null) no se sabe, y decide ms-inscripciones, que valida las fechas.
 */
export function eventoAbierto(evento: Evento, hoy: string) {
  if (ESTADOS_CERRADOS.includes(evento.estado)) return false
  return evento.agendas === null || evento.agendas.some((agenda) => terminaEl(agenda) >= hoy)
}

/** Minusculas y sin acentos, para buscar "programacion" y encontrar "Programación". */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/**
 * Busca por titulo, descripcion o lugar; deja los eventos que ocurren en el rango de fechas elegido
 * y, si se pide, solo los que son al aire libre.
 */
export function filtrarCatalogo(catalogo: EventoCatalogo[], filtros: FiltrosCatalogo, hoy: string) {
  const texto = normalizar(filtros.texto)
  const rango = rangoDe(filtros, hoy)
  return catalogo.filter(
    ({ evento }) =>
      (!texto || normalizar(textoBuscable(evento)).includes(texto)) &&
      (!rango || ocurreEntre(evento, rango)) &&
      (!filtros.soloAireLibre || evento.esAlAireLibre === true) &&
      (!filtros.categoria || evento.categoriaId === filtros.categoria),
  )
}

export const hayFiltros = (filtros: FiltrosCatalogo) =>
  filtros.texto.trim() !== '' ||
  filtros.periodo !== 'todos' ||
  filtros.fecha !== '' ||
  filtros.soloAireLibre ||
  filtros.categoria !== 0

interface Rango {
  desde: string
  hasta: string
}

function rangoDe({ periodo, fecha }: FiltrosCatalogo, hoy: string): Rango | null {
  if (fecha) return { desde: fecha, hasta: fecha }
  switch (periodo) {
    case 'hoy':
      return { desde: hoy, hasta: hoy }
    case 'semana':
      return { desde: hoy, hasta: sumarDias(hoy, 6) }
    case 'mes':
      return { desde: hoy, hasta: finDeMes(hoy) }
    case 'todos':
      return null
  }
}

const textoBuscable = (evento: Evento) =>
  [evento.titulo, evento.descripcion, ...(evento.agendas ?? []).map((a) => a.nombreEspacio)]
    .filter(Boolean)
    .join(' ')

const ocurreEntre = (evento: Evento, { desde, hasta }: Rango) =>
  (evento.agendas ?? []).some((agenda) => agenda.fechaInicio <= hasta && desde <= terminaEl(agenda))

/** Las fechas AAAA-MM-DD se operan en UTC para no depender de la zona ni del horario de verano. */
const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`)
const aIso = (fecha: Date) => fecha.toISOString().slice(0, 10)

function sumarDias(iso: string, dias: number) {
  const fecha = aFecha(iso)
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return aIso(fecha)
}

function finDeMes(iso: string) {
  const fecha = aFecha(iso)
  return aIso(new Date(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, 0)))
}

/** "Hoy", "Mañana" o "En curso" para destacar lo inmediato; null para lo demas. */
export function etiquetaTemporal(agenda: Agenda, hoy: string) {
  if (agenda.fechaInicio === hoy) return 'Hoy'
  if (agenda.fechaInicio < hoy && hoy <= terminaEl(agenda)) return 'En curso'
  if (agenda.fechaInicio === sumarDias(hoy, 1)) return 'Mañana'
  return null
}

export interface GrupoMes {
  clave: string
  titulo: string
  items: EventoCatalogo[]
}

const MES_ANIO = new Intl.DateTimeFormat('es-MX', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * Agrupa el catalogo (ya ordenado) por mes. Un evento en curso cuenta en el mes de hoy; los que no
 * tienen fecha van al final en su propio grupo.
 */
export function agruparPorMes(catalogo: EventoCatalogo[], hoy: string): GrupoMes[] {
  const grupos = new Map<string, GrupoMes>()
  for (const item of catalogo) {
    const fecha = item.proxima && (item.proxima.fechaInicio < hoy ? hoy : item.proxima.fechaInicio)
    const clave = fecha ? fecha.slice(0, 7) : 'sin-fecha'
    if (!grupos.has(clave)) {
      const titulo = fecha ? MES_ANIO.format(aFecha(fecha)) : 'Fecha por confirmar'
      grupos.set(clave, { clave, titulo, items: [] })
    }
    grupos.get(clave)!.items.push(item)
  }
  return [...grupos.values()]
}

/** Fecha de hoy en la zona del navegador, como AAAA-MM-DD. */
export function hoyLocal(ahora = new Date()) {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}

/** Eventos vigentes que ocurren ese dia, con las programaciones que lo cubren. */
export const eventosDelDia = (eventos: Evento[], dia: string) =>
  eventos
    .filter((evento) => !ESTADOS_CERRADOS.includes(evento.estado))
    .map((evento) => ({
      evento,
      agendas: (evento.agendas ?? []).filter((a) => a.fechaInicio <= dia && dia <= terminaEl(a)),
    }))
    .filter(({ agendas }) => agendas.length > 0)
