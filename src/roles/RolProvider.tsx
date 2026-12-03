import { useState, type ReactNode } from 'react'
import { ROLES, type Rol } from './roles'
import { ContextoRolReact } from './useRol'

const CLAVE = 'eventoitch.rolPropuesta'

const leerRol = (): Rol => {
  const guardado = localStorage.getItem(CLAVE)
  return ROLES.some((r) => r.valor === guardado) ? (guardado as Rol) : 'PUBLICO'
}

/**
 * PUNTO DE UNION CON LA SESION: hoy el rol sale de un selector. Quien conecte el login solo debe
 * sustituir este estado por el rol del usuario autenticado (tipoUsuario) y 'PUBLICO' si no hay
 * sesion; el resto del front solo usa `useRol()`.
 */
export function RolProvider({ children, rolInicial }: { children: ReactNode; rolInicial?: Rol }) {
  const [rol, setRolEstado] = useState<Rol>(rolInicial ?? leerRol)
  const setRol = (nuevo: Rol) => {
    localStorage.setItem(CLAVE, nuevo)
    setRolEstado(nuevo)
  }
  return <ContextoRolReact.Provider value={{ rol, setRol }}>{children}</ContextoRolReact.Provider>
}
