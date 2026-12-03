import { isAxiosError } from 'axios'
import { z } from 'zod'

/** Error de una peticion, listo para mostrarse: mensaje general y errores por campo. */
export interface ErrorApi {
  status: number
  mensaje: string
  campos: Record<string, string>
}

const formatoComun = z.object({
  mensaje: z.string(),
  detalles: z.array(z.object({ campo: z.string(), mensaje: z.string() })).default([]),
})

const SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.'
const SIN_RESPUESTA_VALIDA = 'El servicio no respondió. Intenta de nuevo en unos minutos.'

/**
 * Convierte el error de una peticion al formato comun de los microservicios (ESTANDARES.md
 * seccion 6). Si no hubo respuesta o el cuerpo no tiene ese formato, da un mensaje general.
 */
export function leerErrorApi(error: unknown): ErrorApi {
  if (!isAxiosError(error) || !error.response) {
    return { status: 0, mensaje: SIN_CONEXION, campos: {} }
  }
  const { status, data } = error.response
  const cuerpo = formatoComun.safeParse(data)
  if (!cuerpo.success) {
    return { status, mensaje: SIN_RESPUESTA_VALIDA, campos: {} }
  }
  const campos = Object.fromEntries(cuerpo.data.detalles.map((d) => [d.campo, d.mensaje]))
  return { status, mensaje: cuerpo.data.mensaje, campos }
}
