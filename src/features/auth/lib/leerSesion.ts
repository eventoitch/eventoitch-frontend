import { z } from 'zod'
import { ROLES, type Sesion } from '../types/sesion'

const claimsAccess = z.object({
  sub: z.string(),
  usuarioId: z.number().int().positive(),
  rol: z.enum(ROLES),
  tipo: z.literal('ACCESS'),
})

/**
 * Lee la sesion de los claims de un access token. No verifica la firma: eso lo hace cada
 * microservicio. Sirve para decidir que mostrar; los permisos reales los impone el backend.
 * Devuelve null si no hay token o sus claims no son los de un access token de EventoITCH.
 */
export function leerSesion(token: string | null): Sesion | null {
  const payload = token?.split('.')[1]
  if (!payload) {
    return null
  }
  const claims = claimsAccess.safeParse(decodificarPayload(payload))
  if (!claims.success) {
    return null
  }
  const { sub, usuarioId, rol } = claims.data
  return { usuarioId, email: sub, rol }
}

function decodificarPayload(payload: string): unknown {
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), (caracter) => caracter.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}
