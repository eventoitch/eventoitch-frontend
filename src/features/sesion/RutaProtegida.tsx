import { Navigate, Outlet, useLocation } from 'react-router'
import { useHaySesion } from './useHaySesion'

export function RutaProtegida() {
  const haySesion = useHaySesion()
  const { pathname, search } = useLocation()

  return haySesion ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ desde: pathname + search }} />
  )
}
