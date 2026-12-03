/**
 * PROPUESTA de roles (pizarrón de la maestra). Los valores coinciden con `Usuario.tipoUsuario`
 * de ms-usuarios, salvo PUBLICO, que es quien entra sin loguearse.
 */
export type Rol =
  'PUBLICO' | 'ESTUDIANTE' | 'INVITADO' | 'DOCENTE' | 'ORGANIZADOR' | 'ADMINISTRADOR'

export const ROLES: { valor: Rol; nombre: string }[] = [
  { valor: 'PUBLICO', nombre: 'Público (sin login)' },
  { valor: 'ESTUDIANTE', nombre: 'Estudiante' },
  { valor: 'INVITADO', nombre: 'Invitado' },
  { valor: 'DOCENTE', nombre: 'Docente' },
  { valor: 'ORGANIZADOR', nombre: 'Organizador' },
  { valor: 'ADMINISTRADOR', nombre: 'Administrador' },
]

export const nombreRol = (rol: Rol) => ROLES.find((r) => r.valor === rol)?.nombre ?? rol

/** Roles que gestionan eventos: ven el resumen y los modulos de gestion. */
export const gestiona = (rol: Rol) => rol === 'ORGANIZADOR' || rol === 'ADMINISTRADOR'

/** Roles que registran la asistencia del dia en un evento: docente, organizador y administrador. */
export const registraAsistencia = (rol: Rol) => rol === 'DOCENTE' || gestiona(rol)
