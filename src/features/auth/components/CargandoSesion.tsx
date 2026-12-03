import { Spinner } from '@/shared/ui/spinner'

/** Se muestra mientras se recupera la sesion al abrir la app (HydrateFallback del router). */
export function CargandoSesion() {
  return (
    <div
      className="flex min-h-svh items-center justify-center gap-2 bg-muted text-sm text-muted-foreground"
      role="status"
    >
      <Spinner />
      Recuperando tu sesión
    </div>
  )
}
