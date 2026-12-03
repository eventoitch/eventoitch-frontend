import { Navigate, useLocation } from 'react-router'
import { AuthPage } from '../components/auth-page'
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
    return <Navigate to={estado.desde ?? '/'} replace />
  }
  return (
    <AuthPage>
      <LoginForm sesionExpirada={estado.expirada} />
    </AuthPage>
  )
}
