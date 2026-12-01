import { isAxiosError } from 'axios'
import type { ApiError } from './http'

type Objeto = Record<string, unknown>

const esObjeto = (valor: unknown): valor is Objeto => typeof valor === 'object' && valor !== null

const texto = (...valores: unknown[]) =>
  valores.find((v): v is string => typeof v === 'string' && v.trim() !== '')

function mensajePorEstado(status: number) {
  if (status === 0) return 'No se pudo conectar con el servidor'
  if (status === 401) return 'Tu sesión no es válida; inicia sesión de nuevo'
  if (status === 403) return 'No tienes permisos para realizar esta operación'
  if (status >= 500) return 'El servidor no pudo atender la petición'
  return 'No se pudo completar la petición'
}

/**
 * Convierte cualquier error a ApiError. Acepta el formato estandar (mensaje, ruta) y el de
 * servicios que respondan con message y path.
 */
export function aApiError(error: unknown): ApiError {
  const respuesta = isAxiosError(error) ? error.response : undefined
  const cuerpo: Objeto = esObjeto(respuesta?.data) ? respuesta.data : {}
  const status = respuesta?.status ?? 0
  const detalles = Array.isArray(cuerpo.detalles) ? cuerpo.detalles.filter(esObjeto) : []

  return {
    timestamp: texto(cuerpo.timestamp) ?? new Date().toISOString(),
    status,
    error: texto(cuerpo.error) ?? '',
    mensaje: texto(cuerpo.mensaje, cuerpo.message) ?? mensajePorEstado(status),
    ruta: texto(cuerpo.ruta, cuerpo.path) ?? '',
    detalles: detalles.map((d) => ({
      campo: texto(d.campo, d.field) ?? '',
      mensaje: texto(d.mensaje, d.message) ?? '',
    })),
  }
}
