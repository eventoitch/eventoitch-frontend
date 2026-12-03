import { Navigate, Outlet, useLocation } from 'react-router'
import { tokenStore } from '@/shared/api'
import { useSesion } from '../hooks/useSesion'
import { RUTAS_AUTH } from '../rutas'
import type { Rol } from '../types/sesion'

interface RutaPrivadaProps {
  /** Roles que pueden entrar. Sin valor, basta con tener sesion. */
  roles?: readonly Rol[]
}

/**
 * Protege las rutas hijas. Sin sesion manda al login con la ruta pedida en `state.desde`,
 * para regresar despues de iniciar sesion, y `state.expirada` si la sesion vencio; con un rol no permitido manda a "sin permiso".
 * Solo decide que mostrar: cada microservicio vuelve a validar el token y el rol.
 */
export function RutaPrivada({ roles }: RutaPrivadaProps) {
  const sesion = useSesion()
  const { pathname, search } = useLocation()

  if (!sesion) {
    const state = { desde: pathname + search, expirada: tokenStore.expirada() }
    return <Navigate to={RUTAS_AUTH.login} replace state={state} />
  }
  if (roles && !roles.includes(sesion.rol)) {
    return <Navigate to={RUTAS_AUTH.sinPermiso} replace />
  }
  return <Outlet />
}
