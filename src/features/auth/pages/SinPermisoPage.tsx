import { Link } from 'react-router'
import { RUTAS_APP } from '@/shared/config/rutas'
import { Button } from '@/shared/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'
import { useSesion } from '../hooks/useSesion'
import { nombreRol } from '../lib/nombreRol'

/** Destino de RutaPrivada cuando el rol del usuario no puede abrir la ruta pedida. */
export function SinPermisoPage() {
  const sesion = useSesion()
  const cuenta = sesion ? `Tu cuenta de ${nombreRol(sesion.rol)}` : 'Tu cuenta'
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle>
              <h1>No tienes acceso a esta sección</h1>
            </CardTitle>
            <CardDescription>
              {cuenta} no puede ver esta página. Si necesitas entrar, pide acceso a un
              administrador.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full">
              <Link to={RUTAS_APP.panel}>Ir al inicio</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
