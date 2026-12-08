import { EsqueletoLista } from '@/shared/components/esqueletos'
import {
  ArrowRightIcon,
  CalendarClockIcon,
  ClipboardListIcon,
  ClockIcon,
  MapPinIcon,
} from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { horario, hoyLocal, partesFecha, useEventos } from '@/features/eventos'
import { RUTAS_APP, rutaEvento } from '@/shared/config/rutas'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { EstadoBadge } from '@/shared/components/estado-badge'
import { BoletoFeria } from '../components/boleto-feria'
import { EstadoInscripcionBadge } from '../components/estado-inscripcion-badge'
import { ESTADOS } from '../lib/estados'
import { clasificarInscripciones, type FilaInscripcion } from '../lib/mis-inscripciones'
import { useMisInscripciones } from '../queries/useInscripciones'

/**
 * Inscripciones del usuario de la sesion, separadas en proximas e historial. El nombre, la fecha y el
 * lugar salen del catalogo de ms-eventos; cada una lleva al detalle del evento, donde se cancela.
 */
export function MisInscripcionesPage() {
  const sesion = useSesion()
  const inscripciones = useMisInscripciones(sesion?.usuarioId)
  const eventos = useEventos()

  const error = inscripciones.error ?? eventos.error
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          {leerErrorApi(error).mensaje}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              inscripciones.refetch()
              eventos.refetch()
            }}
          >
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (!inscripciones.data || !eventos.data) return <Cargando />
  const { proximas, historial } = clasificarInscripciones(
    inscripciones.data,
    eventos.data,
    hoyLocal(),
  )
  return (
    <Tabs defaultValue="proximas" className="gap-4">
      <TabsList>
        <TabsTrigger value="proximas">Próximas ({proximas.length})</TabsTrigger>
        <TabsTrigger value="historial">Historial ({historial.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="proximas">
        {proximas.length > 0 ? (
          <Lista filas={proximas} />
        ) : (
          <SinInscripciones conHistorial={historial.length > 0} />
        )}
      </TabsContent>
      <TabsContent value="historial">
        {historial.length > 0 ? (
          <Lista filas={historial} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Aquí aparecerán tus inscripciones anteriores.
          </p>
        )}
      </TabsContent>
    </Tabs>
  )
}

function Lista({ filas }: { filas: FilaInscripcion[] }) {
  return (
    <ul className="grid gap-3 xl:grid-cols-2">
      {filas.map((fila) => (
        <li key={fila.inscripcion.id}>
          <Fila fila={fila} />
        </li>
      ))}
    </ul>
  )
}

function Fila({ fila }: { fila: FilaInscripcion }) {
  const idTitulo = useId()
  const { inscripcion, evento, proxima, motivo } = fila
  const fecha = proxima?.fechaInicio ?? evento?.agendas?.[0]?.fechaInicio

  return (
    <BoletoFeria
      aria-labelledby={idTitulo}
      numero={inscripcion.id}
      talon={
        fecha ? (
          <>
            <span className="text-sm font-medium">{partesFecha(fecha).diaSemana}</span>
            <span className="text-4xl leading-none font-bold tabular-nums">
              {partesFecha(fecha).dia}
            </span>
            <span className="text-sm">{partesFecha(fecha).mes}</span>
          </>
        ) : (
          <CalendarClockIcon className="size-6" aria-hidden />
        )
      }
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 id={idTitulo} className="text-base font-semibold text-balance">
          {evento?.titulo ?? `Evento ${inscripcion.eventoId}`}
        </h3>
        {proxima && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-4" aria-hidden />
              {horario(proxima)}
            </span>
            {proxima.nombreEspacio && (
              <span className="flex items-center gap-1.5">
                <MapPinIcon className="size-4" aria-hidden />
                {proxima.nombreEspacio}
              </span>
            )}
          </p>
        )}
        {motivo === null && (
          <p className="text-sm text-primary">{ESTADOS[inscripcion.estado].detalle}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end">
        {motivo && motivo !== inscripcion.estado ? (
          <EstadoBadge tono="neutro">{motivo}</EstadoBadge>
        ) : (
          <EstadoInscripcionBadge estado={inscripcion.estado} />
        )}
        {evento && (
          <Button variant="outline" size="sm" asChild>
            <Link to={rutaEvento(evento.idEvento)}>
              Ver evento
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        )}
      </div>
    </BoletoFeria>
  )
}

function SinInscripciones({ conHistorial }: { conHistorial: boolean }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ClipboardListIcon />
        </EmptyMedia>
        <EmptyTitle>
          {conHistorial
            ? 'No tienes inscripciones próximas'
            : 'Aún no te inscribes a ningún evento'}
        </EmptyTitle>
        <EmptyDescription>Busca un evento en el catálogo y pulsa "Inscribirme".</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link to={RUTAS_APP.catalogo}>Explorar eventos</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}

function Cargando() {
  return <EsqueletoLista />
}
