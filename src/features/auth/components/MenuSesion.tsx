import { Button } from '@/shared/ui/button'
import { useSesion } from '../hooks/useSesion'
import { nombreRol } from '../lib/nombreRol'
import { useCerrarSesion } from '../queries/useSesionMutations'

/**
 * Identidad del usuario y boton para cerrar sesion, para el encabezado de la app. Al cerrar,
 * el token se borra y RutaPrivada manda al login.
 */
export function MenuSesion() {
  const sesion = useSesion()
  const cerrarSesion = useCerrarSesion()
  if (!sesion) {
    return null
  }
  return (
    <div className="flex items-center gap-4">
      <div className="text-right text-sm leading-tight">
        <p className="font-medium">{sesion.email}</p>
        <p className="text-muted-foreground first-letter:uppercase">{nombreRol(sesion.rol)}</p>
      </div>
      <Button
        variant="outline"
        onClick={() => cerrarSesion.mutate()}
        disabled={cerrarSesion.isPending}
      >
        Cerrar sesión
      </Button>
    </div>
  )
}
