/** Sesion que devuelve ms-autenticacion. El refresh token viaja en una cookie HttpOnly, no aqui. */
export interface SesionResponse {
  usuarioId: number
  accessToken: string
  tipoToken: string
  expiraEn: number
}

/** Cuerpo de error comun que devuelven todos los microservicios (ESTANDARES.md seccion 6). */
export interface ApiError {
  timestamp: string
  status: number
  error: string
  mensaje: string
  ruta: string
  detalles: { campo: string; mensaje: string }[]
}
