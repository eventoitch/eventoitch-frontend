import { http } from '../../api/http'
import type { Reserva } from './schema'

/**
 * Rutas de AgendaController. El servicio aun no usa el estandar /api/v1/agendas, por eso se
 * reemplaza la base de http. Para migrar de prefijo solo se edita este archivo.
 */
const SERVICIO = { baseURL: import.meta.env.VITE_API_URL ?? '' }
const RAIZ = '/api/agenda'

export const RUTAS_AGENDA = {
  porEvento: (eventoId: number) => `${RAIZ}/evento/${eventoId}`,
  reservar: `${RAIZ}/reservar`,
  titulo: (eventoId: number) => `${RAIZ}/evento/${eventoId}/titulo`,
  una: (idAgenda: number) => `${RAIZ}/${idAgenda}`,
}

/*
 * PENDIENTE: agenda de una persona. AgendaController no tiene una ruta por persona y
 * GET /api/agenda/buscar no filtra por usuario, estudiante ni organizador.
 */

export interface Agenda {
  idAgenda: number
  eventoId: number
  tituloEvento: string | null
  espacioId: number
  nombreEspacio: string | null
  fechaInicio: string
  fechaFin: string | null
  horaInicio: string
  horaFin: string
  estatus?: number
}

export const obtenerAgenda = async (idAgenda: number) =>
  (await http.get<Agenda>(RUTAS_AGENDA.una(idAgenda), SERVICIO)).data

export const agendaDeEvento = async (eventoId: number) =>
  (await http.get<Agenda[]>(RUTAS_AGENDA.porEvento(eventoId), SERVICIO)).data

export const reservar = async (datos: Reserva) =>
  (await http.post<Agenda>(RUTAS_AGENDA.reservar, datos, SERVICIO)).data

export const cambiarTitulo = async (eventoId: number, titulo: string) => {
  await http.put(RUTAS_AGENDA.titulo(eventoId), { titulo }, SERVICIO)
}

export const eliminarAgenda = async (idAgenda: number) => {
  await http.delete(RUTAS_AGENDA.una(idAgenda), SERVICIO)
}

/** Datos de una programacion: espacio, fechas y horario. Igual que el cuerpo de reservar. */
export interface Programacion {
  espacioId: number
  fechaInicio: string
  fechaFin?: string
  horaInicio: string
  horaFin: string
}

export const reprogramarAgenda = async (idAgenda: number, datos: Programacion) =>
  (await http.put<Agenda>(RUTAS_AGENDA.una(idAgenda), datos, SERVICIO)).data

export const buscarAgenda = async (filtros: Record<string, string | number | undefined>) => {
  const params = Object.fromEntries(
    Object.entries(filtros).filter(([, v]) => v !== undefined && v !== ''),
  )
  return (await http.get<Agenda[]>(`${RAIZ}/buscar`, { ...SERVICIO, params })).data
}

export interface Disponibilidad {
  disponible: boolean
  conflictos: (Agenda & { idAgenda: number })[]
}

export const consultarDisponibilidad = async (datos: Programacion) =>
  (
    await http.get<Disponibilidad>(`${RAIZ}/disponibilidad`, {
      ...SERVICIO,
      params: { ...datos, fechaFin: datos.fechaFin || undefined },
    })
  ).data
