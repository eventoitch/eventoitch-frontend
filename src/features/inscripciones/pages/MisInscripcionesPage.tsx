import { CalendarClockIcon, ClipboardListIcon, MapPinIcon } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { BloqueFecha, horario, hoyLocal, useEventos } from '@/features/eventos'
import { RUTAS_APP, rutaEvento } from '@/shared/config/rutas'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { Skeleton } from '@/shared/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { ESTADOS } from '../lib/estados'
import { clasificarInscripciones, type FilaInscripcion } from '../lib/mis-inscripciones'
import { useMisInscripciones } from '../queries/useInscripciones'
import type { EstadoInscripcion } from '../types/inscripcion'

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
    <ul className="flex flex-col gap-3">
      {filas.map((fila) => (
        <li key={fila.inscripcion.id}>
          <Fila fila={fila} />
        </li>
      ))}
    </ul>
  )
}

const VARIANTES: Partial<Record<EstadoInscripcion, 'default' | 'secondary' | 'outline'>> = {
  INSCRITO: 'default',
  EN_LISTA_ESPERA: 'secondary',
  PENDIENTE: 'secondary',
}

function Fila({ fila }: { fila: FilaInscripcion }) {
  const idTitulo = useId()
  const { inscripcion, evento, proxima, motivo } = fila
  const fecha = proxima?.fechaInicio ?? evento?.agendas?.[0]?.fechaInicio
  const etiqueta =
    motivo && motivo !== inscripcion.estado ? motivo : ESTADOS[inscripcion.estado].etiqueta

  return (
    <article
      aria-labelledby={idTitulo}
      data-historial={motivo !== null}
      className="flex items-center gap-4 rounded-xl border bg-card p-3 data-[historial=true]:opacity-75"
    >
      {fecha ? (
        <BloqueFecha fecha={fecha} />
      ) : (
        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          <CalendarClockIcon className="size-5" aria-hidden />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 id={idTitulo} className="truncate font-medium">
          {evento ? (
            <Link to={rutaEvento(evento.idEvento)} className="hover:underline">
              {evento.titulo}
            </Link>
          ) : (
            `Evento ${inscripcion.eventoId}`
          )}
        </h3>
        {proxima && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
            <span>{horario(proxima)}</span>
            {proxima.nombreEspacio && (
              <span className="flex items-center gap-1">
                <MapPinIcon className="size-3.5" aria-hidden />
                {proxima.nombreEspacio}
              </span>
            )}
          </p>
        )}
      </div>
      <Badge variant={motivo ? 'outline' : (VARIANTES[inscripcion.estado] ?? 'outline')}>
        {etiqueta}
      </Badge>
    </article>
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
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <Skeleton className="h-8 w-56" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-20 rounded-xl" />
      ))}
    </div>
  )
}
