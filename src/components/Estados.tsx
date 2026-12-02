import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { aApiError } from '../api/errores'

export function EstadoCarga({ mensaje = 'Cargando…' }: { mensaje?: string }) {
  return (
    <div role="status" className="grid gap-3 py-6">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <span className="sr-only">{mensaje}</span>
    </div>
  )
}

export function EstadoVacio({ mensaje }: { mensaje: string }) {
  return (
    <p className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
      {mensaje}
    </p>
  )
}

/** Muestra el mensaje del error, venga en el formato que venga. */
export function EstadoError({ error }: { error: unknown }) {
  const { mensaje, detalles } = aApiError(error)
  return (
    <Alert variant="destructive" role="alert">
      <AlertTitle>{mensaje}</AlertTitle>
      {detalles.length > 0 && (
        <AlertDescription>
          <ul className="list-disc pl-5">
            {detalles.map((d, i) => (
              <li key={i}>{d.campo ? `${d.campo}: ${d.mensaje}` : d.mensaje}</li>
            ))}
          </ul>
        </AlertDescription>
      )}
    </Alert>
  )
}
