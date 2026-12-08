import { EsqueletoLista } from '@/shared/components/esqueletos'
import { CalendarDaysIcon, UserCheckIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { eventosDelDia, horario, hoyLocal, useEventos, type Evento } from '@/features/eventos'
import { NombreEstudiante } from '@/features/usuarios'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Progress } from '@/shared/ui/progress'
import { Skeleton } from '@/shared/ui/skeleton'
import { useInscritos, useRegistrar } from '../queries/useAsistencia'
import { RegistroDialog } from './registro-dialog'

/** Eventos que se realizan hoy; de cada uno se registra la asistencia. */
export function EventosDeHoy() {
  const eventos = useEventos()
  const [abierto, setAbierto] = useState<number | null>(null)
  const [registro, setRegistro] = useState<Evento | null>(null)
  const hoy = hoyLocal()

  if (eventos.isError) {
    return <EstadoError error={eventos.error} alReintentar={() => eventos.refetch()} />
  }
  if (!eventos.data) return <EsqueletoLista filas={2} />

  const deHoy = eventosDelDia(eventos.data, hoy)
  if (deHoy.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDaysIcon />
          </EmptyMedia>
          <EmptyTitle>No hay eventos programados para hoy</EmptyTitle>
          <EmptyDescription>La asistencia se registra solo el día del evento.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {deHoy.map(({ evento, agendas }) => (
        <Card key={evento.idEvento}>
          <CardHeader>
            <CardTitle>{evento.titulo}</CardTitle>
            <CardDescription>
              {agendas
                .map((a) => `${a.nombreEspacio ?? 'Lugar por confirmar'} · ${horario(a)}`)
                .join(' | ')}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Llegadas eventoId={evento.idEvento} hoy={hoy} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setRegistro(evento)}>Registrar asistencia</Button>
              <Button
                variant="outline"
                aria-expanded={abierto === evento.idEvento}
                onClick={() => setAbierto(abierto === evento.idEvento ? null : evento.idEvento)}
              >
                {abierto === evento.idEvento ? 'Ocultar inscritos' : 'Ver inscritos'}
              </Button>
            </div>
            {abierto === evento.idEvento && <InscritosDeHoy eventoId={evento.idEvento} hoy={hoy} />}
          </CardContent>
        </Card>
      ))}
      {registro && <RegistroDialog evento={registro} alCerrar={() => setRegistro(null)} />}
    </div>
  )
}

/** Cuantos inscritos ya tienen registro de hoy. */
function Llegadas({ eventoId, hoy }: { eventoId: number; hoy: string }) {
  const { data } = useInscritos(eventoId)
  if (!data?.length) return null
  const llegaron = data.filter((i) => i.registros.some((r) => r.fecha === hoy)).length
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm">
        <span className="text-2xl font-semibold text-primary tabular-nums">{llegaron}</span> de{' '}
        {data.length} llegaron
      </p>
      <Progress value={(llegaron / data.length) * 100} aria-label="Llegadas de hoy" />
    </div>
  )
}

function InscritosDeHoy({ eventoId, hoy }: { eventoId: number; hoy: string }) {
  const inscritos = useInscritos(eventoId)
  const registrar = useRegistrar()

  if (inscritos.isError) {
    return <EstadoError error={inscritos.error} alReintentar={() => inscritos.refetch()} />
  }
  if (!inscritos.data) return <Skeleton className="h-24" aria-busy="true" />
  if (inscritos.data.length === 0) {
    return <p className="text-sm text-muted-foreground">Este evento no tiene inscritos.</p>
  }

  return (
    <ul className="flex flex-col divide-y border-t">
      {inscritos.data.map((inscrito) => (
        <li key={inscrito.id} className="flex items-center justify-between gap-3 py-2 text-sm">
          <NombreEstudiante id={inscrito.estudianteId} />
          {inscrito.registros.some((r) => r.fecha === hoy) ? (
            <Badge variant="secondary">
              <UserCheckIcon />
              Registrada hoy
            </Badge>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={registrar.isPending}
              aria-label={`Registrar hoy al estudiante ${inscrito.estudianteId}`}
              onClick={() =>
                registrar.mutate(
                  { inscripcionId: inscrito.id, metodoValidacion: 'MANUAL' },
                  {
                    onSuccess: () => toast.success('Asistencia registrada'),
                    onError: (e) => toast.error(leerErrorApi(e).mensaje),
                  },
                )
              }
            >
              Registrar hoy
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
