import { http } from '../../api/http'
import type { Decision, EventoEdicion, EventoNuevo, Programacion } from './schema'

/**
 * Rutas de EventoController. El servicio aun no usa el estandar /api/v1/eventos, por eso se
 * reemplaza la base de http. Para migrar de prefijo solo se edita este archivo.
 */
const SERVICIO = { baseURL: import.meta.env.VITE_API_URL ?? '' }
const RAIZ = '/api/evento'

export const RUTAS_EVENTOS = {
  buscar: `${RAIZ}/buscar`,
  crear: `${RAIZ}/save`,
  uno: (id: number) => `${RAIZ}/${id}`,
  programacion: (id: number) => `${RAIZ}/${id}/programacion`,
  enRiesgo: (id: number) => `${RAIZ}/${id}/en-riesgo`,
  decision: (id: number) => `${RAIZ}/${id}/decision`,
  finalizar: (id: number) => `${RAIZ}/${id}/finalizar`,
}

/*
 * PENDIENTE: el listado no admite page, size ni sort; devuelve todos los eventos que cumplen el
 * filtro. La paginacion y el orden se hacen en el cliente (paginar.ts) hasta que el servicio los
 * tenga.
 */

export type EstadoEvento =
  | 'PROGRAMADO'
  | 'EN_RIESGO'
  | 'MANTENIDO'
  | 'REPROGRAMADO'
  | 'CAMBIO_UBICACION'
  | 'CANCELADO'
  | 'FINALIZADO'

export interface ProgramacionEvento {
  idAgenda: number
  espacioId: number
  nombreEspacio: string | null
  fechaInicio: string
  fechaFin: string | null
  horaInicio: string
  horaFin: string
}

export interface Evento {
  idEvento: number
  titulo: string
  descripcion: string | null
  categoriaId: number
  organizadorId: number
  cupoMaximo: number
  esAlAireLibre: boolean
  estado: EstadoEvento
  porcentajeAsistenciaMinimo: number | null
  ciclo: string | null
  /** null cuando el servicio de Agenda no responde. */
  agendas: ProgramacionEvento[] | null
}

export const buscarEventos = async (titulo: string) =>
  (
    await http.get<Evento[]>(RUTAS_EVENTOS.buscar, {
      ...SERVICIO,
      params: titulo ? { titulo } : undefined,
    })
  ).data

export const obtenerEvento = async (id: number) =>
  (await http.get<Evento>(RUTAS_EVENTOS.uno(id), SERVICIO)).data

export const crearEvento = async (datos: EventoNuevo) =>
  (await http.post<Evento>(RUTAS_EVENTOS.crear, datos, SERVICIO)).data

export const editarEvento = async (id: number, datos: EventoEdicion) =>
  (await http.put<Evento>(RUTAS_EVENTOS.uno(id), datos, SERVICIO)).data

export const agregarProgramacion = async (id: number, datos: Programacion) =>
  (await http.post<Evento>(RUTAS_EVENTOS.programacion(id), datos, SERVICIO)).data

export const marcarEnRiesgo = async (id: number) =>
  (await http.put<Evento>(RUTAS_EVENTOS.enRiesgo(id), undefined, SERVICIO)).data

export const decidirEvento = async (id: number, datos: Decision) =>
  (await http.put<Evento>(RUTAS_EVENTOS.decision(id), datos, SERVICIO)).data

export const finalizarEvento = async (id: number) =>
  (await http.put<Evento>(RUTAS_EVENTOS.finalizar(id), undefined, SERVICIO)).data

export const eliminarEvento = async (id: number) => {
  await http.delete(RUTAS_EVENTOS.uno(id), SERVICIO)
}
