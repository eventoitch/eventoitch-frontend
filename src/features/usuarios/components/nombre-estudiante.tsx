import { Skeleton } from '@/shared/ui/skeleton'
import { useUsuario } from '../queries/useUsuario'

/**
 * Nombre y numero de control de quien se inscribio. ms-inscripciones solo guarda el id; el nombre se
 * pide a ms-usuarios y, si no se puede consultar, se muestra el id.
 */
export function NombreEstudiante({ id }: { id: number }) {
  const usuario = useUsuario(id)
  if (usuario.isPending) return <Skeleton className="h-5 w-40" />
  if (!usuario.data) return <span className="font-medium">Usuario #{id}</span>
  const { nombre, apellidos, numeroControl } = usuario.data
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium">
        {nombre} {apellidos}
      </span>
      <span className="truncate text-xs text-muted-foreground tabular-nums">{numeroControl}</span>
    </div>
  )
}
