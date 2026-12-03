/**
 * Guarda el access token solo en memoria (ADR-0002). Nunca se escribe en localStorage,
 * sessionStorage ni cookies: se pierde al recargar y se recupera con /auth/refresh,
 * usando la cookie HttpOnly del refresh token que JavaScript no puede leer.
 * Avisa a los suscriptores en cada cambio, para que la UI reaccione al login, logout o
 * a un refresh fallido. Recuerda si la ultima sesion se perdio por vencimiento, para avisarlo
 * en el login.
 */
let accessToken: string | null = null
let sesionExpirada = false
const suscriptores = new Set<() => void>()

export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => {
    if (token === accessToken) {
      return
    }
    accessToken = token
    if (token) {
      sesionExpirada = false
    }
    suscriptores.forEach((avisar) => avisar())
  },
  /** Termina la sesion porque el token vencio y no se pudo renovar. */
  expirar: () => {
    sesionExpirada = true
    tokenStore.set(null)
  },
  expirada: () => sesionExpirada,
  subscribe: (avisar: () => void) => {
    suscriptores.add(avisar)
    return () => {
      suscriptores.delete(avisar)
    }
  },
}
