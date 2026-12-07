import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

/** Error de una consulta, con el mensaje del servidor y la opcion de reintentar. */
export function EstadoError({
  error,
  alReintentar,
}: {
  error: unknown
  alReintentar?: () => void
}) {
  return (
    <Alert variant="destructive">
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
        {leerErrorApi(error).mensaje}
        {alReintentar && (
          <Button variant="outline" size="sm" onClick={alReintentar}>
            Reintentar
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
