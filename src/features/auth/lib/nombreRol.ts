import type { Rol } from '../types/sesion'

const NOMBRES: Record<Rol, string> = {
  ESTUDIANTE: 'estudiante',
  DOCENTE: 'docente',
  ADMINISTRADOR: 'administrador',
  ORGANIZADOR: 'organizador',
  INVITADO: 'invitado',
}

/** Nombre del rol para mostrarlo en texto corrido ("tu cuenta de estudiante"). */
export const nombreRol = (rol: Rol) => NOMBRES[rol]

/** Nombre del rol como titulo ("Estudiante"), para etiquetas y menus. */
export const tituloRol = (rol: Rol) => NOMBRES[rol].charAt(0).toUpperCase() + NOMBRES[rol].slice(1)
