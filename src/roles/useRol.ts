import { createContext, useContext } from 'react'
import type { Rol } from './roles'

export interface ContextoRol {
  rol: Rol
  /** Solo para la propuesta: el selector "Ver como". Con sesion real no hace falta. */
  setRol: (rol: Rol) => void
}

export const ContextoRolReact = createContext<ContextoRol | null>(null)

export function useRol() {
  const contexto = useContext(ContextoRolReact)
  if (!contexto) throw new Error('useRol debe usarse dentro de RolProvider')
  return contexto
}
