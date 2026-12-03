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
