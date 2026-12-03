import { Navigate } from 'react-router'
import { AuthPage } from '../components/auth-page'
import { SignupForm } from '../components/signup-form'
import { useSesion } from '../hooks/useSesion'

/** Autorregistro. Al crear la cuenta la sesion queda abierta y se entra a la app. */
export function RegistroPage() {
  const sesion = useSesion()
  if (sesion) {
    return <Navigate to="/" replace />
  }
  return (
    <AuthPage>
      <SignupForm />
    </AuthPage>
  )
}
