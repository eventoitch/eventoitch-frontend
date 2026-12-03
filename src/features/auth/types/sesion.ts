/** Tipos de usuario de ms-usuarios; llegan en el claim `rol` del access token. */
export const ROLES = ['ESTUDIANTE', 'DOCENTE', 'ADMINISTRADOR', 'ORGANIZADOR', 'INVITADO'] as const

export type Rol = (typeof ROLES)[number]

/** Identidad del usuario autenticado, leida del access token. */
export interface Sesion {
  usuarioId: number
  email: string
  rol: Rol
}
