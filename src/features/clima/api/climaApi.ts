import { isAxiosError } from 'axios'
import { http } from '@/shared/api'
import {
  consultaClimaSchema,
  type ConsultaClima,
  type SolicitudClima,
} from '../types/consulta-clima'

/** Ultima consulta del evento; null si nunca se ha consultado (ms-clima responde 404). */
export async function ultimaConsulta(eventoId: number): Promise<ConsultaClima | null> {
  try {
    const { data } = await http.get(`/consultas-clima/eventos/${eventoId}/ultima`)
    return consultaClimaSchema.parse(data)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** Pide el pronostico del horario; ms-clima reutiliza una consulta reciente del mismo horario. */
export async function consultarClima(solicitud: SolicitudClima): Promise<ConsultaClima> {
  const { data } = await http.post('/consultas-clima', solicitud)
  return consultaClimaSchema.parse(data)
}
