import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { inicioDe } from '../app/modulos'
import type { Rol } from './roles'
import { useRol } from './useRol'

/** Deja pasar solo a los roles indicados; el resto vuelve a su pantalla de entrada. */
export function RutaPorRol({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const { rol } = useRol()
  return roles.includes(rol) ? children : <Navigate to={inicioDe(rol)} replace />
}
