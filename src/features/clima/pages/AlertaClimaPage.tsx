import { CloudSunIcon } from 'lucide-react'
import { fechaCompleta, hoyLocal, useEventos } from '@/features/eventos'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Skeleton } from '@/shared/ui/skeleton'
import { TarjetaClima } from '../components/tarjeta-clima'
import { DIAS_PRONOSTICO, programacionesAlAireLibre } from '../lib/programaciones'

/**
 * Pronostico de los eventos al aire libre de los proximos dias, sobre ms-clima. Cada horario se
 * consulta por separado y muestra si el evento esta en riesgo por lluvia, viento o tormenta.
 */
export function AlertaClimaPage() {
  const eventos = useEventos()

  if (eventos.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          {leerErrorApi(eventos.error).mensaje}
          <Button variant="outline" size="sm" onClick={() => eventos.refetch()}>
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }
  if (!eventos.data) return <Cargando />

  const { conPronostico, despues, limite } = programacionesAlAireLibre(eventos.data, hoyLocal())
  return (
    <div className="flex flex-col gap-4">
      {conPronostico.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {conPronostico.map((programacion) => (
            <li key={`${programacion.agenda.idAgenda}-${programacion.fecha}`}>
              <TarjetaClima programacion={programacion} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CloudSunIcon />
            </EmptyMedia>
            <EmptyTitle>
              Sin eventos al aire libre en los próximos {DIAS_PRONOSTICO} días
            </EmptyTitle>
            <EmptyDescription>
              El pronóstico cubre hasta el {fechaCompleta(limite)}; cuando un evento al aire libre
              tenga fecha en ese rango, aparecerá aquí.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      {despues > 0 && (
        <p className="text-sm text-muted-foreground">
          {despues === 1
            ? '1 programación al aire libre más es'
            : `${despues} programaciones al aire libre más son`}{' '}
          después del {fechaCompleta(limite)}; su pronóstico se podrá consultar conforme se acerque.
        </p>
      )}
    </div>
  )
}

function Cargando() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-xl" />
      ))}
    </div>
  )
}
