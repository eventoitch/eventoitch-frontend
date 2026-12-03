/**
 * Guarda el access token solo en memoria (ADR-0002). Nunca se escribe en localStorage,
 * sessionStorage ni cookies: se pierde al recargar y se recupera con /auth/refresh,
 * usando la cookie HttpOnly del refresh token que JavaScript no puede leer.
 */
let accessToken: string | null = null
const suscriptores = new Set<() => void>()

export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => {
    accessToken = token
    suscriptores.forEach((avisar) => avisar())
  },
  /** Avisa cuando cambia el token, para que la interfaz reaccione si la sesion termina. */
  subscribe: (avisar: () => void) => {
    suscriptores.add(avisar)
    return () => {
      suscriptores.delete(avisar)
    }
  },
}
