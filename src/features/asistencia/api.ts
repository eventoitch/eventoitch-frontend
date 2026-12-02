import { http } from '../../api/http'
import type { RegistroAsistencia } from './schema'

/**
 * Rutas de AsistenciaController. El servicio aun no usa el estandar /api/v1/asistencias, por eso
 * se reemplaza la base de http. Para migrar de prefijo solo se edita este archivo.
 */
const SERVICIO = { baseURL: import.meta.env.VITE_API_URL ?? '' }
const RAIZ = '/api/asistencia'

export const RUTAS_ASISTENCIA = {
  resumen: (eventoId: number) => `${RAIZ}/evento/${eventoId}/resumen`,
  inscritos: (eventoId: number) => `${RAIZ}/evento/${eventoId}/inscritos`,
  porEstudiante: (estudianteId: number) => `${RAIZ}/estudiante/${estudianteId}`,
  registrar: `${RAIZ}/registrar`,
}

export type Metodo = 'QR' | 'MANUAL'

export interface Resumen {
  eventoId: number
  totalAsistentes: number
}

/** Avance hacia la constancia; comun a inscritos y a la vista del estudiante. */
interface Avance {
  diasAsistidos: number
  diasDelEvento: number
  porcentaje: number
  porcentajeMinimo: number
  cumple: boolean
  definitivo: boolean
}

export interface Inscrito extends Avance {
  id: number
  eventoId: number
  estudianteId: number
  estado: string
  registros: { fecha: string; horaEntrada: string; metodo: Metodo }[]
}

export interface EventoEstudiante extends Avance {
  inscripcionId: number
  eventoId: number
  titulo: string
  ciclo: string | null
  estadoEvento: string
  dias: { fecha: string; situacion: 'PRESENTE' | 'FALTA' | 'PENDIENTE' }[]
}

export interface Asistencia {
  idAsistencia: number
  inscripcionId: number
  eventoId: number
  estudianteId: number
  fecha: string
  fechaHoraEntrada?: string
  metodoValidacion?: Metodo
  asistio?: boolean
  estatus?: number
}

export const resumenDeEvento = async (eventoId: number) =>
  (await http.get<Resumen>(RUTAS_ASISTENCIA.resumen(eventoId), SERVICIO)).data

export const inscritosDeEvento = async (eventoId: number) =>
  (await http.get<Inscrito[]>(RUTAS_ASISTENCIA.inscritos(eventoId), SERVICIO)).data

export const asistenciaDeEstudiante = async (estudianteId: number) =>
  (await http.get<EventoEstudiante[]>(RUTAS_ASISTENCIA.porEstudiante(estudianteId), SERVICIO)).data

export const registrarAsistencia = async (datos: RegistroAsistencia) =>
  (await http.post<Asistencia>(RUTAS_ASISTENCIA.registrar, datos, SERVICIO)).data

export const registrosDeEvento = async (eventoId: number) =>
  (await http.get<Asistencia[]>(`${RAIZ}/evento/${eventoId}`, SERVICIO)).data

export const corregirAsistencia = async (idAsistencia: number, asistio: boolean) => {
  await http.put(`${RAIZ}/${idAsistencia}`, undefined, { ...SERVICIO, params: { asistio } })
}

export const eliminarAsistencia = async (idAsistencia: number) => {
  await http.delete(`${RAIZ}/${idAsistencia}`, SERVICIO)
}
