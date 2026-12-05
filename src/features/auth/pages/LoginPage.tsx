import { Navigate, useLocation } from 'react-router'
import { RUTAS_APP } from '@/shared/config/rutas'
import { LoginForm } from '../components/login-form'
import { useSesion } from '../hooks/useSesion'

/** Estado que deja RutaPrivada al mandar al login. */
interface EstadoLogin {
  desde?: string
  expirada?: boolean
}

/**
 * Inicio de sesion. Con sesion activa regresa a la ruta pedida, o al inicio; asi, al iniciar
 * sesion la redireccion ocurre sola cuando cambia el token.
 */
export function LoginPage() {
  const sesion = useSesion()
  const estado = (useLocation().state ?? {}) as EstadoLogin

  if (sesion) {
    return <Navigate to={estado.desde ?? RUTAS_APP.panel} replace />
  }
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginForm sesionExpirada={estado.expirada} />
      </div>
    </div>
  )
}
