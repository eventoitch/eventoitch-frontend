import { BellIcon, CheckCheckIcon, CheckIcon } from 'lucide-react'
import { useSesion } from '@/features/auth'
import { EsqueletoLista } from '@/shared/components/esqueletos'
import { EstadoError } from '@/shared/components/estado-error'
import { Button } from '@/shared/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/shared/ui/empty'
import { EnviarAviso } from '../components/enviar-aviso'
import { useBandeja, useMarcarLeidas } from '../queries/useNotificaciones'

const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

export function NotificacionesPage() {
  const sesion = useSesion()
  const bandeja = useBandeja(sesion?.usuarioId)
  const marcar = useMarcarLeidas()
  const envia = sesion?.rol === 'ORGANIZADOR' || sesion?.rol === 'ADMINISTRADOR'
  const avisos = [...(bandeja.data ?? [])].sort((a, b) =>
    (b.fechaEnvio ?? '').localeCompare(a.fechaEnvio ?? ''),
  )

  const sinLeer = avisos.filter((a) => !a.leido).map((a) => a.id)

  return (
    <div className={envia ? 'grid items-start gap-6 lg:grid-cols-[1fr_22rem]' : 'max-w-3xl'}>
      <section aria-label="Tus avisos">
        {sinLeer.length > 0 && (
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Sin leer: {sinLeer.length}</p>
            <Button
              variant="outline"
              size="sm"
              disabled={marcar.isPending}
              onClick={() => marcar.mutate(sinLeer)}
            >
              <CheckCheckIcon data-icon="inline-start" />
              Marcar todas como leídas
            </Button>
          </div>
        )}
        {bandeja.isLoading ? (
          <EsqueletoLista />
        ) : bandeja.isError ? (
          <EstadoError error={bandeja.error} alReintentar={() => void bandeja.refetch()} />
        ) : !avisos.length ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>No tienes avisos</EmptyTitle>
              <EmptyDescription>Aquí aparecerán los cambios de tus eventos.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {avisos.map((aviso) => (
              <li
                key={aviso.id}
                className={`flex gap-3 rounded-xl border p-4 ${aviso.leido ? 'bg-card' : 'border-primary/40 bg-primary/5'}`}
              >
                <BellIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className={aviso.leido ? 'font-medium' : 'font-semibold'}>{aviso.titulo}</p>
                  <p className="text-sm">{aviso.mensaje}</p>
                  {aviso.fechaEnvio && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {fecha.format(new Date(`${aviso.fechaEnvio}Z`))}
                    </p>
                  )}
                </div>
                {!aviso.leido && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Marcar como leído: ${aviso.titulo}`}
                    disabled={marcar.isPending}
                    onClick={() => marcar.mutate([aviso.id])}
                  >
                    <CheckIcon data-icon="inline-start" />
                    Leído
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      {envia && <EnviarAviso />}
    </div>
  )
}
