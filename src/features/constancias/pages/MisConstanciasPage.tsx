import { DownloadIcon, FileBadgeIcon } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useSesion } from '@/features/auth'
import { useEventos, type Evento } from '@/features/eventos'
import { useMisInscripciones } from '@/features/inscripciones'
import { RUTAS_APP } from '@/shared/config/rutas'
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
import { Spinner } from '@/shared/ui/spinner'
import { eventosParaSolicitar, fechaEmision, porcentaje, TIPOS } from '../lib/constancias'
import {
  useDescargarConstancia,
  useMisConstancias,
  useSolicitarConstancia,
} from '../queries/useConstancias'
import type { Constancia } from '../types/constancia'

/**
 * Constancias del usuario de la sesion: las emitidas, para descargar en PDF, y los eventos finalizados
 * en los que estuvo inscrito, para pedirla. ms-constancias decide el tipo y valida la asistencia.
 */
export function MisConstanciasPage() {
  const sesion = useSesion()
  const usuarioId = sesion?.usuarioId
  const constancias = useMisConstancias(usuarioId)
  const inscripciones = useMisInscripciones(usuarioId)
  const eventos = useEventos()

  const error = constancias.error ?? inscripciones.error ?? eventos.error
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          {leerErrorApi(error).mensaje}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              constancias.refetch()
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
  if (!usuarioId || !constancias.data || !inscripciones.data || !eventos.data) return <Cargando />

  const titulos = new Map(eventos.data.map((e) => [e.idEvento, e.titulo]))
  const porSolicitar = eventosParaSolicitar(inscripciones.data, eventos.data, constancias.data)
  return (
    <div className="flex flex-col gap-8">
      {porSolicitar.length > 0 && (
        <section aria-labelledby="por-solicitar" className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="por-solicitar" className="text-lg font-semibold">
              Eventos terminados
            </h2>
            <p className="text-sm text-muted-foreground">
              Pide tu constancia; se emite si cumples el porcentaje de asistencia del evento.
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {porSolicitar.map((evento) => (
              <li key={evento.idEvento}>
                <PorSolicitar evento={evento} usuarioId={usuarioId} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="emitidas" className="flex flex-col gap-3">
        <h2 id="emitidas" className="text-lg font-semibold">
          Tus constancias
        </h2>
        {constancias.data.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {constancias.data.map((constancia) => (
              <li key={constancia.id}>
                <Emitida
                  constancia={constancia}
                  titulo={titulos.get(constancia.eventoId) ?? `Evento ${constancia.eventoId}`}
                />
              </li>
            ))}
          </ul>
        ) : (
          <SinConstancias />
        )}
      </section>
    </div>
  )
}

function PorSolicitar({ evento, usuarioId }: { evento: Evento; usuarioId: number }) {
  const idTitulo = useId()
  const solicitar = useSolicitarConstancia(usuarioId)

  function pedir() {
    solicitar.mutate(evento.idEvento, {
      onSuccess: ({ plantillaUsada }) =>
        toast.success(`Se emitió tu ${TIPOS[plantillaUsada].toLowerCase()} de ${evento.titulo}`),
    })
  }

  return (
    <article
      aria-labelledby={idTitulo}
      className="flex flex-col gap-3 rounded-xl border border-dashed p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={idTitulo} className="font-medium">
          {evento.titulo}
        </h3>
        <Button size="sm" disabled={solicitar.isPending} onClick={pedir}>
          {solicitar.isPending && <Spinner data-icon="inline-start" />}
          Solicitar constancia
        </Button>
      </div>
      {solicitar.isError && (
        <Alert variant="destructive">
          <AlertDescription>{leerErrorApi(solicitar.error).mensaje}</AlertDescription>
        </Alert>
      )}
    </article>
  )
}

function Emitida({ constancia, titulo }: { constancia: Constancia; titulo: string }) {
  const idTitulo = useId()
  const descargar = useDescargarConstancia()
  const emitida = fechaEmision(constancia.fechaEmision)

  function bajarPdf() {
    descargar.mutate(constancia, {
      onError: () =>
        toast.error('No se pudo descargar la constancia', {
          description: 'El servicio no respondió. Intenta de nuevo en unos minutos.',
        }),
    })
  }

  return (
    <article
      aria-labelledby={idTitulo}
      className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <FileBadgeIcon className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 id={idTitulo} className="truncate font-medium">
          {titulo}
        </h3>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <Badge variant="secondary">{TIPOS[constancia.plantillaUsada]}</Badge>
          <span className="font-mono text-xs">{constancia.folioUnico}</span>
          {emitida && <span>Emitida el {emitida}</span>}
          {constancia.plantillaUsada === 'PARTICIPACION' &&
            constancia.porcentajeAsistencia !== null && (
              <span>Asistencia {porcentaje(constancia.porcentajeAsistencia)}</span>
            )}
        </p>
      </div>
      <Button variant="outline" size="sm" disabled={descargar.isPending} onClick={bajarPdf}>
        {descargar.isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <DownloadIcon data-icon="inline-start" />
        )}
        Descargar PDF
      </Button>
    </article>
  )
}

function SinConstancias() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileBadgeIcon />
        </EmptyMedia>
        <EmptyTitle>Aún no tienes constancias</EmptyTitle>
        <EmptyDescription>
          Cuando termine un evento al que te inscribiste, podrás pedir aquí tu constancia.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" asChild>
          <Link to={RUTAS_APP.catalogo}>Explorar eventos</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}

function Cargando() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <Skeleton className="h-7 w-48" />
      {Array.from({ length: 2 }, (_, i) => (
        <Skeleton key={i} className="h-20 rounded-xl" />
      ))}
    </div>
  )
}
