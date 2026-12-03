import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'
import { AuthPage } from '../components/auth-page'
import { useSesion } from '../hooks/useSesion'
import { nombreRol } from '../lib/nombreRol'

/** Destino de RutaPrivada cuando el rol del usuario no puede abrir la ruta pedida. */
export function SinPermisoPage() {
  const sesion = useSesion()
  const cuenta = sesion ? `Tu cuenta de ${nombreRol(sesion.rol)}` : 'Tu cuenta'
  return (
    <AuthPage>
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>No tienes acceso a esta sección</h1>
          </CardTitle>
          <CardDescription>
            {cuenta} no puede ver esta página. Si necesitas entrar, pide acceso a un administrador.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild className="w-full">
            <Link to="/">Ir al inicio</Link>
          </Button>
        </CardFooter>
      </Card>
    </AuthPage>
  )
}
